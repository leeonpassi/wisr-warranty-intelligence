"""Report per-run raw predictions. Do not silently pool repeated observations."""
from benchmark import ROOT, corpus, metrics
import json
from statistics import median
from math import sqrt

def interval(x,n):
    if not n:
        return 'undefined'
    z=1.96
    center=(x+z*z/2)/(n+z*z)
    delta=z*sqrt(x*(n-x)/n+z*z/4)/(n+z*z)
    return f'{x}/{n} ({center-delta:.1%}–{center+delta:.1%})'

rows=[json.loads(line) for line in (ROOT/'build/traces.jsonl').read_text().splitlines()]
expected={r['id']:r for r in corpus()}
assert len(rows)==360 and len(set((r['seed'],r['id']) for r in rows))==360
assert all(all(r[k]==v for k,v in expected[r['id']].items()) for r in rows)
report=['# Synthetic model replay','',
        'Raw Llama 3.2 results before WISR evidence checks. Three passes reuse the same 60 holdout notes. Each slice has 15 examples from three phrase families. Wilson intervals describe individual notes and do not account for related wording.','',
        '| Run | Supported precision (95%) | Recall (95%) | Negated positives | Invalid | Median ms | Gate |',
        '|---|---|---|---|---|---|---|']
for seed in range(3):
    sample=[r for r in rows if r['seed']==seed and r['split']=='holdout']
    assert len(sample)==60
    m=metrics(sample)
    p,s,t=m['positive'],m['supported'],m['true_positive']
    passed=p and s/p>=0.95 and t/15>=0.8 and not m['negated_positive'] and not m['failures']
    times=[r['ms'] for r in sample if 'ms' in r]
    report.append(f"| {seed} | {interval(s,p)} | {interval(t,15)} | {m['negated_positive']} | {m['failures']} | {median(times) if times else '—'} | {'pass' if passed else 'hold'} |")
disagree=sum(len({(r['status'],r['quote']) for r in rows if r['id']==key})>1 for key in expected if expected[key]['split']=='holdout')
report.extend(['',f'Label or quote changed across runs for {disagree}/60 holdout notes. The keyword rule produced 10 true positives among 45 positive guesses and 15 negated positives.',''])
for r in rows:
    if r['split']=='holdout' and r['status']!=r['category']:
        report.append(f"Example error in run {r['seed']}. “{r['note']}” was labeled {r['status']}. Expected {r['category']}.")
        break
print('\n'.join(report))
