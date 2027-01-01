"""Render the GitHub Pages site with Python 3.11+. No network required."""
from pathlib import Path
from html import escape as esc
import json,shutil,math,re
from figures import images
from landing import landing
from interests import topics, entry, sampler
ROOT=Path(__file__).resolve().parent
from project import SITE as OUT, PUBLIC_URL, project_links
permalinks = []
WORKS=json.loads((ROOT/'content/works.json').read_text())
paper={p['id']:p for p in WORKS}
assert len(WORKS)==len(paper)==len(set(x['slug'] for x in WORKS))
assert len(set(p['doi'].lower() for p in WORKS if p['doi']))==sum(bool(p['doi'])for p in WORKS)
assert all(p['url']=='https://doi.org/'+p['doi'] for p in WORKS if p['doi'])
assert all(re.fullmatch('[a-z0-9-]+',p['slug']) and p['area'] in (0,1,2) for p in WORKS)
assert all(re.fullmatch(r'\d{4}',p['year']) and p['kind'] in ('Conference paper','Proceedings chapter','Book chapter','Journal article') for p in WORKS)
assert all(not url or url.startswith('https://') for p in WORKS for url in (p['url'] or p['publisher'],))
shutil.copytree(ROOT/'assets',OUT/'assets',dirs_exist_ok=True)
images(OUT/'assets')
nav=[('about','About'),('research','Research'),('publications','Publications'),('projects','Projects'),('teaching','Teaching'),('lab','Lab'),('interests','Interests')]
orcid='https://orcid.org/0000-0002-8479-181X'
fisat='https://fisat.ac.in/faculty/ms-sreevidya-p/'
dept='https://fisat.ac.in/department/electronics-and-instrumentation-engineering/'
funds='https://fisat.ac.in/college-research-cell/grants-and-funded-projects/'
areas=['Multimodal computing','Biomedical signals','Intelligent systems']
keys=['multimodal','biomedical','systems']
art=['net','trace','chip']
summaries=['Combining visual, acoustic and language features to study human expression.','Finding structure in ECG signals, ultrasound images and brain MRI scans.','Bringing sensing, control and machine learning into engineering applications.']
paths={'arrow':'M4 12h16m-6-6 6 6-6 6','ext':'M5 19 19 5M6 5h13v13','down':'M12 3v18m-7-7 7 7 7-7','left':'M20 12H4m7-7-7 7 7 7','right':'M4 12h16m-7-7 7 7-7 7','mail':'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2Zm-1 1 9 7 9-7','book':'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14','menu':'M3 7h18M3 17h18','search':'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6','copy':'M9 9h12v12H9zM15 6V3H3v12h3','download':'M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6'}
def icon(k):return f'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="{paths[k]}"/></svg>'
def link(href,label,kind='textlink',symbol='arrow'):return f'<a class="{kind}" href="{esc(href)}">{label}{icon(symbol) if symbol in ("left","down") or href.startswith("https://") else ""}</a>'
def citeurl(p):return '/publications/'+p['slug']+'/'
def lead(title,text=''):return f'<div class="intro"><h1>{title}</h1>'+ (f'<p>{text}</p>'if text else '')+'</div>'
def label(i):return f'<span class="number">0{i+1}</span>'
paths.update({'expand':'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6','close':'M5 5l14 14M5 19 19 5','pause':'M8 5v14M16 5v14','play':'M6 4v16l13-8z','reset':'M3 10a9 9 0 1 1 2 8 M3 4v6h6','drag':'M3 12h18m-5-5 5 5-5 5m-8-10-5 5 5 5','diag':'M5 5l14 14M6 19h13V6','save':'M5 3h14v18l-7-5-7 5z'})
paths['soundwave']='M2 10v4 M6 6v12 M10 2v20 M14 7v10 M18 4v16 M22 10v4'
paths['grid']='M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h6v6h-6z'
paths['tune']='M2 7h4m6 0h10M2 17h10m6 0h4M12 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0M18 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0'
def brand():return '<a class="brand" aria-label="Dr. Sreevidya P, home" href="/"><img src="/assets/monogram.svg" width="123" height="75" alt=""></a>'
def output(slug,title,desc,body,ld=None):
    active=slug.split('/')[0]
    def item(k,name):
        if k=='interests':
            here=' aria-current="true"' if active=='interests' else ''
            return f'<a href="/#interests"{here}>Interests</a>'
        current=' aria-current="page"'if k==active else ''
        return f'<a href="/{k+"/" if k else ""}"{current}>{name}</a>'
    navitems=''.join(item(*x)for x in nav)
    unique=title+' · Dr. Sreevidya P' if slug else 'Dr. Sreevidya P · Associate Professor at FISAT'
    schema=json.dumps(ld or {'@context':'https://schema.org','@type':'WebPage','name':unique,'description':desc},ensure_ascii=False).replace('<','\\u003c')
    extra='<script type="module" src="/assets/workbench.js"></script>' if not slug else ''
    custom='<link rel="stylesheet" href="/assets/drift.css"><script type="module" src="/assets/drift.js"></script>' if not slug else '' if active in ('404','particles') else '<link rel="stylesheet" href="/assets/inside.css"><script type="module" src="/assets/inside.js"></script>'
    if active=='publications':extra+='<script type="module" src="/assets/catalog.js"></script>'
    if active == 'interests':
        module = {'music':'cycle','dance':'cycle','vegetables':'garden','succulents':'garden'}.get(slug.split('/')[-1])
        if module:
            extra+=f'<link rel="stylesheet" href="/assets/{module}.css">'
    if not slug:
        extra+='<link rel="preload" href="/assets/display.woff2" as="font" type="font/woff2" crossorigin>'
    if slug == '404':
        metadata = '<meta name="robots" content="noindex">'
    else:
        canonical = PUBLIC_URL + (slug+'/' if slug else '')
        permalinks.append(canonical)
        metadata = f'<link rel="canonical" href="{canonical}"><meta property="og:url" content="{canonical}">'
    illustrated=active in ('','interests','research','projects','teaching','about')
    insert=''
    if illustrated:
        insert+='<link rel="stylesheet" href="/assets/ink-connections.css">'
    if active in ('','publications'):
        insert+='<link rel="stylesheet" href="/assets/fieldnotes.css"><script type="module" src="/assets/fieldnotes.js"></script>'
        insert+='<link rel="stylesheet" href="/assets/paper-garden.css"><link rel="stylesheet" href="/assets/mentor.css"><script type="module" src="/assets/mentor.js"></script>'
    if not slug:
        insert+='<link rel="stylesheet" href="/assets/river.css"><script type="module" src="/assets/river.js"></script>'
    page=f'''<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(unique)}</title>{extra}
<meta name="description" content="{esc(desc)}">{metadata}<meta name="theme-color" content="#fcf6ea">
<meta property="og:title" content="{esc(unique)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:type" content="website"><meta property="og:image" content="{PUBLIC_URL}assets/rhythm.webp">
<link rel="icon" href="/assets/monogram.svg" type="image/svg+xml"><link rel="preload" as="font" crossorigin href="/assets/anek.woff2">
<link rel="stylesheet" href="/assets/site.css"><link rel="stylesheet" href="/assets/atlas.css">{custom}<link rel="stylesheet" href="/assets/journal.css"><link rel="stylesheet" href="/assets/edition.css"><link rel="stylesheet" href="/assets/bench.css"><link rel="stylesheet" href="/assets/reader.css"><link rel="stylesheet" href="/assets/folio.css">{insert}<script type="module" src="/assets/folio.js"></script><script type="module" src="/assets/atlas.js"></script><script type="application/ld+json">{schema}</script><script defer src="/assets/site.js"></script></head>
<body class="{"studio-page" if active=="particles" else active or "home"}"><a class="skip" href="#main">Skip to content</a>
<header><div class="shell head">{brand()}<nav aria-label="Primary" id="nav">{navitems}</nav>
<div class="tools"><button hidden id="audio" aria-pressed="false" aria-label="Sound off"><span class="equalizer" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span>Sound off</span></button>
<a class="contactBtn" href="/contact/">Contact {icon("ext")}</a></div>
<button hidden class="menu" aria-label="Menu" aria-controls="nav" aria-expanded="false">{icon('menu')}</button></div></header>
<main id="main" tabindex="-1">{body}</main>
<footer><div class="shell"><div class="foot">{brand()}<div>Electronics &amp; Instrumentation Engineering<br>FISAT, Angamaly, Kerala, India</div>
<div class="footlinks">{link('/','Home')}{link('/particles/','Particles')}{link('/credits/','Credits')}{link(orcid,'ORCID','textlink','ext')}{link(fisat,'FISAT profile','textlink','ext')}{link('/contact/','Contact')}</div></div></div></footer></body></html>'''
    dest=OUT/slug/'index.html' if slug!='404'else OUT/'404.html'
    dest.parent.mkdir(exist_ok=True,parents=True);dest.write_text(project_links(page))
