"""Static reading order doubles as the track for a reversible scroll story."""
from html import escape
# Progressively finer engravings in the margin. The year sits beside
# the signal, cross-section, voice or terrain studied in the selected paper.
def impression(index,year):
    lines=[
        'M0 20H21Q25 20 27 17T33 20H40L44 26L50 2L55 35L61 19H75Q84 6 91 19L114 19',
        'M0 20H30C32 2 71 0 80 13C92 34 44 38 36 26S55 5 71 15S56 30 47 24Q41 18 58 20H114',
        'M0 20H19Q23 27 26 19T30 18L34 30L38 9L42 26L45 13L49 19L52 4L56 36L60 9L64 25L68 14L71 20Q76 31 82 19T91 19H114',
        'M0 24Q19 22 31 16T53 15L67 24L76 23L90 18Q99 10 114 14M49 11A8 8 0 1 1 33 11A8 8 0 1 1 49 11M87 15A8 8 0 1 1 71 15A8 8 0 1 1 87 15M42 10L62 4L79 15',
        'M0 21C28 18 45 20 58 28C53 17 43 13 39 9C59 11 58 16 60 25Q67 14 84 12L64 25Q89 18 114 20']
    return f'<div class="impression">{year}<svg viewBox="0 0 118 40" aria-hidden="true"><path pathLength="1" d="{lines[index]}"/><circle cx="115" cy="{[19,20,19,14,20][index]}" r="2.4"/></svg></div>'

def reel(works,icon):
    stops=[
    ('pulse','ECG','ECG compression','Beenu Riju, K. Smitha and I compared two ways to compress an ECG. One test is to lay the reconstructed trace over the original and check the peaks.',0,'Adjust a filter','/research/#signal','Simulated ECG at 72 beats per minute'),
    ('cortex','MRI','Tumour margins','A faint boundary can be hard to trace on a brain MRI. We used a support vector machine to distinguish tumour tissue from its surroundings.',4,'Rotate the model','/particles/?mode=1','Reference brain model with a simulated scan'),
    ('voices','Face and voice','Face and voice','A speaker can smile even as their voice falters. We studied how a model weighs the expression on a face against the tone and words it hears.',16,'Mix two signals','/lab/#combine','Generic face model with synthetic waveforms'),
    ('terrain','Rover','Wheels and legs','What happens when a wheeled robot meets a step? Alen Gigi Joseph and I worked on a design that can switch between walking and rolling.',18,'Drive the rover','/lab/#terrain','The animation shows a separate six-wheel teaching model.'),
    ('papers','Papers','Illustrated papers',works[-1]['intro'],None,'All publications','/publications/','19 illustrated papers')]
    links='';chapters='';marks=''
    for i,(slug,name,title,desc,idx,act,href,tag) in enumerate(stops):
        rec=works[idx] if idx!=None else works[0]
        links+=f'<a href="#{slug}" data-jump="{i}"><span>0{i+1}</span> <b>{name}</b></a>'
        main=f'<a class="readSignal" href="/publications/{rec["slug"]}/" data-reader="{idx}">Paper summary</a>' if idx!=None else f'<a class="readSignal" href="/publications/{works[18]["slug"]}/" data-reader="18" id="readSelected">Authors and citation</a>'
        chapters+=f'''<article id="{slug}" class="movement" data-part="{i}" tabindex="-1">
{impression(i,rec['year'] if idx!=None else str(works[0]['year'])+'–'+str(works[-1]['year']))}
<h2>{title}</h2>
<p>{escape(desc)}</p>
<div class="movementActions">{main}<a class="doSignal" href="{href}">{act}</a></div>
<small>{tag}</small></article>'''
    marks=''.join(f'<button data-record-tab="{i}" aria-label="{p["year"]} · {escape(p["chapter"])}" title="{escape(p["chapter"])}"></button>' for i,p in reversed(list(enumerate(works))))
    return f'''<section id="reel" aria-label="Research by Dr. Sreevidya P">
<div id="observatory">
<div id="storyName" class="sr" role="heading" aria-level="1" hidden>Research by Dr. Sreevidya P</div>
<canvas id="lightfield" aria-hidden="true" hidden></canvas>
<div id="papersStage" hidden>
<div id="proofSet"><a id="leaf" data-reader="18" href="/publications/{works[18]['slug']}/"><span id="figNumber"></span><div id="drawing"></div><strong></strong>{icon('ext')}</a>
<div id="flip"><button id="older" aria-label="Previous figure">{icon('left')}</button><div>{marks}<input id="paperDial" type="range" min="1" max="19" value="1" aria-label="Figure"></div><button id="newer" aria-label="Next figure">{icon('right')}</button></div></div>
</div>
<div id="rulers" aria-hidden="true"></div>
<div class="shell bridge" hidden>
<a href="#main" id="ascend">{icon("down")} Top</a>
<button class="cinema" id="replay" aria-pressed="false">{icon("play")}<span>Play film</span><b>24 s</b></button><div class="switches"><button id="score" aria-label="Sound off" aria-pressed="false" hidden>{icon("soundwave")}<span>Sound off</span></button><button id="hold" aria-label="Pause animation">{icon("pause")}</button>
<a href="#more" id="passage">Paper index {icon("down")}</a></div></div>
<div class="storyText shell">{chapters}</div>
<div class="rail shell" hidden><div class="trackLine"><div></div></div><nav class="waypoints" aria-label="Research chapters">{links}</nav>
<div class="stepper"><button type="button" aria-label="Previous chapter" id="rise">{icon('down')}</button><button type="button" aria-label="Next chapter" id="sink">{icon('down')}</button></div></div>
</div></section>'''
