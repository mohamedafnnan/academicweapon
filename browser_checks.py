"""Run against the local preview. Usage: python browser_checks.py path/to/axe.js"""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
import os,wave
base='http://127.0.0.1:'+os.environ.get('PORT','3000')+'/academicweapon/'
root=Path(__file__).resolve().parent
(root/'review').mkdir(exist_ok=True)
works=json.loads((root/'content/works.json').read_text())
issues=[]
axe=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else None
def review(page,name):
    if axe:
        page.add_script_tag(path=axe)
        for item in page.evaluate("""async()=> (await axe.run(document,{iframes:false,preload:false})).violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary])"""):
            print(name,item)
            issues.append((name,item))
def goto(page,path):
    r=page.goto(base+path)
    assert r.status==200,path
    page.evaluate('document.fonts.ready')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    print('Chromium',browser.version)
    ctx=browser.new_context(reduced_motion='reduce',permissions=['clipboard-read','clipboard-write'])
    t=ctx.new_page()
    t.set_default_timeout(25000)
    t.on('pageerror',lambda e:issues.append(str(e)))
    t.on('requestfailed',lambda r: issues.append(('failed',r.url)) if r.failure!='net::ERR_ABORTED' else None)
    t.on('request',lambda r:issues.append(('external',r.url)) if not r.url.startswith((base,'blob:')) else None)
    paths=['','research/','teaching/','projects/','projects/rover-the-dawn/','about/','contact/','publications/','404.html','lab/','credits/','particles/']+['interests/'+k+'/' for k in ['dance','reading','vegetables','succulents','mentoring','music']]+['publications/'+p['slug']+'/' for p in works]
    assert not issues
    for i,path in enumerate(paths):
        t.set_viewport_size({'width':1440,'height':900})
        goto(t,path)
        if i<19:review(t,path or 'home')
        for w in (1440,1024,768,390,320):
            t.set_viewport_size({'width':w,'height':820})
            extra=t.evaluate('document.documentElement.scrollWidth-window.innerWidth')
            if extra:issues.append((path,w,extra))
    print('Checked',len(paths),'documents, five widths. Issues:',issues[:10])
    goto(t,'')
    t.keyboard.press('Tab')
    assert t.locator('.skip:focus').count()
    t.keyboard.press('Enter')
    assert t.locator('#main:focus').count()
    t.locator('.menu').press('Enter')
    assert t.locator('#nav a:focus').count()
    review(t,'menu')
    t.keyboard.press('Escape')
    assert t.locator('.menu:focus').count() and not t.is_visible('#nav')
    goto(t,'particles/')
    t.wait_for_selector('canvas.started')
    t.locator('canvas').press('ArrowLeft')
    t.locator('canvas').press('Home')
    t.click('#audio')
    assert t.get_attribute('#audio','aria-pressed')=='true'
    t.click('#audio')
    t.click('#wide')
    t.locator('#scatter').press('End')
    assert t.input_value('#scatter')=='100'
    t.keyboard.press('Escape')
    assert t.is_visible('#wide')
    for mode in [1,2,0]:
        t.click(f'[data-mode="{mode}"]')
        assert t.get_attribute('.stage','data-scene')==str(mode)
        assert t.get_attribute('#studyPaper','href')=='/academicweapon/publications/'+next(p['slug'] for p in works if p['id']==['R033','R022','R036'][mode])+'/'
        if mode==2:t.screenshot(path=root/'review'/'Rover-study.png')
        t.wait_for_function("i=>performance.getEntriesByType('resource').some(r=>r.name.endsWith(['face.bin','brain.bin','rover.bin'][i])&&r.responseEnd>0)",arg=mode)
    t.click('#pause')
    t.wait_for_timeout(1500)
    t.click('#pause')
    t.evaluate("document.querySelector('canvas').dispatchEvent(new Event('webglcontextlost'))")
    t.wait_for_selector('canvas.started[data-renderer=canvas]')
    t.click('[data-mode="2"]')
    assert t.get_attribute('.stage','data-scene')=='2'
    print('Scene controls, sound, motion and fallback passed.')
    goto(t,'lab/')
    t.locator('#wave').press('ArrowUp')
    assert 'Sample' in t.inner_text('#waveStatus')
    t.click('[data-preset="2"]')
    t.locator('#partials').press('Home')
    assert t.inner_text('#partialsVal')=='1'
    t.click('#listen')
    t.wait_for_selector('#listen:has-text("Stop tone")')
    t.click('#listen')
    with t.expect_download() as d:t.click('#wav')
    with wave.open(str(d.value.path())) as audio:
        assert audio.getframerate()==44100 and audio.getnframes()==88200
        assert len(set(audio.readframes(4000)))>15
    t.click('#switch-combine')
    t.click('#solve')
    assert float(t.inner_text('#err').split()[-1])<.1
    t.click('#switch-terrain')
    t.locator('#go').press('Enter')
    assert '0.4' in t.inner_text('#distance')
    t.locator('#look').press('Home')
    assert t.inner_text('#lookVal')=='20°'
    t.click('#origin')
    assert '0.0' in t.inner_text('#distance')
    print('Lab synthesizer, WAV samples, alignment and rover checks passed.')
    goto(t,'publications/')
    t.click('[data-date="2021"]')
    assert t.locator('[data-row]:visible').count()==4
    with t.expect_download() as d:t.click('#export')
    assert d.value.path().read_text().count('year = {2021}')==4
    t.click('#clear')
    t.fill('#q','zzzzzzzz')
    assert t.is_visible('.empty')
    t.click('#clear')
    t.fill('#q','SoCPaR')
    assert t.locator('[data-row]:visible').count()==2
    t.fill('#q',works[0]['doi'])
    assert t.locator('[data-row]:visible').count()==1
    t.reload()
    assert t.input_value('#q')==works[0]['doi']
    t.click('#clear')
    for key in ('kind','area','year'):
        t.select_option('#'+key,str(works[0][key]))
    assert t.locator('[data-row]:visible').count()==sum(all(x[k]==works[0][k] for k in ('kind','area','year')) for x in works)
    t.click('[data-row]:visible h3 a')
    t.click('#copy')
    assert t.evaluate("navigator.clipboard.readText()")==t.text_content('#citation')
    with t.expect_download() as d:t.click('a[download]')
    assert works[0]['doi'] in d.value.path().read_text()
    t.go_back()
    assert t.input_value('#year')==works[0]['year']
    t.click('#clear')
    assert t.locator('[data-row]:visible').count()==len(works)
    goto(t,'research/#signal')
    t.locator('#width').press('Home')
    print('Raw peak',t.inner_text('#peak'))
    assert t.inner_text('#samples')=='1 sample' and 'is 0.917' in t.inner_text('#peak')
    t.locator('#sample').press('End')
    assert t.text_content('#index')=='300'
    raw=t.text_content('#values').split()
    assert raw[1]==raw[-1]
    # At 320 CSS px the 301 samples share 207 display pixels. Check the
    # actual click coordinate, then confirm exact single-sample keyboard movement.
    t.evaluate("document.querySelector('.plot').addEventListener('click',e=>window.clicked=e.clientX)")
    t.locator('.plot').click()
    box=t.locator('.plot').bounding_box()
    expected=int((t.evaluate('window.clicked')-box['x'])*306/box['width']-3+.5)
    assert int(t.text_content('#index'))==expected
    t.locator('#sample').press('ArrowRight')
    assert int(t.text_content('#index'))==expected+1
    t.locator('#width').press('End')
    assert t.inner_text('#samples')=='51 samples' and 'is 0.917' not in t.inner_text('#peak')
    print('Keyboard, publication and signal checks passed.')
    t.set_viewport_size({'width':1280,'height':900})
    goto(t,'teaching/#detector')
    assert t.evaluate("performance.getEntriesByType('resource').filter(r=>r.name.includes('three.')).length")==0
    t.click('#load')
    t.wait_for_function("!document.querySelector('#load').disabled || document.querySelector('#load').hidden")
    print(t.inner_text('#note'))
    assert t.is_visible('#model canvas')
    t.locator('#angle').press('ArrowRight')
    assert t.text_content('#deg')=='5°'
    t.locator('#spacing').press('Home')
    t.click('#reset')
    assert t.input_value('#spacing')=='88'
    review(t,'3D')
    t.locator('#detector').screenshot(path=root/'review'/'Detector.png')
    t.click('#close')
    assert t.is_visible('#model img') and not t.locator('#model canvas').count()
    t.click('#load')
    t.wait_for_selector('#model canvas')
    t.evaluate("document.querySelector('#model canvas').dispatchEvent(new Event('webglcontextlost'))")
    t.wait_for_selector('#model canvas[data-renderer=canvas]')
    assert 'Projected' in t.inner_text('#note')
    t.add_init_script('HTMLCanvasElement.prototype.getContext=()=>null')
    t.reload()
    t.click('#load')
    t.wait_for_selector('#note:has-text("unavailable")')
    assert t.is_visible('#model img') and 'unavailable' in t.inner_text('#note')
    response=t.goto(base+'unknown-route/')
    assert response.status==404 and t.inner_text('h1')=='Page not found'
    plain=browser.new_page(java_script_enabled=False,viewport={'width':375,'height':800})
    for path,selector in [('','nav'),('research/','#output'),('publications/','[data-row] h3'),('teaching/','#model img')]:
        goto(plain,path)
        assert plain.locator(selector).first.is_visible(),path
    goto(plain,'')
    assert plain.locator('.standin').is_visible()
    assert 'recorder.webp' in plain.locator('.standin').get_attribute('src')
    plain.screenshot(path=root/'review'/'No-script-phone.png')
    print('3D, graphics unavailable and JavaScript disabled checks passed.')
    browser.close()
    assert not issues,issues[:10]
    print('All checks passed.')