def cards():
    return '<div class="areas">'+''.join(f'''<a class="area a{i}" href="/research/#{keys[i]}"><div class="art"><img alt="" src="/assets/{art[i]}.svg" width="560" height="300">{label(i)}{icon('ext')}</div><div class="areaBody"><h3>{title}</h3><p>{summaries[i]}</p></div></a>'''for i,title in enumerate(areas))+'</div>'
def paperrow(p,extra=False):
    credit=', '.join(map(esc,p['authors']))
    venue=p['series'] or p['venue']
    attrs=(f'data-row data-venue="{esc(p["venue"])}" data-area="{p["area"]}" data-kind="{p["kind"]}" data-year="{p["year"]}" data-doi="{p["doi"]}"'if extra else '')
    return f'''<article class="paper" {attrs}><div class="date">{p['year']}</div><div><div class="category">{p['kind']}</div><h3><a href="{citeurl(p)}">{esc(p['title'])}</a></h3><p>{credit}</p><em>{esc(venue)}</em></div>{icon("arrow")}</article>'''
def group(title,url,action):return f'<div class="sectionhead"><h2>{title}</h2>{link(url,action)}</div>'
def modes():
    return ''.join(f'''<button class="mode" data-mode="{i}" aria-pressed="{str(i==0).lower()}"><span>0{i+1}</span>{title}</button>''' for i,title in enumerate(['Face','Cortex','Rover']))
