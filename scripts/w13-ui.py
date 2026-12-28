"""Generate a separate SDK workspace, never inheriting hosted generated keys."""
from pathlib import Path
import json
import shutil
import uuid

src = Path('aiux-hosted')
dst = Path('build/w13-ui')
dst.mkdir(parents=True, exist_ok=True)
scope = 'x_jdemo_w13'
identity = uuid.uuid5(uuid.NAMESPACE_URL, 'wisr/isolated/13/jdemo-frontend').hex
for name in ['aiux.json','now.config.json','package.json','package-lock.json']:
    data = json.loads((src/name).read_text())
    if name in ('aiux.json','now.config.json'):
        data.update(scope=scope,scopeId=identity,name='W13 Warranty Intelligence')
    if name=='aiux.json':
        data.update(projectId='x-jdemo-w13-w13-demo',basename='w13-demo',createAnalyticsApp=False)
        data['experienceAcls'][0]['id']='w13-demo-authenticated'
    if name.startswith('package'):
        data.update(name='w13-demo',version='1.3.0')
        if 'packages' in data:
            data['packages'][''].update(name='w13-demo',version='1.3.0')
    (dst/name).write_text(json.dumps(data,indent=2)+'\n')
for name in ['.nvmrc','.nowpackignore','eslint.config.mjs','head.app.css','tailwind.app.css']:
    shutil.copyfile(src/name,dst/name)
shutil.copytree(src/'scripts',dst/'scripts',dirs_exist_ok=True)
if (dst/'src/lux').exists():
    shutil.rmtree(dst/'src/lux')
for path in [src/'src/fluent/navigation.now.ts',*(src/'src/lux').rglob('*')]:
    if not path.is_file(): continue
    out = dst/path.relative_to(src)
    out.parent.mkdir(parents=True,exist_ok=True)
    text = path.read_text().replace('x-jdemo-wisr-wisr-demo','x-jdemo-w13-w13-demo')
    text = text.replace('/aiux/wisr-demo/','/aiux/w13-demo/').replace('wisr-demo-say','w13-demo-say')
    text = text.replace('u_wisr_', 'u_w13_').replace('WISRUtil','W13Util')
    text = text.replace('Warranty Intelligence','W13 Warranty Intelligence')
    for a,b in [('WC-','T13-'),('WFP-','F13-'),('WQI','WQ13'),('WREC','WR13'),('WSCS','WS13')]:
        text = text.replace(a,b)
    if 'global.W13Util' in text:
        start = text.index('data.canReset =')
        end = text.index("} else if (action === 'trace')",start)
        text = text[:start]+"data.canReset = false;\n    "+text[end:]
        text = text.replace('var u = new global.W13Util();',"""if (!gs.hasRole('admin') && !gs.getUser().isMemberOf('W13 Quality Engineering') &&
        !gs.getUser().isMemberOf('W13 Supplier Recovery') && !gs.getUser().isMemberOf('W13 Warranty Managers')) {
      return fail(gs.getMessage('W13 access required.'));
    }
    var u = new global.W13Util();""")
    assert not any(k in text for k in ['WISRDemoReset','u_wisr_', 'global.WISR','x-jdemo-wisr','/aiux/wisr-demo/'])
    out.write_text(text)
print(scope,identity)

# Keys were first generated in this standalone scope. Preserve them on fresh builds.
keys = dst/'src/fluent/generated/keys.ts'
keys.parent.mkdir(parents=True,exist_ok=True)
shutil.copyfile('isolated/keys.ts',keys)
