"""Package a reviewed Git commit with required data and an integrity manifest."""
import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import stat
import subprocess
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

MANIFEST = 'RELEASE-MANIFEST.json'


def check(condition, message):
    if not condition:
        raise ValueError(message)


def safe(name):
    p = PurePosixPath(name)
    blocked = {'.git', '.now', 'node_modules', '.private', '__pycache__', '.ssh'}
    check(not p.is_absolute() and str(p) == name and '..' not in p.parts
          and not any(part.lower() in blocked or part.lower().startswith('.env') for part in p.parts)
          and p.suffix.lower() not in {'.pem', '.key', '.har', '.log', '.p12'}
          and p.name.lower() not in {'credentials.json', 'storage-state.json', 'auth.json'}
          and ':' not in name and chr(92) not in name, f'Unsafe archive entry {name}')


def inventory(files, revision):
    spec = json.loads(files['release.json'])
    check(spec.get('name'), 'Missing project name')
    for group in ('data', 'replay', 'required'):
        paths = spec.get(group)
        check(isinstance(paths, list) and paths, 'Missing '+group)
        for name in paths:
            check(files.get(name, b'').strip(), 'Missing or empty '+name)
    check(any(PurePosixPath(p).suffix in {'.csv', '.json', '.jsonl', '.xml', '.sql'}
              for p in spec['data']), 'Include a readable dataset')
    return dict(project=spec, commit=revision,
                sha256={n: hashlib.sha256(b).hexdigest() for n,b in files.items()})


def verify(path):
    with ZipFile(path) as z:
        names = z.namelist()
        check(len(set(n.casefold() for n in names)) == len(names), 'Duplicate archive entry')
        for item in z.infolist():
            safe(item.filename)
            check(not stat.S_ISLNK(item.external_attr >> 16), 'Symlink in archive')
        manifest = json.loads(z.read(MANIFEST))
        files = {n:z.read(n) for n in names if n != MANIFEST}
        check(manifest == inventory(files, manifest['commit']), 'Manifest mismatch')
        return manifest['commit']


def git(*args):
    return subprocess.check_output(['git', *args])


def package(path):
    check(not git('rev-parse','--show-prefix').strip(), 'Run from repository root')
    check(not git('status','--porcelain'), 'Review and commit outstanding changes')
    revision = git('rev-parse','HEAD').decode().strip()
    files = {}
    for entry in git('ls-tree','-rz',revision).split(b'\0'):
        if not entry:
            continue
        meta, raw = entry.split(b'\t',1)
        mode, _, oid = meta.split()
        name = raw.decode()
        safe(name)
        check(mode in (b'100644',b'100755') and name != MANIFEST, 'Unsupported entry '+name)
        files[name] = git('cat-file','blob',oid.decode())
    manifest = inventory(files,revision)
    files[MANIFEST] = json.dumps(manifest,indent=2,sort_keys=True).encode()
    path.parent.mkdir(parents=True,exist_ok=True)
    with ZipFile(path,'x') as z:
        for name,content in sorted(files.items()):
            z.writestr(ZipInfo(name),content,compress_type=ZIP_DEFLATED)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--verify',action='store_true')
    parser.add_argument('archive',type=Path)
    args = parser.parse_args()
    if not args.verify:
        package(args.archive)
    print(verify(args.archive), hashlib.sha256(args.archive.read_bytes()).hexdigest(), args.archive)
