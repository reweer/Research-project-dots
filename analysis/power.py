"""
Sample size for the PRIMARY test (H1): change in the perception index, reward vs control
(Welch / two-sample t-test, two-sided, alpha = .05), plus a simulation-based check.
    python power.py
"""
from math import ceil
from scipy.stats import norm, nct, t as tdist
import numpy as np

def n_per_group(d, alpha=0.05, power=0.8):
    n = 4
    while True:
        df = 2 * n - 2; crit = tdist.ppf(1 - alpha / 2, df); ncp = d * np.sqrt(n / 2)
        if 1 - nct.cdf(crit, df, ncp) + nct.cdf(-crit, df, ncp) >= power: return n
        n += 1

print('Analytic (Cohen\'s d of the difference in change scores):')
print(f"{'d':>5} {'n/group':>8} {'total (+15% exclusions)':>25}")
for d in [0.5, 0.6, 0.7, 0.8, 1.0]:
    n = n_per_group(d); print(f"{d:>5} {n:>8} {ceil(2 * n / 0.85):>25}")

# simulation: shift of the value colour in dots (same observer model as simulate.py)
print('\nSimulation (power for a given shift in dots, 200 runs each):')
rng = np.random.default_rng(0); DIFFS = np.repeat([-6, -4, -2, 0, 2, 4, 6], 10)
def index_change(shift, n):
    out = []
    for _ in range(n):
        s = rng.uniform(2, 4); b = rng.normal(0, .6)
        pre = (rng.random(len(DIFFS)) < norm.cdf((DIFFS + b + rng.normal(0, .3)) / s)).mean()
        post = (rng.random(len(DIFFS)) < norm.cdf((DIFFS + b + shift + rng.normal(0, .3)) / s)).mean()
        out.append(post - pre)
    return np.array(out)
from scipy.stats import ttest_ind
print(f"{'shift (dots)':>12} " + ' '.join(f'n={n:>3}' for n in [20, 30, 40, 60]))
for shift in [0.5, 0.75, 1.0, 1.5]:
    res = []
    for n in [20, 30, 40, 60]:
        res.append(np.mean([ttest_ind(index_change(shift, n), index_change(0, n)).pvalue < .05 for _ in range(200)]))
    print(f"{shift:>12} " + ' '.join(f'{r:>5.2f}' for r in res))
