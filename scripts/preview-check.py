"""Emit a non-installing preview script for review. Never invoke the installed utility."""
import json, re, sys
import xml.etree.ElementTree as ET
from pathlib import Path

root=Path(__file__).resolve().parents[1]
doc=ET.parse(root/'build/WISR_candidate.xml')
item=next(x for x in doc.findall('sys_update_xml') if x.findtext('target_name')=='WISRUtil')
source=ET.fromstring(item.findtext('payload'))[0].findtext('script')
functions=[]
for key in ['_num','_r2','_validDate','_covered','resolveSerial','calculateRecovery','_evidence']:
    start=source.index('  '+key+': function(')
    end=source.index('\n',start)
    if not source[start:end].endswith('},'):
        end=source.index('\n  },',start)+5
    functions.append(source[start:end].rstrip(','))
body=',\n'.join(functions)
if re.search(r'\.(insert|update|updateMultiple|delete\w*|setValue|execute|setWorkflow)\s*\(',body):
    raise ValueError('Review method selection')
if not re.fullmatch('[a-z0-9-]+',sys.argv[1]):
    raise ValueError('Expected explicit instance name')
print("(function(){ if(gs.getProperty('instance_name')!=="+json.dumps(sys.argv[1])+") throw Error('Wrong instance');")
print('var preview={'+body+'};')
print("""
var pattern=new GlideRecord('u_wisr_failure_pattern');
pattern.addQuery('u_failure_code','CP-417'); pattern.setLimit(2);pattern.query();
if(!pattern.next() || pattern.hasNext()) throw Error('Expected one matching pattern');
var result=preview.calculateRecovery(pattern.getUniqueValue());
if(result.error) throw Error(result.error);
var summary={claims:result.lines.length,exposure:result.total_exposure,total:result.total_proposed_recovery,
  amounts:result.by_supplier.map(function(x){return x.proposed_recovery;}).sort(),
  excluded:result.lines.filter(function(l){return !!l.reason;}).length};
""")
if len(sys.argv)>2:
    predictions=json.loads(Path(sys.argv[2]).read_text())
    data=json.loads((root/'tests/repair-notes.json').read_text())
    assert len(predictions)==len(data)==40 and sorted(x['id'] for x in predictions)==list(range(1,41))
    cases=[]
    for x in predictions:
        row=data[((x['id']-1)*17+7)%len(data)]
        cases.append([row['note'],{'status':x['status'],'index':x['index']},row['span'],row['category']])
    print('var cases='+json.dumps(cases)+';')
    print("""
summary.supported=0;summary.falsePositive=0;
cases.forEach(function(row) {
  var res=preview._evidence(row[0],row[1]);
  if (res.code && row[3]==='confirmed' && res.quote.replace(/[.]$/,'')===row[2]) summary.supported++;
  else if (res.code) summary.falsePositive++;
});
""")
print("gs.info('WISR_PREVIEW '+JSON.stringify(summary));})();")