def home():
    return f'''<section class="stage" data-scene="0" aria-label="Research in three dimensions">
<div id="panel" hidden><div><div class="tiny">Particle studio</div><strong id="piece">Facial geometry</strong></div><label>Scatter<input type="range" id="scatter" min="0" max="100" value="0"></label><button id="exit" aria-label="Close studio">{icon('close')}</button></div>
<div class="inner shell">
<div class="story">
<span id="studyNo" hidden>01</span>
<h1 id="studyTitle">Facial geometry</h1>
<p id="introcopy">The points outline a generic face. Drag to see how the lips and eyelids curve in profile.</p>
<div class="actions"><a class="btn" id="studyPaper" href="{citeurl(paper['R033'])}" data-links="{' '.join(citeurl(paper[i]) for i in ['R033','R022','R036'])}">Paper summary</a>
{link('/research/#multimodal','Research','btn secondary','arrow')}</div>
</div>
<div class="space">

<div class="particles"><img src="/assets/scene0.webp" width="1010" height="730" alt="Generic face formed from lime and white points" id="still"><canvas tabindex="0" aria-label="Generic face made of particles. Drag or use arrow keys to rotate. Home resets the view."></canvas></div>
<div class="telemetry"><span></span><span></span><span></span><span></span></div>
<div class="command" hidden><button id="wide" aria-label="Expand scene">{icon('expand')}</button><button id="pause" aria-label="Pause motion">{icon('pause')}</button><button id="zero" aria-label="Reset orientation">{icon('reset')}</button><span>{icon('drag')} Drag to rotate</span></div>
</div>
</div>
<div class="deck shell" hidden><div class="modes" role="group" aria-label="Select a research scene">{modes()}</div>
<div class="stepper"><span id="current" aria-live="polite">01</span><span class="track"><b></b></span>03<button data-step="-1" aria-label="Previous scene">{icon('left')}</button><button data-step="1" aria-label="Next scene">{icon('right')}</button></div></div>
</section>
<section class="feature shell" id="research"><div><span id="number" hidden>01</span><h2 id="focusTitle">Faces, voices and words</h2></div>
<div><p id="focusCopy">The model uses facial movements alongside speech and a transcript. It learns to predict the labels that people assigned to each recording.</p>
<div class="row"><a class="textlink" id="areaLink" href="/research/#multimodal">Multimodal computing{icon("arrow")}</a><a class="textlink" id="labLink" href="/lab/#combine">Mix two signals{icon('ext')}</a></div></div></section>
<section class="portal"><div class="shell"><div><h2>Waveform synthesizer</h2><p>Sketch one cycle of a wave. Listen to it repeat, then rebuild its shape one harmonic at a time.</p>{link('/lab/#sound','Draw a waveform','btn','arrow')}</div>
<a class="spectrum" href="/lab/" aria-label="Open the waveform synthesizer"><img src="/assets/harmonics.svg" width="620" height="325" loading="lazy" alt=""></a></div></section>
<section class="shell block">{group('Selected publications','/publications/','All publications')}<div class="papers">{''.join(paperrow(paper[k])for k in ['R033','R031','R037','R047'])}</div></section>'''
author={'@context':'https://schema.org','@type':'Person','name':'Dr. Sreevidya P','jobTitle':'Associate Professor','worksFor':{'@type':'CollegeOrUniversity','name':'Federal Institute of Science and Technology'},'sameAs':[orcid,fisat],'knowsAbout':areas}
output('','Home','Dr. Sreevidya P, Associate Professor of Electronics and Instrumentation Engineering at FISAT, Kerala. Research, mentoring, vegetable gardening, succulent farming, music and classical dance.',landing(WORKS,icon,link,ROOT,OUT),author)
output('particles','Particle studies','Rotate the face, cortex and rover models and open the related publications.',home(),author)

def filterbar():
    def select(k,name,opts):
        return f'<label><span class="sr">{name}</span><select id="{k}"><option value="">{name}</option>'+''.join(f'<option value="{v}">{esc(n)}</option>'for v,n in opts)+'</select></label>'
    types=sorted({p['kind'] for p in WORKS})
    years=sorted({p['year'] for p in WORKS},reverse=True)
    dates=[]
    for year in reversed(years):
        points=''.join(f'<i class="pt{p["area"]}" data-idx="{i}"></i>' for i,p in enumerate(WORKS) if p['year']==year)
        dates.append(f'<button data-date="{year}" aria-pressed="false">{points}<span>{year}</span></button>')
    tags=''.join(f'<span><i class="pt{i}"></i>{name}</span>'for i,name in enumerate(areas))
    return f'''<div id="filters" hidden><div class="timeline"><div class="tags">{tags}</div>
<div class="years" role="group" aria-label="Filter by year. Each mark represents a publication.">{''.join(dates)}</div></div>
<div class="controls">
<label class="search">{icon('search')}<input type="search" id="q" aria-label="Search by title, author, venue or DOI" placeholder="Title, author, venue or DOI"></label>
{select('area','All areas',enumerate(areas))}{select('kind','All types',[(k,k)for k in types])}{select('year','All years',[(y,y)for y in years])}</div>
<div class="results"><span id="found" role="status"></span><button id="clear">Clear filters</button><button id="export" class="textlink">Export BibTeX {icon("download")}</button></div></div>'''
def pubpage():
    body=lead('Publications')+f'<a class="textlink browseStudies" data-reader="18" href="{citeurl(WORKS[0])}">Illustrated index</a>'
    return f'''<div class="shell document">{body}{filterbar()}<section aria-labelledby="list-heading"><h2 class="sr" id="list-heading">Publication list</h2><div class="papers">{''.join(paperrow(p,True) for p in WORKS)}</div><p class="empty" hidden>No matching publications. Try another keyword or clear the filters.</p></section></div>'''
