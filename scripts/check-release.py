"""Run from any directory after building aiux-hosted."""
import json
from pathlib import Path
import xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]
app=root/'aiux-hosted'
config=json.loads((app/'aiux.json').read_text())
assert config['basename']=='wisr-demo' and config['landing']=='/home'
assert config['scopeId']==json.loads((app/'now.config.json').read_text())['scopeId']
xml=app/'dist-metadata/app/update'
assert len(list(xml.glob('sys_aix_experience_page_rel_*.xml')))==7
assert (xml/'sys_aix_experience_f8930a8418881d716f3e4c086cc48fb8.xml').exists()
acls=list(xml.glob('sys_security_acl_*.xml'))
assert len(acls)==13
for f in acls:
    x=ET.parse(f).getroot()[0]
    assert x.findtext('sys_scope')==config['scopeId']
    assert x.findtext('security_attribute')=='239bdf0c47d23110ba46ff58936d4330'
for suffix,count,name in [('v1.1.0',268,'WISRUtil'),('v1.2',1,'WISRDemoReset')]:
    doc=ET.parse(next((root/'update-set').glob('*'+suffix+'.xml')))
    items=doc.findall('sys_update_xml')
    assert len(items)==count
    for item in items:
        assert item.findtext('remote_update_set')==doc.findtext('sys_remote_update_set/sys_id')
    include=next(i for i in items if i.findtext('target_name')==name)
    source=ET.fromstring(include.findtext('payload'))[0].findtext('script')
    assert source.strip()==(root/'src/script-includes'/f'{name}.js').read_text().strip()
    print('Verified',suffix,count,name)
print('Verified hosted scope, experience, seven routes and 13 ACLs')
