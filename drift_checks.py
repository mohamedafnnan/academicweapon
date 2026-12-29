"""Check the scroll story, illustrations, paper reader and native controls."""
from playwright.sync_api import sync_playwright
import json,os,sys
from pathlib import Path
root=Path(__file__).resolve().parent
(root/'review').mkdir(exist_ok=True)
base='http://127.0.0.1:'+os.environ.get('PORT','3000')+'/academicweapon/'
records=json.loads((root/'docs/assets/journey.json').read_text())
axe=Path(sys.argv[1]) if len(sys.argv)>1 else None
errors=[]
def scene(t,i):
 t.evaluate("""i=>{
  const n=document.querySelectorAll('.driftMarker')[i];scrollTo({top:scrollY+n.getBoundingClientRect().top,behavior:'instant'})
 }""",i)
 t.wait_for_function("i=>document.querySelector('.movement.active')?.dataset.part==i",arg=i,polling=100)
 t.wait_for_timeout(120)
def review(t,i):
 if not axe:return
 if not t.evaluate("!!window.axe"): t.add_script_tag(path=axe)
 for v in t.evaluate("""async()=> (await axe.run(document,{iframes:false,preload:false})).violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary])"""):
  print('axe',i,v);errors.append((i,v))
def openPage(b,w,h):
 t=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce',has_touch=w<600,is_mobile=w<600)
 t.on('pageerror',lambda e:errors.append(e.stack or str(e)))
 t.on('request',lambda r:errors.append(r.url) if not r.url.startswith((base,'blob:','data:')) else None)
 t.set_default_timeout(22000)
 return t
def checkScreens(t,w,h):
 for idx,name in enumerate(['Pulse','Brain','Face','Rover','Papers']):
  scene(t,idx)
  r=t.evaluate("""()=>{const rect=s=>document.querySelector(s).getBoundingClientRect();
  return [document.documentElement.scrollWidth-innerWidth,rect('.movement.active').top-rect('.bridge').bottom,rect('.rail').top-rect('.movement.active').bottom,Math.abs(rect('#observatory').top)]}""")
  if r[0]>0 or r[1]<-1 or r[2]<-1 or r[3]>2:errors.append(('layout',w,h,idx,r))
  if w in (390,1440):
   t.screenshot(path=root/'review'/('Drift-'+name+('-phone' if w<600 else '')+'.png'))
  if (idx==4 or idx==0) and w in (390,1440):review(t,(w,idx))
  if idx==4:
   dial=t.is_visible('#paperDial')
   selection='#leaf,#older,#newer,'+('#paperDial' if dial else '[data-record-tab]')
   result=t.evaluate('''s=>[...document.querySelectorAll(s)].map(e=>{
    const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return [e.id||e.dataset.recordTab,e.contains(hit),hit?.id||hit?.className];
   })''',selection)
   assert len(result)==(4 if dial else len(records)+3)
   if dial:
    t.locator('#paperDial').press('End')
    assert t.get_attribute('#leaf','data-reader')=='0'
    t.locator('#paperDial').press('ArrowLeft')
    assert t.get_attribute('#leaf','data-reader')=='1'
    t.locator('#paperDial').press('Home')
    assert t.get_attribute('#leaf','data-reader')=='18'
    if w==390:
     t.tap('#newer')
     assert t.get_attribute('#leaf','data-reader')=='17'
     t.tap('#leaf')
     t.wait_for_selector('#reader[open]')
     assert t.text_content('#readerTitle')==records[17]['title']
     t.screenshot(path=root/'review'/'Paper-phone.png')
     review(t,'phone reader')
     t.tap('#readerClose')
     t.wait_for_selector('#reader',state='hidden')
   missed=[row for row in result if not row[1]]
   if missed:errors.append(('paper controls',w,h,missed[:3]))
 print('Checked five chapters and paper controls at',w,h)