output('publications','Publications','Search 19 selected publications by Dr. Sreevidya P. Filter by year, research area or publication type and export citations in BibTeX.',pubpage())
def bib(p):
    art=p['kind']=='Journal article'
    typ='article' if art else 'incollection' if p['kind']=='Book chapter' else 'inproceedings'
    fields={'title':'{'+p['title']+'}','author':' and '.join('{'+a+'}'for a in p['authors']),'journal'if art else 'booktitle':p['venue'],'series':p['series'],'year':p['year'],'volume':p['volume'],'number':p['issue'],'pages':re.sub('[-–]+','--',p['pages']),'doi':p['doi'],'url':p['url']or p['publisher']}
    return '@'+typ+'{sreevidya'+p['year']+p['slug'].replace('-','')+',\n'+',\n'.join('  '+k+' = {'+v.replace('&',r'\&')+'}'for k,v in fields.items()if v)+'\n}\n'
(OUT/'assets/citations.json').write_text(json.dumps([bib(p) for p in WORKS],ensure_ascii=False))
def detail(p):
    i=p['area'];kind=p['kind']
    url=p['url']or p['publisher']
    more=next(q for q in WORKS if q['area']==i and q!=p)
    source=link(url,'Open DOI' if p['doi'] else 'Journal record','btn','ext')if url else link('https://fisat.ac.in/publications/','FISAT index · row 380','btn','ext')
    parts=[p['venue'],p['series'],'Vol. '+p['volume'] if p['volume'] else '', 'Issue '+p['issue'] if p['issue'] else '','pp. '+p['pages'] if p['pages'] else '']
    parts=[x for x in parts if x]
    cite=', '.join(p['authors'])+' ('+p['year']+'). '+p['title']+'. '+', '.join(parts)+'. '+url
    schema={'@context':'https://schema.org','@type':'ScholarlyArticle','name':p['title'],'author':[{'@type':'Person','name':a}for a in p['authors']],'datePublished':p['year'],'isPartOf':{'@type':'CreativeWork','name':p['venue']}}
    if url:schema['sameAs']=url
    metadata=(', '.join(p['authors'])+'. '+p['venue']+' ('+p['year']+').')
    body=f'''<div class="shell document"><div class="back">{link('/publications/','All publications','textlink reverse','left')}</div>
<article class="paperpage" data-paper="{p['id']}"><div class="eyebrow">{kind}, {p['year']}</div>
<h1>{esc(p['title'])}</h1><p class="authors">{esc(', '.join(p['authors']))}</p>
<div class="twocol"><div><h2>Publication details</h2><p>{esc(parts[0])}</p><p>{esc(' · '.join(parts[1:]))}</p>
<p>{esc(p['doi'])}</p><div class="actions">{source}{link('/?paper='+p['slug'],'Illustrated summary','textlink','ext')}</div></div>
<section class="cite"><h2>Citation</h2><p id="citation">{esc(cite.strip())}</p><div class="row"><button id="copy" hidden class="textlink" data-target="citation">{icon('copy')}Copy citation</button><a class="textlink" href="citation.bib" download="{p['slug']}.bib">{icon('download')}BibTeX</a></div><small role="status" id="copied"></small></section></div>
</article><div class="sectionhead"><h2>Related research</h2>{link('/research/#'+keys[i],areas[i])}</div>{paperrow(more)}</div>'''
    output('publications/'+p['slug'],p['title'],metadata,body,schema)
    (OUT/'publications'/p['slug']/'citation.bib').write_text(bib(p))
for p in WORKS:detail(p)

def strip(links):
    return '<div class="anchorlinks">'+''.join(link('#'+a,b,'textlink','down')for a,b in links)+'</div>'
def theme(i,question,explanation,refs):
    links=''.join(link(citeurl(paper[r]),esc(paper[r]['title'])+' ('+paper[r]['year']+')') for r in refs)
    return f'''<section class="theme" id="{keys[i]}"><div class="art a{i}"><img src="/assets/{art[i]}.svg" width="560" height="300" alt="">{label(i)}</div><div class="prose">
<h2>{areas[i]}</h2><h3>{question}</h3><p>{explanation}</p><div class="references">{links}</div><div class="row">{link('/publications/?area='+str(i),'More publications')}{link(['/lab/#combine','#signal','/lab/#terrain'][i],['Mix two signals','Adjust the filter','Drive the rover'][i],'textlink','ext')}</div></div></section>'''
def wave(n):return .58*math.sin(math.tau*n/100)+.2*math.sin(math.tau*n/13)+.14*math.cos(math.tau*n/7)
def poly(k):return 'M'+' '.join(f'{i*2} {round(130-115*sum(wave(j) for j in range(i-k,i+k+1))/(2*k+1),2)}'for i in range(301))
def visual():
    return f'''<section id="signal" class="demo"><h2>Filtering a synthetic signal</h2><div class="experiment"><div><div class="key"><span>Input</span><span>Moving average</span></div>
<svg role="img" aria-label="A three-cycle example with a rapid ripple over a slower wave. The moving average reduces the ripple." class="plot" viewBox="-6 -2 612 290">
<path stroke="#b7cecb" d="M0 130H600 M0 5V250H600 M200 5V250 M400 5V250 M600 5V250" fill="none"/>
<path d="{poly(0)}" stroke="#b86025" stroke-width="2" fill="none"/>
<path id="output" d="{poly(6)}" stroke="#00665f" stroke-width="3.4" fill="none" stroke-dasharray="9 3"/>
<g id="cursor" visibility="hidden"><path d="M0 5V250" stroke="#40565f" stroke-dasharray="4 4" stroke-width="1.6"/>
<circle r="6" stroke="#b86025" stroke-width="3.5" fill="white"/><circle r="4.5" stroke="white" stroke-width="1.5" fill="#00665f"/></g>
<g font-size="19" fill="#344852"><text y="280">0</text><text y="280" x="185">100</text><text y="280" x="385">200</text><text y="280" x="564">300</text></g></svg><small>Sample number on the horizontal axis. Amplitude in arbitrary units.</small>
<div id="probe" hidden><label for="sample">Inspect sample <span id="index">25</span></label>
<input id="sample" type="range" min="0" max="300" value="25" step="1">
<p id="values" aria-live="polite"></p></div></div>
<div><div hidden id="slider"><label for="width">Window size <output id="samples" for="width">13 samples</output></label>
<input type="range" id="width" min="1" max="51" step="2" value="13"></div>
<p id="peak" aria-live="polite">The moving average smooths out rapid oscillations.</p><p>Set the window to one sample and the two traces coincide. At 13 samples, a full cycle of the slower ripple averages to zero. Seven samples cancel the faster ripple.</p></div></div>
<details><summary>Signal definition and sample values</summary><p>The synthetic input at integer n is 0.58 sin(2πn/100) + 0.20 sin(2πn/13) + 0.14 cos(2πn/7). The moving average includes equal numbers of samples on either side of n. The same formula supplies values beyond the edges of the graph.</p>
<p id="points">The input reaches a maximum of 0.917 in the displayed interval.</p></details></section>'''
def vignette(position,url,label):
    return f'<a class="vignette plate{position}" href="{url}"><span aria-hidden="true"></span>{label} {icon("arrow")}</a>'
