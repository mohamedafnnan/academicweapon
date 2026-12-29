"""Static reading order doubles as the track for a reversible scroll story."""
from html import escape
def reel(works,icon):
    stops=[
    ('pulse','ECG','ECG compression','In 2015, Beenu Riju, Sreevidya P and K. Smitha compared two ways to compress an ECG using wavelets.',0,'Adjust a filter','/research/#signal','Simulated ECG at 72 beats per minute'),
    ('cortex','MRI','Tumour margins','Where a tumour meets healthy tissue, the boundary can be hard to see. The team used a support vector machine to trace it on brain MRI scans.',4,'Rotate the brain','/particles/?mode=1','Reference brain model with a simulated scan'),
    ('voices','Face and voice','Face and voice','A speaker’s tone can change the meaning of a sentence. In their 2024 paper, Sreevidya and her colleagues describe how a model weighs speech, text and facial cues.',16,'Mix two signals','/lab/#combine','Generic face model with synthetic waveforms'),
    ('terrain','Rover','Wheels and legs','Alen Gigi Joseph and Sreevidya P replaced the middle pair of legs in a six-legged design with wheels. Their robot can walk or roll.',18,'Drive the rover','/lab/#terrain','The six-wheel rover shown here is a separate teaching model.'),
    ('papers','Papers','Illustrated papers',works[-1]['intro'],None,'All publications','/publications/','19 papers published between 2015 and 2025')]
    links='';chapters='';marks=''
    for i,(slug,name,title,desc,idx,act,href,tag) in enumerate(stops):
        rec=works[idx] if idx!=None else works[0]
        links+=f'<a href="#{slug}" data-jump="{i}"><span>0{i+1}</span> <b>{name}</b></a>'
        main=f'<a class="readSignal" href="/publications/{rec["slug"]}/" data-reader="{idx}">Paper summary</a>' if idx!=None else f'<a class="readSignal" href="/publications/{works[18]["slug"]}/" data-reader="18" id="readSelected">Authors and citation</a>'
        chapters+=f'''<article id="{slug}" class="movement" data-part="{i}" tabindex="-1">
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
<div class="rail shell" hidden><div class="trackLine"><div></div></div><nav class="waypoints" aria-label="Signal chapters">{links}</nav>
<div class="stepper"><button type="button" aria-label="Previous chapter" id="rise">{icon('down')}</button><button type="button" aria-label="Next chapter" id="sink">{icon('down')}</button></div></div>
</div></section>'''
