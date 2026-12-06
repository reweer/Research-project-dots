"""
Analysis for the reward-colour study (version 2):
    dots (pre) → Dobble with points → dots (post) → bouncing squares (IB, exploratory)

    python analysis.py <folder with CSV files> --out results

Needs: pandas, numpy, scipy, matplotlib

Key variables (dots task, one row per trial):
    diff              = number of value-colour dots − number of other-colour dots  (−6 … +6)
    choose_value      = 1 if the participant clicked the value colour
    judged_value_more = 1 if the answer means "value colour had more dots"
                        (= choose_value in "MORE?" blocks, 1 − choose_value in "FEWER?" blocks)

Participant-level indices (per phase pre / post):
    PERCEPTION index  = mean(judged_value_more) − 0.5   → > 0: value colour LOOKS more numerous
                        (diffs are balanced around 0, so an unbiased observer scores 0)
    CHOICE-BIAS index = mean(choose_value) − 0.5        → > 0: value colour is simply CHOSEN more often,
                        whatever the question (a response habit, not perception)
    PSE (robustness)  = point of subjective equality from a logistic fit judged_value_more ~ diff
                        (in dots; negative PSE = value colour looks more numerous)

Pre-registered analyses:
  0. Exclusions
  1. Manipulation check (Dobble): RT advantage for value-colour targets, reward vs control
  2. H1  – change (post − pre) in the PERCEPTION index: reward vs control  (two-sided: over- OR under-estimation)
  3. H1b – change in the CHOICE-BIAS index: reward vs control
  4. Robustness: PSE; without participants aware of the reward rule; question block order
  5. Exploratory: IB noticing of a value- vs other-colour object, reward vs control
"""
import argparse, glob, os, sys
import numpy as np, pandas as pd
from scipy import stats

ap = argparse.ArgumentParser()
ap.add_argument('folder'); ap.add_argument('--out', default='results'); ap.add_argument('--boot', type=int, default=2000)
ap.add_argument('--include_pilot', action='store_true')
ap.add_argument('--include_test', action='store_true', help='keep ?debug=1 / ?auto=1 sessions (only for testing the pipeline)')
A = ap.parse_args()
os.makedirs(A.out, exist_ok=True)
rng = np.random.default_rng(0)
report = []
say = lambda s='': (report.append(s), print(s))
num = lambda s: pd.to_numeric(s, errors='coerce')
def numcols(d, cols):
    for c in cols: d[c] = num(d[c]) if c in d else np.nan
    return d

# ------------------------------------------------------------------ load
files = sorted(glob.glob(os.path.join(A.folder, '*.csv')))
if not files: sys.exit('no CSV files found')
df = pd.concat([pd.read_csv(f, dtype=str) for f in files], ignore_index=True)
df = df[df.get('version', pd.Series('2', index=df.index)).astype(str) == '2']
summ = df[df.phase == 'summary'].drop_duplicates('participant_id', keep='first').copy()
for c in ['cvd', 'colour_check_ok', 'tab_hidden_total', 'aware_value', 'total_points', 'crit_bounce_error', 'noticed', 'ib_condition', 'question_order', 'red_side']:
    if c not in summ: summ[c] = np.nan
if not A.include_pilot: summ = summ[summ.pilot.astype(str) != '1']
if not A.include_test: summ = summ[(summ.debug.astype(str) != '1') & (summ.auto.astype(str) != '1')]
say(f'# Results\n\nFiles: {len(files)} · complete sessions: {len(summ)}\n')
if summ.empty: sys.exit('no usable sessions (use --include_test for debug/auto files)')

dots = df[(df.phase == 'dots_trial') & df.participant_id.isin(summ.participant_id)].copy()
dots = numcols(dots, ['diff', 'choose_value', 'judged_value_more', 'correct', 'rt_ms', 'slow'])
dob = df[(df.phase == 's1_trial') & df.participant_id.isin(summ.participant_id)].copy()
dob = numcols(dob, ['correct', 'rt_ms', 'points', 'high_reward'])

# ------------------------------------------------------------------ 0. exclusions
say('## 0. Exclusions\n')
P = summ.set_index('participant_id')
easy = dots[(dots.dots_phase == 'pre') & (dots['diff'].abs() == 6)].groupby('participant_id').correct.mean()
dacc = dob.groupby('participant_id').correct.mean()
slow = dots.groupby('participant_id').slow.mean()
rules = {
    'dots: <60% correct on the easiest pre trials (|diff| = 6)': easy.reindex(P.index) < 0.60,
    'dots: >20% of answers slower than the time limit': slow.reindex(P.index) > 0.20,
    'Dobble: accuracy < 70%': (dacc.reindex(P.index) < 0.70) & (P.group != 'none'),
    'colour-vision problem or failed colour check': (P.cvd == 'yes') | (num(P.colour_check_ok) == 0),
    'left the tab > 3 times': num(P.tab_hidden_total) > 3,
}
excl = pd.Series(False, index=P.index)
for k, m in rules.items():
    m = m.fillna(False); new = m & ~excl; excl |= m
    say(f'- {k}: {int(m.sum())} (new: {int(new.sum())})')
