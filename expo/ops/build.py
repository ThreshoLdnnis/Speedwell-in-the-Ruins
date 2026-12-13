"""Assemble an isolated, reproducible static site. No server files are copied."""
import json, re, shutil, subprocess, os, hashlib, tempfile, argparse
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit,unquote
root=Path(__file__).resolve().parents[1]
source=root/'public'
(root/'qa').mkdir(exist_ok=True)
parser=argparse.ArgumentParser()
parser.add_argument('--personal',action='store_true',help='Private Mac-only build, do not publish')
personal=parser.parse_args().personal
dest=root/('personal' if personal else 'build')
esbuild=os.environ.get('ESBUILD') or shutil.which('esbuild')
if not esbuild:raise SystemExit('Set ESBUILD to esbuild 0.25.12.')
allowed={'.css','.js','.html','.txt','.jpg','.webp','.svg','.woff2','.json'}
def audit(base):
    class Links(HTMLParser):
        def handle_starttag(self,tag,attrs):
            inline=[k for k,v in attrs if k.startswith('on')]
            assert not inline,(p,inline)
            for attr,value in attrs:
                if not value or attr not in ('src','href','poster'):continue
                if value.startswith('https://') and tag=='a' and p.name=='credits.html':continue
                url=urlsplit(urljoin('/'+str(p.relative_to(base)),value))
                assert not (url.netloc or url.scheme),(p,value)
                dest=base/unquote(url.path.lstrip('/'))
                if dest.is_dir():dest/='index.html'
                assert dest.is_file(),(p,dest)
    for p in base.rglob('*'):
        assert not p.is_symlink(),p
        assert not p.name.startswith('.'),p
        if p.is_dir():continue
        assert p.is_file() and p.stat().st_size and p.suffix.lower() in allowed,p
        if p.suffix in ('.webp','.jpg','.woff2'):continue
        s=p.read_text()
        if personal and p.relative_to(base).as_posix()=='make/desk.js':
            s=s.replace('http://127.0.0.1:4374','')
        if not personal and p.suffix=='.js':
            assert '/api/design' not in s and '/api/status' not in s,p
        assert not re.search(r'127\.0\.0\.1|localhost|0\.0\.0\.0|\[::1\]|file://|/Users/|sk-[a-zA-Z0-9_-]{17,}|PRIVATE KEY|api\.openai-next\.com',s),p
        if p.suffix=='.html':Links().feed(s)
        if p.suffix=='.json':json.loads(s)
        if p.suffix=='.js' and '.min.' not in p.name:
            subprocess.run(['node','--input-type=module','--check'],input=s,text=True,check=True,stdout=subprocess.DEVNULL)
    for item in json.loads((base/'box/items.json').read_text()):
        assert (base/item['src'].lstrip('/')).is_file(),item['id']
audit(source)
catalog=json.dumps(json.loads((source/'box/items.json').read_text()),ensure_ascii=False,separators=(',',':'))
# Ship the same material list inside the two entry modules. A cold visit no longer
# needs a second round trip before the visitor can begin selecting an item.
transforms={'make/state.js':("await fetch('/box/items.json').then(r=>r.json())",catalog),
            'box/box.js':('const response = await fetch("items.json");\n  const items = await response.json();','const items = '+catalog+';')}
with tempfile.TemporaryDirectory(dir=root) as temp:
    temp=Path(temp)
    site=temp/'site'
    shutil.copytree(source,site)
    if personal:
        shutil.copyfile(root/'ops/personal-advisor.js',site/'make/advisor.js')
    else:
        for page in site.rglob('*.html'):
            html=page.read_text()
            assert html.count('</title>')==1 and '/shared/analytics.js' not in html,page
            page.write_text(html.replace('</title>','</title>\n<script defer src="/shared/analytics.js"></script>'))
    for name,(old,new) in transforms.items():
        p=site/name
        data=p.read_text()
        assert data.count(old)==1
        p.write_text(data.replace(old,new))
    entries=['make/desk.js','box/box.js','gallery/wall.js','community/community.js','community/sharing.js','mine/mine.js','work/share.js']
    meta=temp/'modules.json'
    subprocess.run([esbuild,*entries,'--bundle','--format=esm','--target=es2022','--charset=utf8','--minify','--legal-comments=inline',
                    '--outbase=.','--outdir='+str(temp/'bundles'),'--metafile='+str(meta)],check=True,cwd=site)
    for name in json.loads(meta.read_text())['inputs']:
        if name.endswith('.js') and name not in entries and not name.startswith(('work/','shared/')):
            (site/name).unlink()
    # The QR encoder and its license header must stay together when bundled.
    (site/'work/vendor/qr.min.js').unlink()
    (site/'work/vendor').rmdir()
    for name in entries:shutil.copyfile(temp/'bundles'/name,site/name)
    audit(site)
    if dest.exists():
        assert (dest/'index.html').is_file() and dest.resolve().parent==root
        dest.rename(temp/'previous')
    site.rename(dest)
files=sorted(p for p in dest.rglob('*') if p.is_file())
summary=''.join(f'{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.relative_to(dest)}\n' for p in files)
(root/'qa'/('private.sha256' if personal else 'site.sha256')).write_text(summary)
print('Private' if personal else 'Public',hashlib.sha256(summary.encode()).hexdigest()[:16],len(files),'files',sum(p.stat().st_size for p in files),'bytes')
