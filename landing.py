from driftpage import reel
from interests import cover
from fieldbook import fieldbook
from project import project_url
"""Build route metadata and an accessible, link-first landing page."""
from pathlib import Path
from html import escape
import json
experiments={
 'cooling':['Try magnetic cooling','/lab/#cooling'],
 'terrain':['Drive a concept rover','/lab/#terrain'],
 'sound':['Draw a sound','/lab/#sound'],
 'combine':['Mix two signals','/lab/#combine'],
 'signal':['Try signal smoothing','/research/#signal'],
 'detector':['Explore an imaging detector','/teaching/#detector'],
 'face':['Rotate the facial mesh','/particles/?mode=0'],
 'brain':['Explore the cortical surface','/particles/?mode=1']}
def landing(works,icon,link,root,out):
    notes=json.loads((root/'content/destinations.json').read_text())
    assert set(notes)=={r['id']for r in works}
    records=[]
    for i,p in enumerate(reversed(works)):
        title,text,k=notes[p['id']]
        records.append(dict(p,chapter=title,intro=text,experiment=[experiments[k][0],project_url(experiments[k][1])],key=k))
    assert [r['year']for r in records]==sorted(r['year']for r in records)
    (out/'assets/journey.json').write_text(json.dumps(records,ensure_ascii=False))
    items=''.join(f'<a href="/publications/{p["slug"]}/" data-reader="{18-i}" class="printEntry"><div class="cut" data-figure="{p["id"]}"></div><div><h3>{escape(p["chapter"])}</h3><span>{p["year"]}</span></div></a>' for i,p in enumerate(reversed(records)))
    return f'''{cover(icon)}{fieldbook(icon)}<div id="descent"><section id="horizon" class="etching" aria-label="Interactive ECG study">
<div class="opening shell">
<div class="identity">
<p class="studyLabel">Signal lab</p>
<h2>A heartbeat <br>on paper</h2>
<p class="studyLede">At 72 beats a minute, how much data does one heartbeat need? Take this recorder apart, then follow the trace to my work on ECG compression.</p>
<div class="choices">
<a class="goRead" href="/lab/">Open the lab {icon('arrow')}</a>
<button class="cinema" id="featureFilm" aria-pressed="false" hidden>{icon("play")}<span>Play film</span><b>24 s</b></button>
</div></div>
<figure class="mechanism" aria-label="Interactive cutaway of an illustrative ECG recorder">
<div id="assembly"><img src="/assets/recorder.webp" alt="ECG recorder with the display, circuit board and housing separated" class="standin" fetchpriority="high">
<canvas id="device" aria-hidden="true"></canvas></div>
<figcaption id="partNote" hidden><span></span><button aria-label="Close part note">{icon("close")}</button></figcaption>
</figure>
</div>
<div class="guide shell">
<a id="dive" href="#pulse">{icon("down")} <span>Scroll to assemble</span></a>
<div class="underModel"><a class="modelTitle" data-reader="0" href="/publications/ecg-compression/">The 2015 ECG paper</a>
<div class="controlSet" hidden>
<button id="collapse" aria-label="Assemble recorder">Assemble</button>
<input type="range" min="0" max="100" value="100" id="spread" aria-label="Separation of recorder parts">
<button id="expand" aria-label="Explode recorder">Explode</button>
<button id="freeze" aria-label="Pause animation">{icon("pause")}</button>
</div></div>
</div><canvas id="lead" aria-hidden="true"></canvas>
</section>
{reel(records,icon)}</div>
<div id="more" tabindex="-1">
<section class="shell printIndex">
<div class="sectionhead"><h2>Illustrated papers</h2>{link('/publications/','Publication archive')}</div>
<div class="printShelf">{items}</div>
</section>
<section class="shell extras"><h2>Teaching models</h2><div>
{link('/lab/','Signal lab')}
<a id="openPrint" class="textlink" href="#plotter" hidden>Signal plotter</a>
{link('/particles/','Particle studies')}{link('/teaching/#detector','Imaging detector')}</div></section>
</div>
<dialog id="plotDialog" aria-labelledby="plotName">
<div class="plotTop" id="plotter"><h2 id="plotName">Signal plotter</h2><button class="dismiss" aria-label="Close plotter">{icon("close")}</button></div>
<div class="printBench">
<div class="printSheet"><canvas id="proof" aria-label="Draw a path here to bend the plotted lines"></canvas></div>
<div class="settings">
<p>Two sine waves move the pen, one across the page and one up and down. Each line starts at a slightly different phase.</p>
<div class="knobs">
<label>Horizontal cycles<output for="oscX">3</output><input id="oscX" type="range" min="1" max="9" value="3"></label>
<label>Vertical cycles<output for="oscY">2</output><input id="oscY" type="range" min="1" max="9" value="2"></label>
<label>Phase<output for="offset">31°</output><input id="offset" type="range" min="0" max="360" value="31"></label>
<label>Spread<output for="fan">78°</output><input id="fan" type="range" min="2" max="220" value="78"></label>
</div>
<div class="inkTray" role="group" aria-label="Ink"><button data-ink="0" aria-label="Vermilion" aria-pressed="true"></button><button data-ink="1" aria-label="Prussian blue" aria-pressed="false"></button><button data-ink="2" aria-label="Carbon" aria-pressed="false"></button><button id="hear">{icon('soundwave')}Hear ratio</button></div>
<p class="drawTip">Draw on the print to bend the lines along your stroke.</p>
<div class="printCycle"><button id="studyBack" aria-label="Previous curve">{icon("left")}</button><span id="caption"></span><button id="studyNext" aria-label="Next curve">{icon("right")}</button></div><div class="press"><button id="savePlot">{icon("download")}Save SVG</button><button id="resetPlot">{icon("reset")}Reset</button></div>
</div>
</div></dialog>
'''
