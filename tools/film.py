"""Record actual page frames against a deterministic clock, with the original score."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import time,sys
d=Path(sys.argv[2]);d.mkdir(exist_ok=True,parents=True)
start=time.monotonic()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-webgl','--disable-background-timer-throttling'])
 t=b.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce')
 t.on('pageerror',lambda e:print('ERROR',e,flush=True))
 t.add_init_script("""let seq=0;const rq=new Map();window.requestAnimationFrame=f=>{rq.set(++seq,f);return seq};window.cancelAnimationFrame=id=>rq.delete(id);
 window.soundTime=0;Object.defineProperty(HTMLMediaElement.prototype,'currentTime',{get(){return window.soundTime},set(t){window.soundTime=t}});HTMLMediaElement.prototype.play=async()=>{};
 window.tick=i=>{
  window.soundTime=i/20;
  document.querySelector('#horizon').dispatchEvent(new PointerEvent('pointermove',{clientX:760+320*Math.sin(i*.067),clientY:400+265*Math.cos(i*.035)}));
  document.querySelector('#reel').dispatchEvent(new PointerEvent('pointermove',{clientX:640+316*Math.sin(i*.038),clientY:400+175*Math.cos(i*.021)}));
  const tasks=Array.from(rq.values());rq.clear();tasks.forEach(f=>f(3000+i*50));
 }
 """)
 t.goto('http://127.0.0.1:'+str(int(sys.argv[1]))+'/academicweapon/#horizon',wait_until='networkidle')
 t.evaluate("document.fonts.ready")
 t.add_style_tag(content='*{transition:none!important;scroll-behavior:auto!important;animation:none!important}')
 t.wait_for_function("document.querySelector('#assembly .calloutPart')",polling=100)
 t.wait_for_timeout(1150)
 t.evaluate("tick(-2)")
 t.wait_for_timeout(150)
 t.evaluate("tick(-1)")
 t.evaluate("document.querySelector('#featureFilm').click()")
 for i in range(480):
  t.evaluate("i=>tick(i)",i)
  t.screenshot(path=d/('%04d.jpg'%i),quality=94,type='jpeg',timeout=20000)
  if i%20==0:
   print(i,round(time.monotonic()-start,1),t.evaluate("[scrollY,document.querySelector('.movement.active h2').textContent]"),flush=True)
 b.close()
