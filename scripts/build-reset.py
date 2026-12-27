"""Build the additive, disabled-by-default reset helper update set."""
from pathlib import Path
import xml.etree.ElementTree as ET
root = Path(__file__).resolve().parents[1]
doc = ET.parse(next((root/'update-set').glob('*v1.1.0.xml'))).getroot()
header = doc.find('sys_remote_update_set')
record = next(i for i in doc.findall('sys_update_xml') if i.findtext('target_name') == 'WISRUtil')
doc[:] = [header,record]
key = '52b465279311171c341afe4e1dba10fb'
sid = 'fa2c869c93364f619bc9b5514001c122'
title = 'WISR 1.2 - Optional guarded scenario reset'
def set_fields(el, **fields):
    for field, value in fields.items():
        el.find(field).text=value
set_fields(header, name=title, description=title, sys_id=sid, remote_sys_id=sid)
body = ET.fromstring(record.findtext('payload'))
set_fields(body[0], name='WISRDemoReset', sys_name='WISRDemoReset', sys_id=key,
    sys_update_name='sys_script_include_'+key,api_name='global.WISRDemoReset',
    description=title, script=(root/'src/script-includes/WISRDemoReset.js').read_text())
set_fields(record, name='sys_script_include_'+key, target_name='WISRDemoReset',
    sys_id='fa5ee09a976a4ef3ac1024136c4cfdaa', remote_update_set=sid,
    payload=ET.tostring(body,encoding='unicode'))
ET.ElementTree(doc).write(root/'update-set/WISR_Optional_Reset_v1.2.xml',encoding='utf-8',xml_declaration=True)