def research():
    return '<div class="shell document">'+lead('Research','Dr. Sreevidya P works on signal processing and multimodal computing. Her doctoral research examined how computers estimate personality traits from several sources of information.')+strip(list(zip(keys,areas))+[('signal','Moving average')])+vignette(0,'/interests/music/','Listen to a signal')+theme(0,'Speech and facial expression','In a 2024 study, Sreevidya, J. Aravinth and Sathishkumar Samiappan described how an attention layer weighs cues from a speaker’s expression, tone of voice and words. The model predicts labels assigned to recordings. Those labels cannot tell us how a speaker actually feels.',['R033','R031'])+theme(1,'Ultrasound and ECG','Smoothing an ultrasound scan can remove the grain known as speckle, but it can also blur the edge of a tissue layer. Sreevidya and her co-authors used wavelet filters that distinguish details by size and direction. They also studied wavelets as a way of compressing ECG recordings.',['R037','R038','R039'])+visual()+theme(2,'Landslide warnings','The warning system uses rainfall and slope angle alongside two properties of the soil. Moisture measures how much water the soil holds. Shear strength describes how well it resists sliding. The team used these measurements in a machine learning model for early warning.',['R034','R036','R047'])+'</div>'
output('research','Research','Multimodal affect computing, biomedical signal processing and intelligent systems, with an interactive demonstration of signal smoothing.',research())

def listblock(anchor,heading,rows):
    content=''.join(f'<div class="entry">{f'<div class="category">{year}</div>' if year else ''}<h3>{title}</h3><p>{desc}</p></div>'for year,title,desc in rows)
    return f'<section class="listing" id="{anchor}"><h2>{heading}</h2><div>{content}</div></section>'