def checkPapers(t):
 assert t.locator('.printEntry svg:not(.icon)').count()==len(records)
 drawings=set()
 for i,p in enumerate(records):
  t.click(f'[data-record-tab="{i}"]')
  assert t.get_attribute('#leaf','href')=='/academicweapon/publications/'+p['slug']+'/'
  assert t.get_attribute('#readSelected','data-reader')==str(i)
  assert t.text_content('#leaf strong')==p['chapter']
  assert t.text_content('#figNumber').startswith(f'Fig. {len(records)-i:02}')
  drawings.add(t.inner_html('#drawing'))
 assert len(drawings)==len(records)
 t.locator('#leaf').press('ArrowRight')
 assert t.get_attribute('#leaf','data-reader')=='17'
 t.locator('#leaf').press('ArrowLeft')
 assert t.get_attribute('#leaf','data-reader')=='18'
 t.click('#newer')
 assert t.get_attribute('#leaf','data-reader')=='17'
 t.click('#older')
 t.click('#leaf')
 t.wait_for_selector('#reader[open]')
 review(t,'reader')
 assert t.text_content('#readerTitle')==records[-1]['title']
 t.screenshot(path=root/'review'/'Paper.png')
 t.click('#readerSave')
 t.keyboard.press('ArrowRight')
 assert t.text_content('#readerTitle')==records[-2]['title']
 t.click('#readerSave')
 t.click('#readerIndex')
 assert t.locator('#readerList button').count()==len(records)
 t.click('#readerSaved')
 assert t.locator('#readerList button').count()==2
 with t.expect_download() as download:t.click('#readerExport')
 citations=json.loads((root/'docs/assets/citations.json').read_text())
 raw=download.value.path().read_text().strip()
 assert any(raw=='\n'.join(order).strip() for order in (citations[:2],citations[:2][::-1]))
 t.keyboard.press('Escape')
 t.wait_for_selector('#reader',state='hidden')
 t.wait_for_selector('#reel.onstage')
 t.wait_for_timeout(680)
 if t.locator('.movement.active').get_attribute('data-part')!='4':
  errors.append(('reader returned to wrong chapter',t.url))
  scene(t,4)
 print('19 illustrations, figure controls, keyboard, reader, saved papers and BibTeX passed.')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-webgl'])
 t=openPage(b,1440,900)
 t.goto(base,wait_until='networkidle')
 t.click('#dive')
 t.wait_for_selector('#reel.onstage')
 t.wait_for_timeout(1100)
 assert t.url.endswith('#pulse')
 t.click('#hold');assert t.get_attribute('#hold','aria-label')=='Play animation'
 checkScreens(t,1440,900)
 checkPapers(t)
 t.click('[data-jump="2"]')
 t.wait_for_function("document.querySelector('.movement.active').dataset.part==='2'")
 t.wait_for_timeout(700)
 assert t.url.endswith('#voices')
 t.click('#passage');t.wait_for_timeout(1200)
 assert abs(t.locator('#more').bounding_box()['y'])<4
 review(t,'index')
 for i,p in enumerate(records):
  t.click(f'.printEntry[data-reader="{i}"]')
  t.wait_for_selector('#reader[open]')
  assert t.text_content('#readerTitle')==p['title']
  assert t.text_content('#readerTopic').startswith(f'Fig. {len(records)-i:02}')
  assert t.get_attribute('#readerFull','href')=='/academicweapon/publications/'+p['slug']+'/'
  assert t.get_attribute('#readerDemo','href')==p['experiment'][1]
  assert t.url.endswith('?paper='+p['slug'])
  t.click('#readerClose');t.wait_for_selector('#reader',state='hidden')
 t.goto(base+'?paper='+records[-1]['slug'],wait_until='networkidle')
 assert t.text_content('#readerTitle')==records[-1]['title']
 assert t.get_attribute('#readerSave','aria-pressed')=='true'
 t.keyboard.press('Escape');t.wait_for_selector('#reader',state='hidden')
 print('Primary scroll, reverse navigation, 19 reader links, citation targets and deep links passed.')
 t.close()
 t=openPage(b,390,844);t.goto(base+'#cortex',wait_until='networkidle')
 t.wait_for_selector('#reel.onstage')
 assert t.locator('.movement.active').get_attribute('data-part')=='1'
 t.locator('#hold').tap()
 for w,h in [(390,844),(320,568),(375,667),(430,932),(768,1024),(844,390),(1024,768),(1280,720)]:
  t.set_viewport_size({'width':w,'height':h});t.wait_for_timeout(350)
  checkScreens(t,w,h)
 t.close()
 print('Deep linking, touch pause and layout sweeps complete.',errors[:20])
 b.close()
 assert not errors,errors[:20]
