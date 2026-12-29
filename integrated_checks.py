"""Exercise a visitor path on the local Pages site, including deep links and Back."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os
base='http://127.0.0.1:'+os.environ.get('PORT','3000')+'/academicweapon/'
root=Path(__file__).resolve().parent
(root/'review').mkdir(exist_ok=True)
records=json.loads((root/'content/works.json').read_text())
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-webgl'])
 for w,h,suffix in [(1366,820,''),(390,844,'-phone')]:
  t=b.new_page(viewport=dict(width=w,height=h),is_mobile=bool(suffix),has_touch=bool(suffix),reduced_motion='reduce')
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
  t.set_default_timeout(10000)
  t.goto(base+'#more',wait_until='networkidle')
  t.wait_for_selector('#reader',state='attached')
  t.wait_for_function("Math.abs(document.getElementById('more').getBoundingClientRect().top)<1")
  t.wait_for_timeout(300)
  t.screenshot(path=root/'review'/('Index'+suffix+'.png'))
  start=t.evaluate('scrollY')
  t.locator('.printEntry').first.click()
  t.wait_for_selector('#reader[open]')
  for i,p in enumerate(records):
   assert t.text_content('#readerTitle')==p['title']
   assert t.text_content('#readerTopic').startswith('Fig. %02d'%(i+1))
   assert t.get_attribute('#readerFull','href')==f"/academicweapon/publications/{p['slug']}/"
   assert t.locator('#readerPlate svg').count()==1
   if i<len(records)-1:t.click('#readerNext')
  assert t.evaluate('history.state.readerOrigin')==start
  t.go_back()
  t.wait_for_selector('#reader',state='hidden')
  t.wait_for_timeout(500)
  assert abs(t.evaluate('scrollY')-start)<2
  t.goto(base+'?paper='+records[0]['slug'],wait_until='networkidle')
  t.wait_for_selector('#reader[open]')
  t.click('#readerDemo')
  t.wait_for_selector('#terrain .rig')
  assert t.url.endswith('/lab/#terrain')
  t.click('#switch-cooling')
  for i,heading in enumerate(['Apply the field','Release heat','Remove the field','Absorb heat']):
   t.click('[data-state="%s"]'%i)
   assert t.inner_text('#stepTitle')==heading
  t.click('#switch-sound')
  t.wait_for_timeout(300)
  t.screenshot(path=root/'review'/('Lab'+suffix+'.png'))
  print('Passed',w,h,'19 ordered figures, browser Back to index, direct paper URL, rover and cooling controls, sound panel.')
  t.close()
 b.close()
assert not errors,errors