def document(top,body):return '<div class="shell document">'+top+body+'</div>'
mentoring=listblock('student-work','Student projects',[
('2022','Geslator','The students built a two-way communication aid and took third place at Techletics in May 2022.'),
('2022','Vegetable harvesting and pest identification','A robot designed to pick vegetables and identify pests earned the team second prize at the Srishti national exhibition.'),
('2021','Early landslide detection and warning','The landslide warning system won first prize at Bazinga in July 2021.'),
('2021','Automated cylinder monitoring','A student supervised by Beenu Riju and Sreevidya P won first prize at Prof Summit for a paper presentation on the monitoring system.'),
('2021','Greenhouse environment monitoring','Electronics and Instrumentation students took second prize at the Vaiga Agri Hackathon for their work on greenhouse control.')])
ip=listblock('intellectual-property','Intellectual property',[
('Indian patent application','A Novel Apparatus for Detecting Invasion of Bugs in Petrol Based Vehicles','FISAT and Sreevidya P filed application 202341081363 A on 30 November 2023. The Indian Patent Office published it on 26 January 2024.</p><p>The listed inventors are Sreevidya P, Ambily A R, Amritha M, Rishikesh Biju and Abhishek A P.</p><p>'+link('https://search.ipindia.gov.in/IPOJournal/Journal/Patent','Patent Office Journal 04/2024, Part I, p. 8415','textlink','ext')),
('Registered design','Automated Bitter Gourd Harvesting Device','FISAT lists Sreevidya P, Derin T Jose, Beenu Riju and Vinitha V for registered design 444956-001.</p><p>'+link('https://fisat.ac.in/iprlist/','FISAT register, entry 31','textlink','ext'))])
rover='''<section id="rover" class="callout"><div><div class="eyebrow">FISAT research grant, 2024–25</div><h2>ROVER – The Dawn</h2></div><div><p>FISAT approved ₹8,00,000 for a proposed autonomous rover. The design brief calls for a platform for planetary exploration, industrial inspection and disaster response.</p>'''+link('/projects/rover-the-dawn/','Project and funding details')+'</div></section>'
output('projects','Projects','Engineering projects, student mentorship and intellectual property at FISAT.',document(lead('Projects','FISAT lists Sreevidya as principal investigator for its 2024–25 ROVER grant. She has also supervised student teams working on agricultural robots and landslide warnings.')+strip([('rover','ROVER'),('student-work','Student projects'),('intellectual-property','Intellectual property')]),rover+vignette(1,'/interests/vegetables/','In the vegetable garden')+mentoring+link(dept+'?py=73','Student achievements at FISAT','textlink','ext')+ip))
output('projects/rover-the-dawn','ROVER – The Dawn','Scope and funding of the intelligent autonomous rover project at FISAT.',document('<div class="back">'+link('/projects/','Projects','textlink reverse','left')+'</div>'+lead('ROVER – The Dawn','Development of an Intelligent Autonomous Rover Platform for Planetary Exploration, Industrial Inspection and Disaster Response.'),listblock('scope','Project scope',[
('','Autonomous navigation','The proposal calls for a rover that can sense its surroundings and decide where to move when an operator cannot steer it directly.'),
('Principal investigator','Dr. Sreevidya P','Electronics and Instrumentation Engineering, Federal Institute of Science and Technology, Angamaly, Kerala.'),
('Internal funding, 2024–25','₹8,00,000 sanctioned','FISAT sanctioned the grant under its internal research programme.</p><p>'+link(funds,'FISAT grants and funded projects','textlink','ext'))])+'<div class="row">'+link('/lab/#terrain','Drive a simulated rover','btn','ext')+link('/research/#systems','Intelligent systems research')+'</div>'))
courses=listblock('courses','Selected courses',[
('','Signals and computing','Signals &amp; Systems, Digital Signal Processing, Applied Soft Computing and Computer Programming.'),
('','Instrumentation','Sensors &amp; Transducers, Transducer Engineering, Basic Instrumentation Engineering and Telemetry &amp; Remote Sensing.'),
('','Control systems','Control Systems, Control Engineering II, Computer Control of Process, and PLC and Distributed Control System.'),
('','Electronics','Electronic Circuits, Digital Electronics &amp; Logic Design, Microprocessors &amp; Microcontrollers and Linear Integrated Circuits &amp; Applications.')])
module='''<section class="demo" id="detector"><h2>Imaging detector</h2><div class="experiment">
<div class="model" id="model"><img width="1096" height="676" loading="lazy" src="/assets/detector.jpg" alt="Exploded view showing the housing, sensor board, baffle and lens in order from left to right."></div>
<div><p>Light passes through the blue lens to the sensor board. The baffle blocks stray light. Rotate the assembly to see how the parts fit inside the housing.</p>
<button id="load" class="btn" hidden>Rotate the model</button>
<div id="adjust" hidden><label for="angle">Rotate <output id="deg" for="angle">0°</output></label>
<input id="angle" type="range" min="-90" max="90" step="5" value="0">
<label for="spacing">Layer spacing</label><input id="spacing" type="range" min="0" max="100" value="88">
<div class="row"><button id="reset" class="textlink">Reset</button><button id="close" class="textlink">Close model</button></div></div>
<small role="status" id="note">The drawing is schematic. Component sizes are approximate.</small></div></div></section>'''
lab=listblock('laboratory','Laboratory &amp; mentoring',[
('','Process Control Laboratory','Sreevidya is one of the faculty members associated with the Process Control Laboratory at FISAT.</p><p>'+link(dept+'?py=46','Laboratory information','textlink','ext')),
('','NPTEL courses','She has mentored students taking online courses through the National Programme on Technology Enhanced Learning.'),
('','Student projects','Her students have built communication aids and designed robots to harvest vegetables and identify pests.</p><p>'+link('/projects/#student-work','Student projects and awards'))])
output('teaching','Teaching','Selected courses, laboratory work, student mentoring and an interactive detector model.',document(lead('Teaching','At FISAT, Sreevidya teaches electronics and instrumentation. She has run workshops on programmable logic controllers, LabVIEW and Raspberry Pi.')+strip([('courses','Courses'),('detector','Interactive detector'),('laboratory','Laboratory and mentoring')]),vignette(2,'/interests/mentoring/','Mentoring student teams')+courses+module+lab+'<div class="row">'+link('/lab/','Open the signal lab','btn','ext')+link('/research/#signal','Adjust a moving average')+'</div>'))
career=listblock('career','Career',[
('Since July 2026','Associate Professor','Department of Electronics and Instrumentation Engineering, FISAT.'),
('2007–2026','Lecturer and Assistant Professor','She joined as a lecturer in April 2007 and served as Assistant Professor from 2009 to June 2026.'),
('2003–2007','Early teaching appointments','College of Engineering, Kidangoor, Government Polytechnic College, Pala, and Amal Jyothi College of Engineering.'),
('1999–2003','Software consulting','Turbo Plus Technologies and IICM, Kottayam.')])
education=listblock('education','Education',[
('2025','PhD, Amrita Vishwa Vidyapeetham','At the Coimbatore campus, she studied multimodal approaches to personality computing.'),
('2015','ME in Control Systems','PSG College of Technology, Coimbatore, affiliated with Anna University.'),
('1998','BTech in Instrumentation and Control Engineering','NSS College of Engineering, Palakkad, affiliated with the University of Calicut.')])
service=listblock('service','Academic service',[
('','Editorial work and translation','In February 2024, Sreevidya served on the editorial board of <em>Futuristic Trends in Artificial Intelligence</em>. She also worked on the NPTEL Control System text translation project.</p><p>'+link(dept+'?py=74','Department record','textlink','ext')),
('','Professional memberships','Life member of the Indian Society for Technical Education and the Energy Conservation Society, India.')])
output('about','About','Career, academic qualifications and service of Dr. Sreevidya P, Associate Professor at FISAT.',document(lead('Dr. Sreevidya P','Sreevidya joined the Federal Institute of Science and Technology in 2007. She is now an Associate Professor in the Department of Electronics and Instrumentation Engineering at FISAT, Kerala.')+'<div class="row">'+link(fisat,'Faculty profile','textlink','ext')+link(orcid,'ORCID record','textlink','ext')+'</div>',vignette(3,'/interests/dance/','Classical dance and rhythm')+career+education+service)+sampler(heading='Personal interests'))
output('contact','Contact','Contact Dr. Sreevidya P through her official faculty profile at FISAT.',document(lead('Contact','Dr. Sreevidya P’s email address is on her FISAT faculty page.'),f'''<div class="callout"><div><h2>Dr. Sreevidya P</h2><p>Associate Professor<br>Electronics &amp; Instrumentation Engineering</p></div><div><p>Federal Institute of Science and Technology<br>Angamaly, Kerala, India</p>{link(fisat,'Faculty page at FISAT','btn','ext')}</div></div><div class="row">{link(orcid,'ORCID 0000-0002-8479-181X','textlink','ext')}{link(dept,'Department website','textlink','ext')}</div>'''))
output('404','Page not found','Return to the portfolio.',document(lead('Page not found'),link('/','Go to homepage','btn')))
(OUT/'.nojekyll').write_text('')

