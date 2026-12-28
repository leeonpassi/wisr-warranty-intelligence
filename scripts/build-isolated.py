"""Build a side-by-side server and native module package from the reviewed candidate."""
from pathlib import Path
import re
import uuid
import xml.etree.ElementTree as ET

source = ET.parse('build/WISR_candidate.xml')
root = source.getroot()
original = {x.findtext('name') for x in root[1:]}
allowed = {'Dictionary', 'Table', 'Field Label', 'Choice list', 'Number',
           'Script Include', 'Business Rule', 'Application Menu', 'Module'}
ids = {root[0].findtext('sys_id')}
for x in root[1:]:
    if x.findtext('type') not in allowed or x.findtext('target_name') == 'KPI Reports':
        root.remove(x)
        continue
    ids.add(x.findtext('sys_id'))
    payload = ET.fromstring(x.findtext('payload'))
    ids.update(i.text for i in payload.iter('sys_id') if i.text)
    if x.findtext('type') == 'Application Menu':
        payload.find('.//roles').text = 'admin'
        x.find('payload').text = ET.tostring(payload, encoding='unicode')
assert len(root) == 227
mapping = {i: uuid.uuid5(uuid.NAMESPACE_URL, 'wisr/isolated/13/'+i).hex for i in ids}
def isolate(s):
    for a,b in [('Warranty Intelligence','W13 Warranty Intelligence'), ('WISR','W13'),
                ('wisr','w13'), ('WC-', 'T13-'), ('WFP-', 'F13-'),
                ('WSCS','WS13'), ('WREC','WR13'), ('WQI','WQ13')]:
        s = s.replace(a,b)
    return s

xml = isolate(re.sub('[a-f0-9]{32}', lambda m: mapping.get(m[0],m[0]), ET.tostring(root,encoding='unicode')))
new = ET.fromstring(xml)
new[0].find('description').text = 'Isolated server workflow and native modules only'
keys = {x.findtext('name') for x in new[1:]}
assert len(keys) == 226 and not keys.intersection(original)
for x in new[1:]:
    p = ET.fromstring(x.findtext('payload'))
    if p.findtext('.//collection') == 'sysapproval_approver':
        assert p.findtext('.//condition').startswith("current.source_table == 'u_w13_recovery'")
ET.ElementTree(new).write('build/W13.xml',encoding='utf-8',xml_declaration=True)
print(new[0].findtext('sys_id'),len(keys))

# Reuse the deterministic fixtures, removing reset and property writes.
seed = isolate(Path('scripts/02_seed_demo_data.js').read_text())
seed = seed[seed.index('(function ()'):]
seed = seed[:seed.index('// Remember when')] + seed[seed.index('var chk ='):]
seed = '\n'.join(line for line in seed.splitlines() if 'deleteMultiple' not in line)
seed = seed.replace('var me = gs.getUserID();','').replace('var m = new GlideRecord', """
        var me = gg[0] === 'W13 Warranty Managers' ? reviewer : gs.getUserID();
        var m = new GlideRecord""")
tables = [ET.fromstring(x.findtext('payload')).findtext('.//name')
          for x in new[1:] if x.findtext('type') == 'Table']
guard = """
    if (gs.getProperty('instance_name') !== 'REPLACE_WITH_VERIFIED_INSTANCE') throw Error('Wrong target');
    TABLES.forEach(function(name) {
        var t = new GlideRecord(name);
        if (!t.isValid()) throw Error('Missing '+name);
        t.setLimit(1); t.query();
        if (t.next()) throw Error('Already populated '+name);
    });
    var group = new GlideRecord('sys_user_group');
    group.addQuery('name','STARTSWITH','W13 '); group.query();
    if (group.next()) throw Error('Group exists');
    var user = new GlideRecord('sys_user');
    if (user.get('user_name','w13.manager')) throw Error('Reviewer exists');
    user.initialize(); user.user_name='w13.manager'; user.last_name='W13 Synthetic Reviewer';
    user.active=true; user.notification=2;
    var reviewer = user.insert();
    if (!reviewer) throw Error('Reviewer unavailable');
""".replace('TABLES', repr(tables))
assert all(s not in seed for s in ('deleteMultiple','sys_properties','u_wisr_'))
seed = seed.replace('    var FORCE_RELOAD = false;','').replace(' && !FORCE_RELOAD','')
seed = seed.replace(' Set FORCE_RELOAD = true to reload.', '')
seed = seed.replace('Add the user running this script to all three groups so they can approve in the demo',
                    'Assign approval to the separate synthetic reviewer.')
seed = '\n'.join(line.rstrip() for line in seed.splitlines())+'\n'
Path('build/W13-seed.js').write_text(seed.replace('(function () {','(function () {'+guard,1))
