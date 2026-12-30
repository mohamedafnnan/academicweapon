"""Check direct links, animation, native input, print geometry and an offline SVG."""
import os,sys,math
from pathlib import Path
from xml.etree import ElementTree as XML
from playwright.sync_api import sync_playwright
base='http://127.0.0.1:'+os.environ.get('PORT','3000')+'/academicweapon/'
out=Path(__file__).resolve().parent/'review'
out.mkdir(exist_ok=True)
errors=[]
def review(t,where):
 if len(sys.argv)<2:return
 if not t.evaluate('!!window.axe'):t.add_script_tag(path=sys.argv[1])
 for err in t.evaluate("""async()=> (await axe.run(document,{iframes:false,preload:false})).violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary])"""):
  print(where,err);errors.append((where,err))
def pixels(t,el):
 return t.locator(el).evaluate('el=>el.toDataURL("image/jpeg",.52)')
def printfile(t):
 with t.expect_download() as d:t.click('#savePlot')
 raw=d.value.path().read_bytes()
 svg=XML.fromstring(raw)
 paths=svg.findall('.//{http://www.w3.org/2000/svg}path')
 assert len(paths)==99
 assert len(list(svg.iter()))==103
 for el in paths:
  path=el.get('d')
  assert path.startswith('M') and path.endswith('Z')
  values=list(map(float,path[1:-1].split()))
  assert len(values)==1920 and all(math.isfinite(v) and 49.99<=v<=950.01 for v in values)
 return raw
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-webgl'])
 for w,h,motion in [(1440,900,'reduce'),(390,844,'no-preference')]:
  phone=w<500
  suffix='-phone' if phone else ''
  t=b.new_page(viewport=dict(width=w,height=h),reduced_motion=motion,is_mobile=phone,has_touch=phone)
  t.set_default_timeout(25000)
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('request',lambda r:errors.append(r.url) if not r.url.startswith((base,'blob:','data:')) else None)
  t.add_init_script("""const Osc=AudioContext.prototype.createOscillator;window.tones=[];
  AudioContext.prototype.createOscillator=function(){const x=Osc.call(this),start=x.start.bind(x);x.start=(...args)=>{tones.push(x.frequency.value);start(...args)};return x}""")
  t.goto(base+'#horizon',wait_until='networkidle');t.wait_for_timeout(840)
  t.screenshot(path=out/('Recorder'+suffix+'.png'))
  a=pixels(t,'#device');t.wait_for_timeout(300)
  assert a!=pixels(t,'#device')
  t.click('#freeze');t.wait_for_timeout(300)
  a=pixels(t,'#device');t.wait_for_timeout(320)
  assert a==pixels(t,'#device')
  click=t.tap if phone else t.click
  for i in range(3):
   click('.part'+str(i))
   assert t.is_visible('#partNote') and t.get_attribute('.part'+str(i),'aria-expanded')=='true'
   assert t.text_content('#partNote span').strip()
   if phone:click('#partNote button')
   else:t.keyboard.press('Escape')
   assert not t.is_visible('#partNote')
  click('#collapse')
  t.wait_for_function("document.querySelector('#spread').value==='0'")
  assert pixels(t,'#device')!=a and not t.is_visible('.part1')
  t.screenshot(path=out/('Assembled'+suffix+'.png'))
  click('#expand')
  t.wait_for_function("document.querySelector('#spread').value==='100'")
  t.wait_for_timeout(150)
  t.locator('#spread').press('Home')
  t.locator('#spread').press('ArrowRight')
  assert t.input_value('#spread')=='1'
  t.locator('#spread').press('End')
  assert t.input_value('#spread')=='100'
  t.wait_for_timeout(200)
  assert t.is_visible('.part1')
  if phone:t.tap('#device')
  else:
   box=t.locator('#device').bounding_box()
   x,y=box['x']+box['width']*.7,box['y']+box['height']*.5
   t.mouse.move(x,y);t.mouse.down()
   t.mouse.move(x-box['width']*.64,y,steps=8);t.mouse.up()
  t.wait_for_function("document.querySelector('#spread').value==='0'")
  t.locator('#spread').press('End')
  t.wait_for_timeout(140)
  assert pixels(t,'#device')==a
  if phone:t.tap('#openPrint')
  else:t.locator('#openPrint').press('Enter')
  t.wait_for_selector('#plotDialog[open]')
  t.wait_for_function("document.querySelector('#proof').width === 1120")
  a=pixels(t,'#proof')
  for i in range(9):
   click('#studyNext')
   t.wait_for_function("""previous => document.querySelector('#proof').toDataURL('image/jpeg',.52) !== previous""",arg=a,timeout=5000,polling=100)
   z=pixels(t,'#proof')
   assert z!=a,i
   a=z
  assert '3 ∶ 2' in t.inner_text('#caption')
  t.click('#studyBack');t.click('#studyNext')
  t.screenshot(path=out/('Plotter'+suffix+'.png'))
  review(t,'plotter '+str(w))
  t.locator('#oscX').press('ArrowRight')
  t.locator('#oscY').press('ArrowRight')
  t.locator('#fan').press('End')
  t.locator('#offset').press('Home')
  assert t.input_value('#oscX')=='4' and t.input_value('#oscY')=='3'
  t.click('[data-ink="1"]')
  t.click('#hear')
  t.wait_for_function('tones.length===2')
  assert t.evaluate('tones')==[440,330]
  first=printfile(t)
  assert b'#122f62' in first
  t.locator('#proof').scroll_into_view_if_needed()
  box=t.locator('#proof').bounding_box()
  def point(x,y):return box['x']+box['width']*x,box['y']+box['height']*y
  if phone:
   session=t.context.new_cdp_session(t)
   def touch(name,pts):session.send('Input.dispatchTouchEvent',{'type':name,'touchPoints':[dict(zip(['x','y'],v)) for v in pts]})
   touch('touchStart',[point(.21,.31)])
   for k in range(13):touch('touchMove',[point(.21+.045*k,.52-.32*math.cos(k*.59))])
   touch('touchEnd',[])
  else:
   t.mouse.move(*point(.1,.3));t.mouse.down()
   for k in range(18):t.mouse.move(*point(.1+.04*k,.5-.35*math.cos(k*.61)))
   t.mouse.up()
  t.wait_for_timeout(190)
  final=printfile(t)
  assert final!=first and b'#122f62' in final
  if not phone:(out/'Hand-drawn.svg').write_bytes(final)
  t.click('#resetPlot')
  assert t.input_value('#oscX')=='3' and t.input_value('#oscY')=='2'
  assert t.locator('[data-ink="0"]').get_attribute('aria-pressed')=='true'
  for width,height in [(320,568),(430,890),(844,390),(768,1024),(w,h)]:
   t.set_viewport_size({'width':width,'height':height});t.wait_for_timeout(110)
   assert t.locator('#plotDialog').evaluate('el=>el.scrollWidth<=el.clientWidth+1'),(width,height)
  t.keyboard.press('Escape');t.wait_for_selector('#plotDialog',state='hidden')
  t.evaluate("document.querySelector('#descent').scrollIntoView({behavior:'instant'})")
  t.wait_for_timeout(250)
  a=pixels(t,'#device')
  for u in [.35,.17,.0]:
   t.evaluate("""v=>{let top=document.querySelector('#descent').offsetTop+document.querySelector('#horizon').offsetHeight-innerHeight+v*(document.querySelector('#reel').offsetHeight-innerHeight)/5.4;scrollTo({top,behavior:'instant'})}""",u)
   t.wait_for_timeout(320)
   z=pixels(t,'#device')
   assert a!=z
   a=z
   if u==.35:t.screenshot(path=out/('Unwind'+suffix+'.png'))
  t.goto(base+'#plotter',wait_until='networkidle');t.wait_for_selector('#plotDialog[open]')
  t.keyboard.press('Escape');t.wait_for_selector('#plotDialog',state='hidden')
  t.goto(base+'publications/',wait_until='networkidle');t.wait_for_timeout(250)
  t.screenshot(path=out/('Archive'+suffix+'.png'))
  t.close()
  print(w,h,'live ECG, assembly, three part notes, nine curves, manual pause, keyboard controls, two pitches, drawing, colour, 99 SVG paths, reset, responsive layout, scroll reversal and deep link passed.')
 b.close()
 assert not errors,errors
 print('Plotter checks passed.')