output('credits','Credits','How the interactive illustrations were made.',document(lead('Figures and sources','The diagrams illustrate the research topics. The recordings and scans on this site are simulations.'),listblock('credits','Visual credits',[
('','ECG recorder','The circuit board in this teaching model draws on figure 1 of the <a href="https://www.ti.com/lit/ug/slau384a/slau384a.pdf">Texas Instruments ADS1x9xECG-FE guide</a>. The case and display were designed for this site. A mathematical model produces the ECG trace at 72 beats per minute.'),
('','Illustrated index','The 19 line drawings and summaries accompany the selected papers. Each citation gives the original title, authors and source.'),
('','Signal plotter','Two oscillations trace a Lissajous curve. Shifting the phase between successive traces gives the drawing depth. Adjust the frequency ratio or draw on the plot, then save the result as an SVG file.'),
('','Research film','The heart is a geometric drawing. The ECG and voice traces are synthetic. A moving light simulates a scan of the cortical template. The rover is an imagined vehicle. The film uses no patient records or experimental results.'),
('','Personal interests','The illustrated people and gardens are imagined scenes. The dance and music examples teach rhythm and pitch. They do not identify a particular dance tradition or instrument as Sreevidya’s own.'),
('','Generic face','The face uses points sampled from the Google MediaPipe <a href="https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/modules/face_geometry/data/canonical_face_model.obj">canonical face model</a>, with added iris detail, shading and particle motion. This generic model depicts no faculty member. <a href="/assets/mediapipe-LICENSE.txt">Apache 2.0 licence</a>.'),
('','Cortical surface','The <a href="https://github.com/nilearn/nilearn/tree/main/nilearn/datasets/data/fsaverage5">fsaverage5 surface template</a> distributed by Nilearn, derived from FreeSurfer, was resampled into particles. It contains no participant data from these studies. <a href="/assets/nilearn-LICENSE.txt">Nilearn licence</a>.'),
('','Rover concept','The six-wheel vehicle illustrates terrain sensing. The funded ROVER project has a separate brief. Its physical design may differ from the illustration.'),
('','Sound and imaging','The signals, sounds and interactive models are illustrative. The 3D detector uses <a href="/assets/vendor/three-LICENSE">Three.js</a>. Ek Type designed <a href="/assets/anek-license.txt">Anek Latin</a>, used for body text. The headings use <a href="/assets/newsreader-license.txt">Newsreader</a> and the greeting uses <a href="/assets/hurricane-license.txt">Hurricane</a>.')])+link(fisat,'Faculty profile at FISAT','textlink','ext')))
def dial(key,name,a,b,v,step=1):
    return f'<div class="dial"><label for="{key}">{name}</label><div class="calibration"><span class="rotor" aria-hidden="true"></span><input type="range" min="{a}" max="{b}" step="{step}" value="{v}" id="{key}" aria-describedby="knobHelp"></div><output id="{key}Val" for="{key}">{v}</output></div>'
