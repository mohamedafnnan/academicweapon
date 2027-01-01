"""Personal interests and companion studies for the portfolio."""
from html import escape

topics = [
    ('reading','Technical reading','I enjoy reading about the ways engineers capture and interpret signals. Here are three papers my co-authors and I wrote about images, heartbeats and speech.','Browse publications','/publications/','Three papers to explore'),
    ('mentoring','Student mentoring','I mentor engineering students at FISAT. Over the years, their projects have included a communication aid, a landslide warning system and a robot designed to harvest vegetables.','Student projects and awards','/projects/#student-work','Questions for a design review'),
    ('vegetables','Vegetable gardening','I grow vegetables. One problem in the garden has also come up in my work at FISAT. How can a machine pick a bitter gourd without damaging the vine?','Bitter gourd harvesting device','/projects/#intellectual-property','From tendril to fruit'),
    ('succulents','Succulent farming','I tend a succulent farm. Look straight down at a rosette and you can follow the spirals of its leaves. In this model, each new leaf turns by the same angle. A tiny change can leave whole rows of gaps.','Read the leaf recognition paper','/publications/leaf-recognition/','A rosette, leaf by leaf'),
    ('music','Music','I love music. A plucked string gives us a way to hear what frequency means. Try a few notes here, then open the signal lab to draw a wave of your own and listen to it.','Draw a sound in the lab','/lab/#sound','Seven notes'),
    ('dance','Classical dance','Classical dance is a passion of mine. Try keeping time with this example from Carnatic music. In this form of Ādi tāla, the first four beats are followed by two pairs. Listen for the return to the first beat.','Play the seven notes','/interests/music/','An eight-beat cycle')
]
def sprig():
    return '''<svg viewBox="0 0 72 24" fill="currentColor" aria-hidden="true"><path d="M1 13Q22 14 68 8Q37 15 1 13M63 9Q65 4 72 5Q69 11 63 9M52 10Q53 4 62 2Q60 9 52 10M43 11Q39 7 33 4Q43 2 46 11M32 12Q29 9 23 7Q30 5 34 12M35 13Q40 19 48 19Q44 11 35 13M48 12Q58 13 61 17Q53 19 48 12M21 13Q25 17 30 17Q28 13 21 13"/></svg>'''
def spot(i):
    return f'<span aria-hidden="true" class="keepsake thing{i}" style="--col:{i%3};--row:{i//3};--order:{i}"></span>'
def sampler(active='',heading='A few things I love'):
    links=''
    for i,(slug,name,*_) in enumerate(topics):
        current=' aria-current="page"' if active==slug else ''
        links+=f'<a class="interest" href="/interests/{slug}/"{current}>{spot(i)}<span>{name}</span></a>'
    return f'''<section class="shell sampler" id="interests" aria-labelledby="cabinet"><div class="ornament"><i></i>{sprig()}<h2 id="cabinet">{heading}</h2>{sprig()}<i></i></div><div class="interests">{links}</div></section>'''
def cover(icon):
    holes=[
        ('reading', 'Open the reading desk', 22, 83),
        ('mentoring', 'Visit the student workbench', 85, 65),
        ('vegetables', 'Explore the trellis', 86, 41),
        ('succulents', 'Study the rosette', 21, 67),
        ('music', 'Pluck a string', 19, 49)
    ]
    targets=''.join(f'<a href="{url}" class="inkPoint" data-place="{i}" style="--x:{x}%;--y:{y}%" aria-label="{label}"></a>'
                   for i,(name,label,x,y) in enumerate(holes)
                   for url in ['#workbench' if i==1 else '#trellis' if i==2 else f'/interests/{name}/'])

    return f'''<div class="cover">
<div class="bookFront shell">
<div class="byline">
<p class="salute">Namaskaram!<svg viewBox="0 0 35 34" aria-hidden="true"><path d="M5 14Q8 3 11 0Q14 -1 13 4L7 15ZM11 19Q24 4 27 10Q26 13 13 21ZM14 25Q34 19 32 26Q29 28 14 27Z"/></svg></p>
<h1>Dr. Sreevidya P<svg class="signatureLine" viewBox="0 0 680 25" aria-hidden="true"><path pathLength="1" d="M1 16C99 2 307 7 448 14S614 18 671 5"/><path pathLength="1" d="M324 12C405 11 536 29 677 9"/></svg></h1>
<p class="appointment"><strong>Associate Professor</strong><br>Electronics &amp; Instrumentation Engineering<br>Federal Institute of Science and Technology, Kerala</p>
<p class="introduction">I study how computers interpret a speaker’s voice and facial expressions. I also mentor students, tend a succulent farm and practise classical dance.</p>
<div class="frontActions"><a href="/research/" class="mainAction">Explore research {icon('arrow')}</a><a href="/publications/" class="paperAction">{icon('book')} Publications</a><a class="goByBoat" href="#verandah"><svg aria-hidden="true" viewBox="0 0 118 51">
<g class="boatBody" stroke="#703917" stroke-width="1.3" stroke-linejoin="round">
<path fill="#d7a24d" d="M19 29Q20 10 37 8H78Q93 9 96 29Z"/>
<path fill="#553921" d="M25 28V20H91V29Z"/>
<path d="M28 18L35 9M35 18L41 8M42 18L47 8M49 18L52 8M55 18L58 8M63 18L64 8M71 18V8M78 18L77 8M86 18L83 9" stroke-width="1" fill="none"/>
<path stroke="#f5d889" stroke-width="2" d="M33 21V28M42 21V28M51 21V28M60 21V28M69 21V28M78 21V28M87 21V28"/>
<path fill="#193e31" d="M3 23Q22 32 97 27L114 20Q110 32 93 36H24Q12 36 3 23Z"/><path stroke="#ffd685" d="M11 29Q30 37 94 31" fill="none"/></g>
<path class="wake" d="M5 39Q16 35 41 39T77 39T115 38M21 43Q32 40 60 44T96 43M33 48H80" stroke="#577b68" fill="none" stroke-width="1.25"/></svg><span>Follow the boat</span></a></div>
</div>
<div class="frontArt"><img src="/assets/rhythm.webp" fetchpriority="high" alt="An illustration of a classical dancer against the Kerala backwaters, with engineering books and a garden of succulents." width="1536" height="1024">
<svg viewBox="0 0 1536 1024" aria-hidden="true" class="flourish">
<path id="raga" d="M251 665C160 607 249 548 321 521C458 468 142 451 368 378" fill="none"/>
<path class="filament" d="M1125 798V750L1161 718H1205L1253 669H1295L1326 639V598" fill="none"/>
<g class="motes"></g></svg>
<a href="/interests/dance/" class="artLink" data-place="5" aria-label="Explore classical dance"></a>
{targets}<a class="inkPoint crossWater" data-place="6" href="#verandah" style="--x:31%;--y:58%" aria-label="Follow the houseboat to the verandah"></a>
</div>
</div>
{sampler()}
{tendril()}
</div>'''

