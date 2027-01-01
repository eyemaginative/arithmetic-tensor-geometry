"""Offline package and site checks. Run python -B tools/verify.py from any directory."""
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
import re
import struct
from urllib.parse import unquote, urljoin, urlsplit

BASE='https://eyemaginative.github.io/arithmetic-tensor-geometry/'
ROOT=Path(__file__).resolve().parents[1]
DOCS=ROOT/'docs'


def require(ok, reason):
    if not ok:
        raise ValueError(str(reason))


def manifest():
    listed=set()
    for line in (ROOT/'SHA256SUMS.txt').read_text(encoding='utf8').splitlines():
        digest, name=line.split('  ',1)
        file=ROOT/name
        require(file.resolve().is_relative_to(ROOT) and name not in listed and
                file.is_file() and not file.is_symlink(), name)
        require(sha256(file.read_bytes()).hexdigest()==digest, 'changed file '+name)
        listed.add(name)
    actual={p.relative_to(ROOT).as_posix() for p in ROOT.rglob('*')
            if p.is_file() and not set(p.relative_to(ROOT).parts)&{'.git','__pycache__','.venv'}}
    require(actual == listed|{'SHA256SUMS.txt'},actual ^ (listed|{'SHA256SUMS.txt'}))
    print('SHA-256 verified for',len(listed),'files')


class Page(HTMLParser):
    def __init__(self,path):
        super().__init__()
        self.path=path
        self.ids=set()
        self.refs=[]
        self.labels=[]
        self.og={}
        self.exercises=0
        self.in_exercises=False
        self.canonical=None
        self.base=None
        self.feed(path.read_text(encoding='utf8'))
        self.close()

    def handle_starttag(self,tag,attrs):
        opts=dict(attrs)
        if 'id' in opts:
            require(opts['id'] not in self.ids,(self.path,opts['id']))
            self.ids.add(opts['id'])
        if tag=='section':
            self.in_exercises=opts.get('id')=='exercises'
        if tag=='details' and self.in_exercises:
            self.exercises+=1
        if tag=='label' and 'for' in opts:
            self.labels.append(opts['for'])
        if tag=='meta' and opts.get('property','').startswith('og:'):
            self.og[opts['property'][3:]]=opts['content']
        if tag=='link' and opts.get('rel')=='canonical':
            self.canonical=opts['href']
        if tag=='base':
            require(self.base is None and opts.get('href')==urlsplit(BASE).path+'games/meridian/'
                    and self.path.is_relative_to(DOCS/'games/meridian'),self.path)
            self.base=urljoin(BASE,opts['href'])
        for kind in ('href','src','poster'):
            if kind in opts:
                url=opts[kind]
                if tag in ('script','img','video','source') or opts.get('rel')=='stylesheet':
                    require(not urlsplit(url).scheme and not url.startswith('//'),url)
                if not urlsplit(url).scheme or url.startswith(BASE):
                    self.refs.append(url)

    def handle_endtag(self,tag):
        if tag=='section':
            self.in_exercises=False


def check_link(source,url,pages):
    if source in pages:
        relative=source.relative_to(DOCS).as_posix()
        url=urljoin(pages[source].base or BASE+relative,url)
    require(url.startswith(BASE),(source,url))
    x=urlsplit(url[len(BASE):])
    target=DOCS/unquote(x.path)
    if target.is_dir():
        target=target/'index.html'
    target=target.resolve()
    require(target.is_relative_to(DOCS) and target.is_file(),(source,url))
    if x.fragment:
        fragment=unquote(x.fragment)
        # Meridian gallery links select a numbered wing through the URL fragment.
        if target==DOCS/'games/meridian/gallery.html' and re.fullmatch(r'[1-9][0-9]*',fragment):
            deps={ref.split('?')[0] for ref in pages[target].refs}
            require({'Player/station-geometry.js','Player/registry.js'}<=deps,url)
            player=target.parent/'Player'
            router=(player/'station-geometry.js').read_text(encoding='utf8')
            registry=(player/'registry.js').read_text(encoding='utf8')
            ids=set(re.findall(r'(?m)^\s*"?n"?\s*:\s*([1-9][0-9]*)\s*,',registry))
            # The router enumerates multi-digit wings and groups 1 through 9.
            prefix='location.hash.match(/^#('
            require(prefix in router and fragment in ids,url)
            choices=router.split(prefix,1)[1].split(')$/)',1)[0].split('|')
            require(fragment in choices or ('[1-9]' in choices and len(fragment)==1),url)
            return
        require(target in pages and fragment in pages[target].ids,(source,url))


def site():
    pages={p:Page(p) for p in DOCS.rglob('*.html')}
    links=0
    for path,page in pages.items():
        for url in page.refs:
            check_link(path,url,pages)
            links+=1
        for field in page.labels:
            require(field in page.ids,(path,field))
    lessons=[DOCS/'lessons'/f'ATG-{n:02}'/'index.html' for n in range(1,13)]
    lab=DOCS/'labs/spherical-computer/index.html'
    require('labs/spherical-computer/index.html' in pages[DOCS/'index.html'].refs,lab)
    require('companion-laboratories' in pages[DOCS/'index.html'].ids,lab)
    golden=DOCS/'labs/golden-network/index.html'
    require('labs/golden-network/index.html' in pages[DOCS/'index.html'].refs,golden)
    silent=DOCS/'labs/the-silent-prime/index.html'
    require('labs/the-silent-prime/index.html' in pages[DOCS/'index.html'].refs,silent)
    chamber=DOCS/'labs/reconstruction-chamber/index.html'
    require('labs/reconstruction-chamber/index.html' in pages[DOCS/'index.html'].refs,chamber)
    observatory=DOCS/'labs/the-reversible-observatory/index.html'
    require('labs/the-reversible-observatory/index.html' in pages[DOCS/'index.html'].refs,observatory)
    for path in [DOCS/'index.html',lab,golden,silent,chamber,observatory,*lessons]:
        page=pages[path]
        relative=path.parent.relative_to(DOCS).as_posix()
        expected=BASE+('' if relative=='.' else relative+'/')
        require(page.canonical==page.og.get('url')==expected,(path,expected))
        require(all(page.og.get(key) for key in ['title','description','image','image:alt']),path)
        require(page.og['image'].startswith(BASE),path)
        data=(DOCS/page.og['image'][len(BASE):]).read_bytes()
        require(data[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',data[16:24])==(1200,630),path)
        require(page.og.get('image:width')=='1200' and page.og.get('image:height')=='630',path)
        if path in lessons:
            require(page.exercises==8,(path,page.exercises))
            require(relative+'/index.html' in pages[DOCS/'index.html'].refs,relative)
    social=0
    for path in (ROOT/'social/facebook').glob('*.txt'):
        for url in re.findall(re.escape(BASE)+r'[^\s<>]*',path.read_text(encoding='utf8')):
            check_link(path,url.rstrip('.,)'),pages)
            social+=1
    print(len(pages),'HTML pages,',links,'site links and assets,',social,'social links,',
          len(lessons)+6,'preview declarations,',sum(pages[p].exercises for p in lessons),'worked exercises')


if __name__=='__main__':
    manifest()
    site()
