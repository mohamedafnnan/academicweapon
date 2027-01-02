"""Personal interests and companion studies for the portfolio."""
from html import escape

topics = [
    ('reading', 'Technical reading',
     'I enjoy reading about signal compression. In our ECG study, for instance, we stored a run of zeroes as a single count.',
     'All publications', '/publications/', 'Reading notes'),
    ('mentoring', 'Student mentoring',
     'At FISAT, I’ve mentored students building a vegetable harvester, a landslide warning system and Geslator, a two-way communication aid.',
     'Student projects and awards', '/projects/#student-work', 'Design review'),
    ('vegetables', 'Vegetable gardening',
     'I grow vegetables. At FISAT, three colleagues and I designed a bitter gourd harvester. One tricky part is holding the fruit still while cutting the stalk.',
     'Our registered design', '/projects/#intellectual-property', 'Bitter gourd on the vine'),
    ('succulents', 'Succulent farming',
     'I tend a succulent farm. From above, you can see spirals running in both directions around a rosette. Set the angle between leaves to 120° and the model grows in three straight rows.',
     'Paper on leaf recognition', '/publications/leaf-recognition/', 'Leaf arrangement'),
    ('music', 'Music',
     'On these strings, Sa sounds at 240 Hz and Pa at about 360 Hz. In the time it takes the first string to vibrate twice, the fifth vibrates almost three times.',
     'Draw and hear a waveform', '/lab/#sound', 'Seven strings'),
    ('dance', 'Classical dance',
     'I practise classical dance. To keep time in this form of Ādi tāla, clap once and count three fingers, starting with the little finger. Then clap, wave, clap, wave.',
     'Play the seven notes', '/interests/music/', 'Ādi tāla in eight beats')
]

def spot(i):
    return f'<span aria-hidden="true" class="keepsake thing{i}" style="--col:{i%3};--row:{i//3};--order:{i}"></span>'
def sampler(active='',heading='Interests', passage=''):
    links=''
    for i,(slug,name,*_) in enumerate(topics):
        current=' aria-current="page"' if active==slug else ''
        links+=f'<a class="interest" href="/interests/{slug}/"{current}>{spot(i)}<span>{name}</span></a>'
    return f'''<section class="shell sampler" id="interests" aria-labelledby="cabinet"><div class="ornament"><h2 id="cabinet">{heading}</h2>{tendril() if passage else "<i></i>"}{passage}</div><div class="interests">{links}</div></section>'''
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
                   for url in [f'/interests/{name}/'])

    boat='''<a class="goByBoat" href="#verandah"><svg aria-hidden="true" viewBox="0 0 118 51">
<g class="boatBody" stroke="#703917" stroke-width="1.3" stroke-linejoin="round">
<path fill="#d7a24d" d="M19 29Q20 10 37 8H78Q93 9 96 29Z"/>
<path fill="#553921" d="M25 28V20H91V29Z"/>
<path d="M28 18L35 9M35 18L41 8M42 18L47 8M49 18L52 8M55 18L58 8M63 18L64 8M71 18V8M78 18L77 8M86 18L83 9" stroke-width="1" fill="none"/>
<path stroke="#f5d889" stroke-width="2" d="M33 21V28M42 21V28M51 21V28M60 21V28M69 21V28M78 21V28M87 21V28"/>
<path fill="#193e31" d="M3 23Q22 32 97 27L114 20Q110 32 93 36H24Q12 36 3 23Z"/><path stroke="#ffd685" d="M11 29Q30 37 94 31" fill="none"/></g>
<path class="wake" d="M5 39Q16 35 41 39T77 39T115 38M21 43Q32 40 60 44T96 43M33 48H80" stroke="#577b68" fill="none" stroke-width="1.25"/></svg><span>Follow the boat</span></a>'''
    return f'''<div class="cover">
<div class="bookFront shell">
<div class="byline">
<p class="salute">Namaskaram!</p>
<h1>Dr. Sreevidya P</h1>
<p class="appointment"><strong>Associate Professor</strong><br>Electronics &amp; Instrumentation Engineering<br>Federal Institute of Science and Technology, Kerala</p>
<p class="introduction">I study how computers interpret <a href="/publications/intermediate-layer-attention/" data-reader="16">speech and facial expressions</a>. My colleagues and I also compared two ways to <a href="/publications/ecg-compression/" data-reader="0">compress an ECG</a> without losing the shape of a heartbeat.</p>
<div class="frontActions"><a href="#more" class="mainAction">Selected papers {icon("down")}</a><a href="/research/" class="paperAction">Research {icon('arrow')}</a></div>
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
{sampler(passage=boat)}
</div>'''

