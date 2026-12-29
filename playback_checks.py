"""Real-time checks for the optional musical score and interruptible scroll."""
import os
from playwright.sync_api import sync_playwright
url='http://127.0.0.1:'+os.environ.get('PORT','3000')+'/academicweapon/'
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-webgl'])
 t=b.new_page(viewport={'width':900,'height':630},reduced_motion='reduce')
 t.on('pageerror',lambda e:errors.append(str(e)) or print('Page error',e))
 t.set_default_timeout(20000)
 t.add_init_script("""const Track=window.Audio;window.Audio=function(...args){return window.realAudio=new Track(...args)}""")
 t.goto(url,wait_until='networkidle')
 t.evaluate("""window.journal=[];new MutationObserver(()=>{const now=document.querySelector('.movement.active')?.dataset.part;
 if(now&&journal.at(-1)!==now)journal.push(now)}).observe(document.querySelector('#reel'),{subtree:true,attributes:true,attributeFilter:['class']})""")
 t.click('#featureFilm')
 t.wait_for_function("!realAudio.paused&&realAudio.currentTime>.2")
 t.wait_for_function("realAudio.currentTime>4")
 t.click('#score')
 assert t.evaluate("realAudio.muted&&!realAudio.paused")
 t.click('#score')
 assert t.evaluate("!realAudio.muted&&!realAudio.paused")
 t.wait_for_function("realAudio.ended",timeout=36500)
 t.wait_for_timeout(700)
 print('Recorded media duration and observed sequence',t.evaluate('[realAudio.duration,journal,scrollY]'))
 assert t.evaluate('journal.join("")')=='01234'
 assert t.locator('.movement.active').get_attribute('data-part')=='4'
 assert t.get_attribute('#replay','aria-pressed')=='false'
 t.click('#replay')
 t.wait_for_function("realAudio.currentTime>4&&realAudio.currentTime<12")
 t.mouse.wheel(0,125)
 t.wait_for_function('realAudio.paused')
 y=t.evaluate('scrollY')
 t.wait_for_timeout(800)
 assert abs(t.evaluate('scrollY')-y)<6
 print('Soundtrack, replay and wheel interruption passed.')
 t.goto(url+'#voices',wait_until='networkidle')
 t.wait_for_selector('#reel.onstage')
 t.wait_for_function("document.querySelector('.movement.active').dataset.part==='2'")
 t.click('#hold')
 print(t.evaluate("""()=>[document.querySelector('#hold').ariaLabel,document.querySelector('#freeze').ariaLabel,document.querySelector('#lightfield').toDataURL('image/jpeg').length,scrollY,document.querySelector('.movement.active').textContent.substr(0,21)]"""),errors[:1])
 a=t.locator('#lightfield').evaluate('el=>el.toDataURL()')
 t.wait_for_timeout(400)
 assert t.locator('#lightfield').evaluate('el=>el.toDataURL()')==a
 t.click('#hold')
 print(t.evaluate("""()=>[document.querySelector('#hold').ariaLabel,document.querySelector('#freeze').ariaLabel,document.querySelector('#lightfield').toDataURL('image/jpeg').length,scrollY,document.querySelector('.movement.active').textContent.substr(0,21)]"""),errors[:1])
 t.wait_for_function("f=>document.querySelector('#lightfield').toDataURL()!==f",arg=a,timeout=6000,polling=200)
 t.click('#score');t.wait_for_selector('#score[aria-pressed=true]');t.click('#score')
 print('Chapter motion, manual pause, resume and ambient sound controls passed.')
 b.close()
 assert not errors,errors