def readings(papers):
    markup=''
    for i,(key,subject,question) in enumerate([
        ('R035','Leaf','How do you search for similar leaves using a photograph?'),
        ('R039','Heart','Can an ECG recording take up less space without losing the shape of the pulse?'),
        ('R033','Voice','How can a model decide when to give more weight to words, tone or facial expression?')]):
        paper=papers[key]
        markup+=f'''<article class="excerpt" id="{subject.lower()}"><div class="studyDrawing" data-study="{key}"></div><h3>{question}</h3><a href="/publications/{paper["slug"]}/">{escape(paper["title"])} ({paper["year"]})</a></article>'''
    return '<div class="pageTabs" hidden></div>'+markup
def mentoring():
    examples=[
        ('A harvesting robot','How will the gripper know when to stop squeezing?','Try a pressure sensor on each finger. Pick fruit at different stages of ripeness and check for bruising a day later.'),
        ('A landslide warning','Should a single burst of rain set off an alarm?','Compare a wet slope with a dry one after the same amount of rain. Add a soil moisture reading and see whether it changes the warning.'),
        ('A communication aid','How would someone correct a misread gesture?','Try showing the recognised word before speaking it aloud. Give the person a way to confirm it or sign again.')]
    return '<p class="problems">Try a design question inspired by a student project.</p>'+''.join(f'<details class="question" name="example" id="{slug}"><summary>{label}</summary><h3>{problem}</h3><p>{idea}</p></details>' for slug,(label,problem,idea) in zip(("harvesting","landslide","communication"),examples))
def entry(i,icon,papers):
    key,title,bio,cta,url,study=topics[i]
    content=readings(papers) if key=='reading' else mentoring() if key=='mentoring' else f'<div data-instrument="{key}"><p class="noscript">Turn on JavaScript to try the interactive illustration.</p></div>'
    return f'''<div class="shell spread" data-kind="{key}">
<section class="foreword"><a href="/#interests" class="allLoves">{icon('left')} All interests</a>
{spot(i)}<h1>{title}</h1><p>{escape(bio)}</p><a class="offshoot" href="{url}">{cta} {icon('arrow')}</a></section>
<section aria-labelledby="plateTitle" class="plateStudy"><h2 id="plateTitle">{study}</h2>{content}</section>
</div>{sampler(key,'Interests')}'''

def tendril():
    pairs = [(90,32,-17),(129,28,155),(167,22,5),(218,22,-163),(282,30,-24),
             (327,35,170),(389,33,5),(430,30,155)]
    leaves=''.join(f'<g transform="translate({x} {y}) rotate({a})"><use href="#blade" data-at="{x/1400:.3f}"/></g>' for x,y,a in pairs)
    return f'''<svg class="tendril" viewBox="0 0 1300 64" aria-hidden="true">
    <defs>
    <linearGradient id="sap"><stop stop-color="#f2ead8"/><stop offset=".15" stop-color="#51734f"/><stop offset=".48" stop-color="#b04926"/><stop offset=".89" stop-color="#b04926"/><stop offset="1" stop-color="#f2ead8"/></linearGradient>
    <g id="blade"><path d="M0 0 Q8-18 36-12 Q26 3 0 0" fill="#598059"/><path d="M2-1 28-10" stroke="#e6d9ab" stroke-width=".7"/></g></defs>
    <path d="M2 32H1298" stroke="#d9ccaf" stroke-width=".7"/>
    <path pathLength="1" class="stem" d="M2 32H86C132 32 157 17 211 22S345 45 425 30Q466 25 482 32H553Q567 32 576 23T599 25Q606 32 621 32H639L648 42L657 3L667 59L677 32H699Q710 32 722 20T752 25Q759 32 770 32H894Q907 32 916 23T939 25Q946 32 961 32H979L988 42L997 3L1007 59L1017 32H1039Q1050 32 1062 20T1092 25Q1099 32 1110 32H1298" fill="none" stroke="url(#sap)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    {leaves}<g class="bud"><circle r="4.8" fill="#b03a1a"/><circle r="9" stroke="#c76c35" opacity=".6" fill="none"/></g></svg>'''
