"""Validate the generated training package without an instance."""
from pathlib import Path
import xml.etree.ElementTree as ET
import subprocess
import sys

def build():
    subprocess.run([sys.executable, 'scripts/build-isolated.py'], check=True)
    return tuple(Path('build/'+name).read_bytes() for name in ['W13.xml','W13-seed.js'])

xml, seed = build()
assert (xml,seed) == build()
old = ET.parse('build/WISR_candidate.xml').getroot()
new = ET.fromstring(xml)
def owned(root):
    result = {x.findtext('sys_id') for x in root}
    for row in root[1:]:
        result.update(i.text for i in ET.fromstring(row.findtext('payload')).iter('sys_id') if i.text)
    return result

assert owned(old).isdisjoint(owned(new))
assert b'wisr' not in xml.lower() and b'wisr' not in seed.lower()
assert b'deleteMultiple' not in seed and b'sys_properties' not in seed
assert b'REPLACE_WITH_VERIFIED_INSTANCE' in seed
for row in new[1:]:
    obj = ET.fromstring(row.findtext('payload'))
    if row.findtext('type') == 'Application Menu':
        assert obj.findtext('.//roles') == 'admin'
    if row.findtext('type') == 'Business Rule':
        table = obj.findtext('.//collection')
        assert table.startswith('u_w13_') or (table == 'sysapproval_approver' and
            obj.findtext('.//condition').startswith("current.source_table == 'u_w13_recovery'"))
    if row.findtext('type') == 'Table':
        assert obj.findtext('.//name').startswith('u_w13_')
    if row.findtext('type') == 'Script Include':
        assert obj.findtext('.//api_name') == 'global.W13Util'
subprocess.run(['node','--check','build/W13-seed.js'],check=True)
for stage in ('intake','confirm','approve','settle'):
    script = subprocess.check_output(['node','scripts/isolated-replay.cjs',stage,'training'])
    assert b"!=='training'" in script and b'u_wisr_' not in script and b'WISRUtil' not in script
    subprocess.run(['node','--check'],input=script,check=True)

# Translation deletes must be constrained to their owning isolated record.
for row in new[1:]:
    payload = ET.fromstring(row.findtext('payload'))
    for entry in payload.iter():
        if 'documentkey=' in entry.get('query',''):
            assert entry.tag == 'sys_translated_text'
            assert entry.get('query') == 'documentkey=' + payload[0].findtext('sys_id')
for name in ('W13.xml','W13-seed.js'):
    assert Path('build',name).read_bytes() == Path('isolated/package',name).read_bytes(), name+' differs from release'
subprocess.run(['node','scripts/export-demo.cjs'],check=True)