keep = P.index[~excl]
say(f'\nIncluded: **{len(keep)}** of {len(P)} · by group: {P.loc[keep].group.value_counts().to_dict()}\n')
if len(keep) == 0:
    open(os.path.join(A.out, 'results.md'), 'w').write('\n'.join(report)); sys.exit('nobody left after exclusions')
P = P.loc[keep]; dots = dots[dots.participant_id.isin(keep)]; dob = dob[dob.participant_id.isin(keep)]

# ------------------------------------------------------------------ helpers
def logit_fit(x, y, iters=50):
    """simple logistic regression y ~ b0 + b1*x (Newton–Raphson, small ridge for stability)"""
    X = np.column_stack([np.ones_like(x), x]); b = np.zeros(2)
    for _ in range(iters):
        p = 1 / (1 + np.exp(-X @ b)); W = p * (1 - p)
        H = X.T @ (X * W[:, None]) + 1e-3 * np.eye(2); g = X.T @ (y - p) - 1e-3 * b
        step = np.linalg.solve(H, g); b += step
        if np.abs(step).max() < 1e-8: break
    return b

def welch(a, b, label):
    a, b = np.asarray(a, float), np.asarray(b, float); a, b = a[~np.isnan(a)], b[~np.isnan(b)]
    if len(a) < 2 or len(b) < 2: say(f'- {label}: too few participants'); return
    t, p = stats.ttest_ind(a, b, equal_var=False)
    sp = np.sqrt((a.var(ddof=1) + b.var(ddof=1)) / 2); d = (a.mean() - b.mean()) / sp if sp > 0 else np.nan
    bs = [rng.choice(a, len(a)).mean() - rng.choice(b, len(b)).mean() for _ in range(A.boot)]
    lo, hi = np.percentile(bs, [2.5, 97.5])
    say(f'- {label}: reward M = {a.mean():+.3f} (n={len(a)}), control M = {b.mean():+.3f} (n={len(b)}); '
        f'difference = {a.mean() - b.mean():+.3f} [95% CI {lo:+.3f}, {hi:+.3f}], Welch t = {t:.2f}, p = {p:.4f}, d = {d:.2f}')

def one_sample(a, label):
    a = np.asarray(a, float); a = a[~np.isnan(a)]
    if len(a) < 2: return
    t, p = stats.ttest_1samp(a, 0)
    say(f'  - {label}: M = {a.mean():+.3f}, t({len(a) - 1}) = {t:.2f}, p = {p:.4f}')

# ------------------------------------------------------------------ participant-level indices
rows = []
for (pid, ph), g in dots.groupby(['participant_id', 'dots_phase']):
    b = logit_fit(g['diff'].values.astype(float), g.judged_value_more.values.astype(float))
    pse = -b[0] / b[1] if b[1] > 0.05 else np.nan
    rows.append(dict(participant_id=pid, phase=ph, perception=g.judged_value_more.mean() - 0.5,
                     choice_bias=g.choose_value.mean() - 0.5, pse=np.clip(pse, -10, 10) if not np.isnan(pse) else np.nan,
                     slope=b[1], acc=g.correct.mean()))
I = pd.DataFrame(rows).pivot(index='participant_id', columns='phase')
I.columns = [f'{a}_{b}' for a, b in I.columns]
for k in ['perception', 'choice_bias', 'pse']:
    I[f'{k}_change'] = I.get(f'{k}_post') - I.get(f'{k}_pre')
I = I.join(P[['group', 'value_colour', 'question_order', 'red_side', 'aware_value', 'total_points']])
I.to_csv(os.path.join(A.out, 'participants_indices.csv'))
R, Cg = I[I.group == 'reward'], I[I.group == 'control']

# ------------------------------------------------------------------ 1. manipulation check
say('## 1. Manipulation check (Dobble)\n')
if not dob.empty:
    dob['half'] = np.where(num(dob.trial) > num(dob.trial).max() / 2, 'second', 'first')
    ok = dob[(dob.correct == 1) & dob.target_kind.isin(['value', 'other'])]
    m = ok.groupby(['participant_id', 'half', 'target_kind']).rt_ms.median().unstack()
    m['adv'] = m['other'] - m['value']                     # > 0: faster for value-colour targets
    adv = m['adv'].unstack()                               # columns first / second
    adv = adv.join(P.group)
    say('RT advantage for value-colour targets (median RT other − value, ms), second half of the game:')
    welch(adv[adv.group == 'reward']['second'], adv[adv.group == 'control']['second'], 'reward vs control')
    say(f'\nMean points: reward {num(P[P.group == "reward"].total_points).mean():.0f}, control {num(P[P.group == "control"].total_points).mean():.0f}')
    aw = P.groupby('group').aware_value.apply(lambda s: num(s).mean())
    say(f'Named the value colour as "giving more points": {aw.round(2).to_dict()}\n')