def readings(papers):
    markup=''
    for key,subject,question in [
        ('R035','Leaf','Which features help match a leaf to photographs of the same species?'),
        ('R039','Heart','How much can we compress an ECG before its sharp peaks begin to blur?'),
        ('R033','Voice','When a speaker’s words and tone disagree, how much weight should a model give each?')]:
        paper=papers[key]
        markup+=f'''<article class="excerpt" id="{subject.lower()}"><div class="studyDrawing" data-study="{key}"></div><h3>{question}</h3><a href="/publications/{paper["slug"]}/">{escape(paper["title"])} ({paper["year"]})</a></article>'''
    return '<div class="pageTabs" hidden></div>'+markup
def mentoring():
    examples=[
        ('Harvesting robot', 'How hard can the gripper squeeze before it bruises the fruit?', 'Fit a pressure sensor to each finger. Record the pressure for each fruit, then check it for bruises the next day.'),
        ('Landslide warning', 'Should the same rainfall trigger an alarm on both a wet slope and a dry one?', 'Run the same rainfall record through the model twice, changing only the initial soil moisture. Compare the times at which the alarm sounds.'),
        ('Geslator', 'How could a signer correct a gesture the device misreads?', 'Display the word before the device speaks it. Let the signer confirm it or sign again. How much time does that add to a conversation?')]
    return '<p class="problems">Questions based on the students’ designs.</p>'+''.join(f'<details class="question" name="example" id="{slug}"><summary>{label}</summary><h3>{problem}</h3><p>{idea}</p></details>' for slug,(label,problem,idea) in zip(("harvesting","landslide","communication"),examples))
def entry(i,icon,papers):
    key,title,bio,cta,url,study=topics[i]
    content=readings(papers) if key=='reading' else mentoring() if key=='mentoring' else f'<div data-instrument="{key}"><p class="noscript">This illustration needs JavaScript.</p></div>'
    return f'''<div class="shell spread" data-kind="{key}">
<section class="foreword"><a href="/#interests" class="allLoves">{icon('left')} All interests</a>
{spot(i)}<h1>{title}</h1><p>{escape(bio)}</p><a class="offshoot" href="{url}">{cta} {icon('arrow')}</a></section>
<section aria-labelledby="plateTitle" class="plateStudy"><h2 id="plateTitle">{study}</h2>{content}</section>
</div>{sampler(key,'Interests')}'''

def tendril():
    pairs = [(90,32,-17),(129,28,155),(167,22,5),(218,22,-163),(282,30,-24),
             (327,35,170),(389,33,5),(430,30,155)]
    leaves=''.join(f'<g transform="translate({x} {y}) rotate({a})"><use href="#blade" data-at="{x/1400:.3f}"/></g>' for x,y,a in pairs)
    return f'''<svg class="tendril" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1300 64" aria-hidden="true">
    <defs>
    <linearGradient id="sap"><stop stop-color="#f2ead8"/><stop offset=".15" stop-color="#51734f"/><stop offset=".48" stop-color="#b04926"/><stop offset=".89" stop-color="#b04926"/><stop offset="1" stop-color="#f2ead8"/></linearGradient>
    <g id="blade"><path d="M0 0 Q8-18 36-12 Q26 3 0 0" fill="#598059"/><path d="M2-1 28-10" stroke="#e6d9ab" stroke-width=".7"/></g></defs>
    <path d="M2 32H1298" stroke="#d9ccaf" stroke-width=".7"/>
    <path pathLength="1" class="stem" d="M2 32H86C132 32 157 17 211 22S345 45 425 30Q466 25 482 32H553Q567 32 576 23T599 25Q606 32 621 32H639L648 42L657 3L667 59L677 32H699Q710 32 722 20T752 25Q759 32 770 32H894Q907 32 916 23T939 25Q946 32 961 32H979L988 42L997 3L1007 59L1017 32H1039Q1050 32 1062 20T1092 25Q1099 32 1110 32H1298" fill="none" stroke="url(#sap)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    {leaves}<g class="bud"><circle r="4.8" fill="#b03a1a"/><circle r="9" stroke="#c76c35" opacity=".6" fill="none"/></g></svg>'''
