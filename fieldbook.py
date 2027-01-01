"""A continuous instrument drawn across four of the portfolio's illustrations."""
from html import escape

# The registration and paper links identify the source work. The small
# transducer below is an independent teaching example, with no measured data.
places = [
    ('verandah', 'Verandah', 3, 'Eight beats', 'I love classical dance. In this example of Ādi tāla, the beats fall into groups of four, two and two. Tap a number to change its accent.', 'Keep time with the ankle bells', '/interests/dance/', 'A veena and a pair of ankle bells on a verandah'),
    ('trellis', 'Garden', 1, 'A gentle grip', 'I grow vegetables. My colleagues and I also have a registered design for a bitter gourd harvester. How could a robot hold the fruit without bruising it?', 'See the registered design', '/projects/#intellectual-property', 'A teaching illustration of a gripper reaching for a bitter gourd'),
    ('workbench', 'Workbench', 2, 'What did the fingers feel?', 'I mentor student teams at FISAT. Here’s a question for the bench. If a force sensor gives us half a volt per newton, what will the meter read?', 'Try three design questions', '/interests/mentoring/', 'Engineering students measuring a circuit at a workbench'),
    ('oscilloscope', 'Scope', 0, 'A beat on glass', 'Your rhythm and the force on the fruit can both be drawn as signals. Compare them with the electrical trace of a heartbeat.', 'Take the ECG recorder apart', '#horizon', 'Oscilloscope, circuit and an open notebook')
]

def control(i, icon):
    if i == 0:
        beats = ''.join(f'<button class="footfall" aria-label="Accent beat {k}" aria-pressed="{str(k in (1,5,7)).lower()}">{k}</button>' for k in range(1,9))
        return f'<div class="footsteps"><button id="perform" aria-label="Play one cycle" title="Play one cycle">{icon("play")}</button>{beats}</div>'
    if i == 3:
        return '''<div class="traceSwitch" role="group" aria-label="Signal on the oscilloscope"><button aria-pressed="true">Bells</button><button aria-pressed="false">Grip</button><button aria-pressed="false">ECG</button></div>'''
    label='Grip force' if i==1 else 'Sensor input'
    return f'''<label class="grasp">{label} <input aria-label="{label} in newtons" type="range" min="0" max="10" value="4" step=".5"><output>4 N</output></label>'''

def fieldbook(icon):
    markers=links=chapters=''
    for i,(key,place,plate,title,body,label,url,alt) in enumerate(places):
        markers+=f'<span class="bookMark" id="{key}" style="--page:{i}"></span>'
        links+=f'<a href="#{key}" data-stop="{i}"><i aria-hidden="true"></i>{place}</a>'
        note=['One cycle at 88 beats per minute','Simulated grip · Drag across the fruit inset','Simulated output','Eight beats in a cycle'][i]
        chapters+=f'''<article class="leafScene" data-site="{key}">
 <div class="entryText">
  <div class="annotation">{["On the verandah","Under the trellis","In the lab","On the oscilloscope"][i]}</div>
  <h2>{title}</h2><p>{escape(body)}</p>
  <div class="working" hidden>{control(i,icon)}<div class="datum">{note}</div></div>
  <a href="{url}" class="marginLink">{label}{icon("down" if i==3 else "arrow")}</a>
 </div>
 <figure class="scenePlate">
  <div class="washSheet" role="img" aria-label="{alt}" style="--sx:{(plate%2)*100}%;--sy:{(plate//2)*100}%"></div>
  <svg viewBox="0 0 480 320" class="movingInk" aria-hidden="true"></svg>
 </figure>
</article>'''
    return f'''<section id="fieldbook" aria-label="From dance to instrumentation">
{markers}
<div class="fold">
 <div class="routeTop shell" hidden><div class="sutures" role="group" aria-label="Illustrated scenes">{links}</div>
 <a href="#horizon" class="skipFold">Signal lab {icon("down")}</a></div>
 <div class="spreads shell">{chapters}</div>
 <div class="shore" hidden>
  <svg viewBox="0 0 1600 172" class="backwater" aria-hidden="true" preserveAspectRatio="xMidYMax slice"></svg>
  <div class="shell ledger">
    <button id="upstream" aria-label="Previous illustration">{icon('left')}</button>
    <span class="legendText"></span>
    <button id="downstream" aria-label="Next illustration">{icon('right')}</button>
  </div>
 </div>
</div></section>'''