# ------------------------------------------------------------------ 2. H1
say('## 2. H1: did the value colour start to LOOK more (or less) numerous?\n')
say('Perception index = P(value colour judged more numerous) − 0.5. Change = post − pre.\n')
welch(R.perception_change, Cg.perception_change, 'H1 change in perception index')
say('Within groups (change ≠ 0):')
one_sample(R.perception_change, 'reward'); one_sample(Cg.perception_change, 'control')
say('Baseline (pre) — should be ≈ 0 in both groups:')
one_sample(R.perception_pre, 'reward pre'); one_sample(Cg.perception_pre, 'control pre')

# ------------------------------------------------------------------ 3. H1b
say('\n## 3. H1b: response habit (choosing the value colour whatever the question)\n')
welch(R.choice_bias_change, Cg.choice_bias_change, 'H1b change in choice-bias index')
say('\nInterpretation: H1 effect + no H1b effect → perception changed. H1b effect + no H1 effect → only a '
    'response habit ("click the rewarded colour").\n')

# ------------------------------------------------------------------ 4. robustness
say('## 4. Robustness\n')
welch(R.pse_change, Cg.pse_change, 'PSE change (dots; negative = value colour looks more numerous)')
na = I[num(I.aware_value) != 1]
welch(na[na.group == 'reward'].perception_change, na[na.group == 'control'].perception_change, 'H1 without participants who named the value colour')
for qo, g in I.groupby('question_order'):
    welch(g[g.group == 'reward'].perception_change, g[g.group == 'control'].perception_change, f'H1, block order {qo}')
for rs, g in I.groupby('red_side'):
    welch(g[g.group == 'reward'].perception_change, g[g.group == 'control'].perception_change, f'H1, red dots on the {rs} key')
for vc, g in I.groupby('value_colour'):
    welch(g[g.group == 'reward'].perception_change, g[g.group == 'control'].perception_change, f'H1, value colour = {vc}')

# ------------------------------------------------------------------ 5. IB exploratory
say('\n## 5. Exploratory: unexpected object (bouncing squares)\n')
ib = P[(P.ib_condition.isin(['value', 'other'])) & (num(P.crit_bounce_error) <= 0.5)]
if len(ib):
    tab = ib.assign(noticed=(ib.noticed == 'yes').astype(int)).groupby(['group', 'ib_condition']).noticed.agg(['mean', 'count'])
    say('Noticing rate (critical trial, counting error ≤ 50%):\n')
    say(tab.round(2).to_markdown() if hasattr(tab, 'to_markdown') else str(tab))
    for gname in ['reward', 'control']:
        g = ib[ib.group == gname]
        if g.ib_condition.nunique() == 2:
            ct = pd.crosstab(g.ib_condition, g.noticed == 'yes')
            if ct.shape == (2, 2):
                o, p = stats.fisher_exact(ct.values); say(f'- {gname}: value vs other colour, Fisher p = {p:.3f}')
    say('\n(With a few dozen people per group this is only a pilot estimate.)')

# ------------------------------------------------------------------ figure
try:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    fig, axes = plt.subplots(1, 3, figsize=(14, 4.2))
    for ax, gname in zip(axes[:2], ['reward', 'control']):
        g = dots[dots.participant_id.isin(I[I.group == gname].index)]
        for ph, col in [('pre', '#9a9a9a'), ('post', '#c0392b' if gname == 'reward' else '#2c6fbb')]:
            m = g[g.dots_phase == ph].groupby('diff').judged_value_more.mean()
            ax.plot(m.index, m.values, 'o', color=col, label=ph)
            if len(g[g.dots_phase == ph]):
                b = logit_fit(g[g.dots_phase == ph]['diff'].values.astype(float), g[g.dots_phase == ph].judged_value_more.values.astype(float))
                xs = np.linspace(-6, 6, 100); ax.plot(xs, 1 / (1 + np.exp(-(b[0] + b[1] * xs))), color=col)
        ax.axhline(0.5, ls=':', c='k', lw=0.8); ax.axvline(0, ls=':', c='k', lw=0.8)
        ax.set_title(f'{gname} group (n={int((I.group == gname).sum())})'); ax.set_xlabel('value-colour dots − other-colour dots')
        ax.set_ylabel('P(value colour judged MORE)'); ax.set_ylim(0, 1); ax.legend()
    ax = axes[2]
    for i, gname in enumerate(['reward', 'control']):
        v = I[I.group == gname].perception_change.dropna()
        ax.scatter(np.full(len(v), i) + rng.uniform(-0.12, 0.12, len(v)), v, alpha=0.5, s=14)
        if len(v): ax.errorbar(i, v.mean(), yerr=1.96 * v.std(ddof=1) / np.sqrt(max(len(v), 1)), fmt='o', c='k', capsize=6)
    ax.axhline(0, ls=':', c='k'); ax.set_xticks([0, 1]); ax.set_xticklabels(['reward', 'control'])
    ax.set_ylabel('change in perception index (post − pre)'); ax.set_title('H1')
    fig.tight_layout(); fig.savefig(os.path.join(A.out, 'dots_results.png'), dpi=150)
    say('\nFigure: dots_results.png')
except Exception as e:
    say(f'\n(figure skipped: {e})')

open(os.path.join(A.out, 'results.md'), 'w').write('\n'.join(report))
