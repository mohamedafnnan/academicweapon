"""A continuous instrument drawn across four of the portfolio's illustrations."""
from html import escape

# The registration and paper links identify the source work. The small
# transducer below is an independent teaching example, with no measured data.
places = [
    ('verandah', 'Verandah', 3, 'Ādi tāla',
     'Count four beats, then two, then two. Tap a number to choose which beats sound louder on the dancer’s ankle bells.',
     'Practise the hand movements', '/interests/dance/', 'A veena and a pair of ankle bells on a verandah'),
    ('trellis', 'Garden', 1, 'Picking bitter gourd',
     'A gripper has to hold the fruit firmly enough to pick it. Too much pressure can bruise the skin. Drag across the fruit to close the jaws.',
     'Our registered harvester design', '/projects/#intellectual-property', 'A teaching illustration of a gripper reaching for a bitter gourd'),
    ('workbench', 'Workbench', 2, 'Measuring the grip',
     'The sensor on this bench produces half a volt for every newton of force. Change the grip and watch the needle move.',
     'Student design reviews', '/interests/mentoring/', 'Engineering students measuring a circuit at a workbench'),
    ('oscilloscope', 'Scope', 0, 'On the oscilloscope',
     'An ankle bell rings briefly. The gripper holds steady. Switch between the two traces and compare them with a heartbeat.',
     'Inside the ECG recorder', '#horizon', 'Oscilloscope, circuit and an open notebook')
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
        links+=f'<a href="#{key}" data-stop="{i}">{place}</a>'
        note=['One cycle at 88 beats per minute','Simulated force on the fruit','Simulated output','Eight beats in a cycle'][i]
        chapters+=f'''<article class="leafScene" data-site="{key}">
 <div class="entryText">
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
 <a href="#more" class="skipFold">Papers {icon("down")}</a></div>
 <div class="spreads shell">{chapters}</div>
 <div class="shore" hidden>
  <svg viewBox="0 0 1600 172" class="backwater" aria-hidden="true" preserveAspectRatio="xMidYMax slice"></svg>
  <div class="shell ledger">
    <button id="upstream" aria-label="Previous illustration">{icon('left')}<span></span></button>
    <button id="downstream" aria-label="Next illustration"><span></span>{icon('right')}</button>
  </div>
 </div>
</div></section>'''
