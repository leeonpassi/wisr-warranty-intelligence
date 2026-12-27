"""Rebuild a fresh-install candidate from the pinned base, never edit the base."""
from pathlib import Path
import xml.etree.ElementTree as ET
import uuid
import json
root = Path(__file__).resolve().parents[1]
doc = ET.parse(next((root/'update-set').glob('*v1.1.0.xml')))
header = doc.find('sys_remote_update_set')
identity = uuid.uuid5(uuid.NAMESPACE_URL, 'urn:wisr:1.3:candidate').hex
header.find('sys_id').text = identity
header.find('remote_sys_id').text = identity
header.find('description').text = 'WISR 1.3 candidate. Requires matched hosted build and isolated verification.'
header.find('name').text = 'WISR 1.3 - isolated installation candidate'
for item in doc.findall('sys_update_xml'):
    item.find('remote_update_set').text = identity
    item.find('sys_id').text = uuid.uuid5(uuid.UUID(identity), item.findtext('name')).hex
    kind, name = item.findtext('type'), item.findtext('target_name')
    payload = ET.fromstring(item.findtext('payload'))
    obj = payload[0]
    if kind in ('Business Rule','Tool','Script Include'):
        folder, prefix = {'Business Rule':('business-rules',''),'Tool':('ai-agents','tool_'),
                          'Script Include':('script-includes','')}[kind]
        file = prefix + name.replace(' - ',' ').replace(' ','_') + '.js'
        code = (root/'src'/folder/file).read_text()
        obj.find('script').text = code.strip() if not prefix and kind=='Script Include' else code.split('*/',1)[1].strip()
    elif kind=='Agent Tool' and name=='WISR Prepare Recovery Package':
        pass
    elif kind=='AI Agent' and name=='WISR Recovery Agent':
        obj.find('instructions').text = (root/'src/ai-agents/agent_WISR_Recovery_Agent.md').read_text().split('## Instructions')[1].strip()
    else:
        continue
    if name=='WISR Prepare Recovery Package':
        if kind=='Tool':
            obj.find('description').text='Preview only. Require create_requests=false. Use the recovery page for confirmation.'
        schema=obj.find('input_schema' if kind=='Tool' else 'inputs')
        fields=json.loads(schema.text)
        flag=next(f for f in fields if f['name']=='create_requests')
        flag.update(description='Must be false for preview',mandatory=True)
        schema.text=json.dumps(fields,separators=(',',':'))
    item.find('payload').text=ET.tostring(payload,encoding='unicode')
assert len({x.findtext('sys_id') for x in doc.findall('sys_update_xml')})==268
out=root/'build/WISR_candidate.xml'
out.parent.mkdir(exist_ok=True)
doc.write(out, encoding='utf-8',xml_declaration=True)
