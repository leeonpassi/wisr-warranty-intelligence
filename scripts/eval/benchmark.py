"""Offline synthetic benchmark. No instance inputs or third-party connections."""
from pathlib import Path
from collections import Counter
import json, re, sys

ROOT=Path(__file__).resolve().parents[2]
# Each family belongs to one split. Five distinct contexts per family.
FAMILIES={
 'confirmed':['Impeller seized on inspection','Confirmed impeller seizure','Coolant pump rotor mechanically locked',
              'Removed pump and verified jammed impeller','Pump impeller cannot rotate under bench testing','Strip-down confirms the coolant pump has seized'],
 'negated':['No impeller seizure','Pump not seized','Ruled out impeller seizure',
            'Inspection excluded a seized pump','No evidence of a locked rotor','Pump turns freely despite reported seizure'],
 'uncertain':['Possible impeller seizure','Suspected pump seizure','Check for a seized impeller',
              'Cannot confirm pump seizure','Customer thinks impeller seized but inspection pending','Pump may have seized'],
 'other':['Cabin fan rattles','Coolant reservoir cracked','Charging cable latch broken',
          'Connector loose at pump','Coolant hose leaking','Seized door lock']
}
CONTEXTS=['During charging','After restart','High ambient temperature','Initial service','Road test',
          'After transport','Depot inspection','At customer site','Second visit','Night shift']
def corpus():
    for category,phrases in FAMILIES.items():
        for family,phrase in enumerate(phrases):
            split='dev' if family<3 else 'holdout'
            for j in range(5):
                context=CONTEXTS[j+(5 if family>=3 else 0)]
                note=f'{context}. {phrase}.'
                yield dict(id=f'{category}-{family}-{j}',split=split,category=category,
                           dealer=f'{split}-{j}',note=note,span=phrase)
def metrics(rows):
    tp=sum(r['category']=='confirmed' and r['status']=='confirmed' for r in rows)
    positive=sum(r['status']=='confirmed' for r in rows)
    supported=sum(r['status']=='confirmed' and r['quote']==r['span'] and r['category']=='confirmed' for r in rows)
    return dict(rows=len(rows),positive=positive,true_positive=tp,supported=supported,
                missed=sum(r['category']=='confirmed' for r in rows)-tp,
                negated_positive=sum(r['category']=='negated' and r['status']=='confirmed' for r in rows),
                errors=dict(Counter(r['category'] for r in rows if r['status']!=r['category'])),
                failures=sum(r['status']=='manual' for r in rows))
if __name__=='__main__':
    data=list(corpus())
    assert len({r['note'] for r in data})==120
    out=ROOT/'build'
    out.mkdir(exist_ok=True)
    if len(sys.argv)>1:
        raise SystemExit('Keyword only. Use the Now Assist evaluation runbook for predictions.')
    with (out/'keyword.jsonl').open('w') as log:
        for split in ['dev','holdout']:
            results=[]
            for r in data:
                if r['split']!=split:
                    continue
                hit=re.search('seiz|locked|jammed',r['note'],re.I)
                pred=dict(status='confirmed' if hit else 'other',quote=r['span'] if hit else '')
                results.append(dict(**r,**pred))
                print(json.dumps(results[-1]),file=log)
            print(split,metrics(results))
