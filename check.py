"""Check the rendered portfolio against local sources, including internal links."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit,unquote
import json,sys,csv

root=Path(__file__).resolve().parent
from project import SITE as site, PREFIX, PUBLIC_URL
works=json.loads((root/'content/works.json').read_text())
class Inspect(HTMLParser):
    def __init__(self,path):
        super().__init__()
        self.ids=set()
        self.urls=[]
        self.readers=[]
        self.h1=0
        self.feed(path.read_text())
        assert self.h1==1,path
    def handle_starttag(self,tag,attrs):
        d=dict(attrs)
        if 'id' in d:
            assert d['id'] not in self.ids,d['id']
            self.ids.add(d['id'])
        if 'data-reader' in d:
            self.readers.append((int(d['data-reader']),d.get('href')))
        if tag=='h1':self.h1+=1
        if 'data-links' in d:self.urls.extend(d['data-links'].split())
        for attr in ('href','src','data-src'):
            if attr in d:self.urls.append(d[attr])
pages={p:Inspect(p) for p in site.rglob('*.html')}
count=0
for path,page in pages.items():
    for ref in page.urls:
        q=urlsplit(urljoin(PREFIX+path.relative_to(site).as_posix(),ref))
        if q.scheme=='https': continue
        assert not q.scheme and not q.netloc,ref
        assert q.path.startswith(PREFIX),(path,ref)
        dest=site/unquote(q.path.removeprefix(PREFIX))
        if dest.is_dir():dest/='index.html'
        assert dest.is_file(),(path,ref)
        if q.fragment:assert q.fragment in pages[dest].ids,(path,ref)
        count+=1
for p in works:
    article=site/'publications'/p['slug']
    bib=(article/'citation.bib').read_text()
    assert p['doi'] in bib and p['year'] in bib and (article/'index.html') in pages
    assert ' and '.join('{'+a+'}' for a in p['authors']) in bib
assert len(list(site.rglob('*.bib')))==len(works)
print(f'{len(pages)} documents, {count} internal references and {len(works)} BibTeX records passed.')
if len(sys.argv)>1:
    with open(sys.argv[1],encoding='utf-8-sig') as f:
        rows={r['ID']:r for r in csv.DictReader(f)}
    for p in works:
        r=rows[p['id']]
        for k,h in [('doi','DOI'),('title','Title (profile wording for leads)'),('year','Year (event only for leads)'),('venue','Venue')]:
            assert p[k]==r[h],(p['id'],k,p[k],r[h])
        assert p['authors']==r['Authors in source order'].split(' | '),p['id']
    print('Publication audit fields and author order match.')

from xml.etree import ElementTree
assert (site/'.nojekyll').exists() and not (site/'CNAME').exists()
locations={n.text for n in ElementTree.parse(site/'sitemap.xml').iterfind('.//{*}loc')}
assert locations=={PUBLIC_URL+p.relative_to(site).as_posix().removesuffix('index.html') for p in pages if p.name=='index.html'}
# The illustrated reader numbers papers oldest first. The archive lists
# them in reverse and each summary must still point to its own citation.
studies=json.loads((site/'assets/journey.json').read_text())
summaries=json.loads((root/'content/destinations.json').read_text())
from html import escape
for document, page in pages.items():
    for number, href in page.readers:
        assert 0 <= number < len(studies), (document,number)
        slug=studies[number]['slug']
        assert href in (f'{PREFIX}?paper={slug}', f'{PREFIX}publications/{slug}/'), (document,number,href)
for study in studies:
    path=site/'publications'/study['slug']/'index.html'
    assert escape(summaries[study['id']][1]) in path.read_text(),path
    assert len(pages[path].readers)==1,path
    route=urlsplit(study['experiment'][1])
    assert route.path.startswith(PREFIX)
    target=site/route.path.removeprefix(PREFIX)/'index.html'
    assert target in pages and (not route.fragment or route.fragment in pages[target].ids)
print(f'{len(locations)} canonical pages and all experiment paths checked under {PREFIX}.')
