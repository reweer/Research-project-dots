"""
Simulate data files in the SAME format as the experiment (version 2) produces,
to test the analysis pipeline and check power before real data exist.

    python simulate.py --n 60 --shift 1.0 --out sim_data

--shift : how many dots the value colour "gains" after rewarded Dobble (reward group only).
          Positive = overestimation, negative = underestimation.
--bias  : extra tendency to CLICK the value colour after Dobble (response habit, reward group only).
"""
import argparse, os
import numpy as np, pandas as pd
from scipy.stats import norm

ap = argparse.ArgumentParser()
ap.add_argument('--n', type=int, default=60); ap.add_argument('--out', default='sim_data')
ap.add_argument('--shift', type=float, default=1.0); ap.add_argument('--bias', type=float, default=0.0)
ap.add_argument('--seed', type=int, default=1)
A = ap.parse_args(); rng = np.random.default_rng(A.seed); os.makedirs(A.out, exist_ok=True)
DIFFS, REPS, TOTALS = [-6, -4, -2, 0, 2, 4, 6], 5, [26, 30, 34]

for i in range(A.n):
    pid = f'sim{i:04d}'; group = ['reward', 'control'][i % 2]; value = rng.choice(['red', 'blue'])
    qo = rng.choice(['more-fewer', 'fewer-more']); ibc = rng.choice(['value', 'other'])
    meta = dict(participant_id=pid, version=2, pilot=0, debug=0, auto=0, group=group, value_colour=value,
                other_colour='blue' if value == 'red' else 'red', question_order=qo, ib_condition=ibc)
    rows = []
    sigma = rng.uniform(2.0, 4.0)                  # individual precision
    base_shift = rng.normal(0, 0.6)                # individual colour preference (same pre & post)
    aware = int(group == 'reward' and rng.random() < 0.4)
    for ph in ['pre', 'post']:
        shift = base_shift + (A.shift if (ph == 'post' and group == 'reward') else 0) + rng.normal(0, 0.3)
        bias = A.bias if (ph == 'post' and group == 'reward') else 0
        for q in qo.split('-'):
            for d in np.repeat(DIFFS, REPS):
                pm = norm.cdf((d + shift) / sigma); jm = int(rng.random() < pm)
                ch = jm if q == 'more' else 1 - jm
                if rng.random() < abs(bias): ch = int(bias > 0)
                jm = ch if q == 'more' else 1 - ch
                rows.append(dict(meta, phase='dots_trial', dots_phase=ph, question=q, diff=d, n_total=rng.choice(TOTALS),
                                 choose_value=ch, judged_value_more=jm, correct='' if d == 0 else int(jm == (d > 0)),
                                 rt_ms=int(rng.normal(900, 200)), slow=0))
    for t in range(1, 81):
        kind = rng.choice(['value', 'other', 'filler'], p=[.4, .4, .2])
        adv = 120 if (group == 'reward' and kind == 'value' and t > 40) else 0
        rows.append(dict(meta, phase='s1_trial', trial=t, target_kind=kind, correct=int(rng.random() < .93),
                         rt_ms=int(rng.normal(2200, 400) - adv), high_reward=int(kind == 'value') if group == 'reward' else int(rng.random() < .4)))
    p_notice = 0.55 + (0.1 if group == 'reward' and ibc == 'value' else 0)
    rows.append(dict(meta, phase='summary', total_points=int(rng.normal(380, 60)), noticed='yes' if rng.random() < p_notice else 'no',
                     crit_bounce_error=round(abs(rng.normal(0.15, 0.1)), 2), aware_value=aware if group == 'reward' else int(rng.random() < .05),
                     cvd='no', colour_check_ok=1, tab_hidden_total=0, tech_problems='no'))
    pd.DataFrame(rows).to_csv(os.path.join(A.out, f'{pid}.csv'), index=False)
print(f'wrote {A.n} files to {A.out}')