synth=f'''<section class="bench" id="sound"><h2>Waveform synthesizer</h2><p>Draw one cycle, press Play tone and turn the Harmonics dial.</p>
<div class="rig" hidden><div class="scope">
<div class="readings"><span>One cycle</span><span id="rms"></span></div>
<div class="osc"><canvas id="wave" width="1000" height="400" tabindex="0" aria-label="Wave editor. Use left or right to select a sample, up or down to change it."></canvas><i id="sweep" hidden></i></div>
<div class="readings"><span>Harmonic amplitudes</span><button id="split" aria-pressed="false">Show partials</button></div><div id="spectrum" aria-hidden="true"></div>
</div><div class="console"><div class="presets" role="group" aria-label="Wave shape">{''.join(f'<button data-preset="{i}"><svg aria-hidden="true" viewBox="0 0 36 18"><path d="{path}"/></svg>{name}</button>' for i,(name,path) in enumerate([('Sine','M1 9C5 0 12 0 18 9S31 18 35 9'),('Saw','M2 3L18 15V3L34 15'),('Square','M2 15V3H18V15H34V3'),('Complex','M1 9L6 4L9 8L12 2L16 9L19 7L23 15L28 11L32 16L35 9')]))}</div><div class="rotors">
{dial('pitch','Fundamental',65,440,165)}{dial('partials','Harmonics',1,32,8)}</div>
<div class="row"><button id="listen" class="btn">Play tone {icon('play')}</button><button class="textlink" id="wav">Save WAV {icon('download')}</button></div>
<small id="waveStatus" role="status">Drag the dials up or down. Use arrow keys for fine adjustments.</small></div></div>
<details><summary>How the waveform is rebuilt</summary><p>The editor samples one cycle at 256 points. It measures the strength and phase of each harmonic using sine and cosine functions. The bars show relative strength. The output adds the selected harmonics and omits the constant offset. Choose Square and increase the harmonic count to see how odd harmonics sharpen the edges.</p></details></section>'''
trail=f'''<section class="bench" id="terrain"><h2>Rover rangefinder</h2><p>Hold Drive to cross the ridge. Aim the beam at the ground and watch the range reading.</p>
<div class="rig vertical" hidden><div class="viewport"><canvas width="1600" height="600" id="route" tabindex="0" aria-label="Terrain illustration. Use left and right arrows to move."></canvas>
<div class="readings"><span id="distance"></span><span id="incline"></span><span id="range"></span></div></div>
<div class="console drive"><div class="row"><button id="reverse" class="btn secondary" aria-label="Reverse">{icon('left')}</button><button id="go" class="btn">Drive {icon('right')}</button><button id="origin" class="textlink">{icon('reset')}Reset</button></div>
<div class="rotors">{dial('rough','Terrain relief',0,100,55)}{dial('look','Sensor angle',20,75,38)}</div></div></div>
<details><summary>How the model works</summary><p>The front and rear wheels set the tilt. All three visible wheels contribute to the height of the body. The sensor measures the distance to the first point where the beam meets the ground. Distances use arbitrary units. This teaching model is independent of the funded rover project.</p></details>
{link('/projects/rover-the-dawn/','Read the project brief')}</section>'''
fusion=f'''<section class="bench" id="combine"><h2>Pulse alignment</h2><p>Line up the two peaks, then adjust the weight of sensor B until the error falls below 0.10.</p>
<div class="rig" hidden><div class="scope"><div class="readings"><span><i class="aLine"></i>Sensor A &nbsp; <i class="bLine"></i>Sensor B</span><span>Time →</span></div>
<canvas id="inputs" width="1000" height="200" aria-label="Two noisy pulse readings"></canvas>
<div class="readings"><span>Mix / dashed reference</span><span id="err"></span></div>
<canvas id="fused" width="1000" height="240" aria-label="Mixed signal over the clean pulse"></canvas></div>
<div class="console"><div class="rotors">{dial('shift','Time correction',-40,40,0)}{dial('mix','Sensor B weight',0,100,80)}</div>
<p id="hint" role="status"></p><div class="row"><button class="btn" id="solve">Auto-align{icon('arrow')}</button><button class="textlink" id="unmix">{icon('reset')}Reset</button></div></div></div>
<details><summary>How is the error measured?</summary><p>The dashed curve is the clean pulse used to generate both readings. At each sample, subtract it from the mix. Square the differences, average them and take the square root. This measure gives larger errors more weight. The exercise uses synthetic data and a simple weighted average. The published studies use more complex fusion methods.</p></details>
{link('/research/#multimodal','Multimodal computing research')}</section>'''
cooling=f'''<section class="bench" id="cooling"><h2>Magnetic cooling</h2><p>The four stages show how a changing magnetic field can cool a material.</p>
<div class="rig" hidden><div class="scope">
<div class="readings"><span>Magnetic moments</span><span id="strength"></span></div>
<canvas id="spins" width="980" height="410" aria-label="Arrow directions show changes in magnetic alignment"></canvas>
<div class="readings"><span id="warmth"></span><span id="energy"></span></div>
</div><div class="console">
<div class="presets" aria-label="Cycle stage"><button data-state="0">1</button><button data-state="1">2</button><button data-state="2">3</button><button data-state="3">4</button></div>
<div aria-live="polite"><h3 id="stepTitle"></h3><p id="stepText"></p></div>
<button class="btn" id="cycle">Next stage {icon('arrow')}</button></div></div>
<details><summary>Why does the temperature change?</summary><p>In this idealised cycle, applying a magnetic field makes the magnetic moments more ordered. During this reversible, thermally isolated step, the material warms while its total entropy stays constant. The material then releases heat to its surroundings. Isolating it again and removing the field lowers its temperature. It can now absorb heat from the space being cooled. The diagram shows the conventional magnetocaloric effect without assigning temperatures or efficiencies.</p></details>
{link(citeurl(paper['R044']),'Magnetic cooling paper')}</section>'''
switches=''.join(f'<a href="#{target}" id="switch-{target}">{title}</a>'for i,(target,title) in enumerate([('sound','Sound'),('terrain','Rover'),('combine','Fusion'),('cooling','Cooling')]))
worktop=f'''<div class="labTitle"><h1>Signal lab</h1><div class="labTabs" aria-label="Experiment">{switches}</div></div>
<span class="sr" id="knobHelp">Drag up or right to increase. Use arrow keys for fine adjustment.</span>
<noscript>Enable JavaScript to operate the instruments. The notes below explain each one.</noscript>'''
output('lab','Signal lab','Draw and hear a waveform, drive a rover, align sensor readings or step through a magnetic cooling cycle.',document(worktop,synth+trail+fusion+cooling))

for index,(key,title,description,*_) in enumerate(topics):
    output('interests/'+key,title,description,entry(index,icon,paper))

(OUT/'sitemap.xml').write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{esc(url)}</loc></url>\n' for url in permalinks) + '</urlset>\n'
)
