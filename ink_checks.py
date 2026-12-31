"""Test the ink sequences, direct links, touch, keyboard, export and fallbacks."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright
from project import PREFIX

base=os.getenv('PORTFOLIO_URL','http://127.0.0.1:'+os.getenv('PORT','3000')+PREFIX)
axe=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else None
faults=[]
def audit(page):
    if not axe:
        return
    if not page.evaluate('Boolean(window.axe)'):
        page.add_script_tag(path=axe)
    errors=page.evaluate("""async()=> (await axe.run(document,{iframes:false,preload:false})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary])""")
    if errors:
        print('Audit issues',errors,flush=True)
        faults.extend(errors)

def watch(page):
    page.on('pageerror',lambda e:faults.append(str(e)))
    page.on('response',lambda r:faults.append((r.status,r.url)) if r.status>=400 else None)
    page.set_default_timeout(40000)

def control(name):
    return '#ink-book [data-id="'+name+'"]'
def ready(page):
    page.wait_for_selector('#ink-book .ink-stage canvas')
    page.wait_for_function('!document.querySelector("#ink-book [data-id=mode]").disabled')

def fingerprint(page):
    return page.locator('.ink-stage canvas').evaluate("""canvas=>{
     const data=new Uint32Array(canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.buffer);
     let h=0;
     for(let i=0;i<data.length;i+=17)h=(Math.imul(31,h)+data[i])|0;
     return h;
    }""")

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-webgl'])
    page=browser.new_page(viewport=dict(width=1366,height=820),reduced_motion='reduce')
    watch(page)
    page.add_init_script("""window.painted=new Set();
    new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)
      if(n.classList?.contains('ink-sheet'))painted.add(r.target)
    }).observe(document,{childList:true,subtree:true})""")
    page.goto(base,wait_until='domcontentloaded')
    page.wait_for_function('painted.size===7')
    page.wait_for_function('!document.querySelector(".ink-flow,.ink-wait")')
    assert page.locator('.frontArt img').evaluate("e=>e.complete&&e.naturalWidth>0&&getComputedStyle(e).opacity==='1'")
    assert page.locator('.artLink').get_attribute('href').endswith('/interests/dance/')
    print('All seven home illustrations painted and restored.',flush=True)
    page.click('.ink-invite')
    ready(page)
    page.locator(control('time')).press('Home')
    sketch=fingerprint(page)
    page.locator(control('time')).press('End')
    final=fingerprint(page)
    assert sketch!=final
    page.click(control('play'))
    page.wait_for_function('Number(document.querySelector("#ink-book [data-id=time]").value)>80')
    page.click(control('play'))
    frozen=fingerprint(page)
    page.wait_for_timeout(200)
    assert frozen not in (final,sketch) and frozen==fingerprint(page)
    print('Scrubbing and pause passed.',flush=True)
    audit(page)
    page.click(control('mode'))
    assert sketch==fingerprint(page)
    page.locator('.ink-hand').press('Space')
    changed=fingerprint(page)
    assert sketch!=changed
    page.click(control('undo'))
    assert sketch==fingerprint(page)
    page.locator('.ink-hand').press('Shift+ArrowUp')
    with page.expect_download() as pending:
        page.click(control('save'))
    output=pending.value
    assert output.suggested_filename=='Sreevidya-backwaters.png'
    assert output.path().read_bytes()[:8]==b'\x89PNG\r\n\x1a\n'
    page.click(control('clear'))
    assert sketch==fingerprint(page)
    audit(page)
    print('Keyboard and export passed.',flush=True)
    page.keyboard.press('Escape')
    page.wait_for_selector('dialog#ink-book',state='hidden')
    assert page.url==base
    assert page.locator('.ink-invite:focus').count()
    page.go_forward()
    ready(page)
    assert not page.evaluate("performance.getEntriesByType('resource').some(r=>r.name.includes('in-ink.mp4'))")
    page.click(control('film'))
    page.wait_for_function("document.querySelector('#ink-cinema video').currentTime>0")
    assert page.evaluate("Math.abs(document.querySelector('#ink-cinema video').duration-30)<0.04")
    page.click('#ink-cinema button')
    page.wait_for_selector('#ink-cinema',state='detached')
    page.click(control('close'))
    page.wait_for_selector('dialog#ink-book',state='hidden')
    print('Keyboard, playback, scrub, PNG, focus and history passed.',flush=True)
    for name in ['research','projects','teaching','about']:
        page.goto(base+name+'/',wait_until='domcontentloaded')
        page.locator('.vignette').scroll_into_view_if_needed()
        page.wait_for_function("[...painted].some(a=>a.matches('.vignette span'))")
        assert page.locator('.vignette').get_attribute('href').startswith(PREFIX+'interests/')
        for w in (1366,390,320):
            page.set_viewport_size(dict(width=w,height=844))
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(name,w)
        page.set_viewport_size(dict(width=1366,height=820))
    print('All four academic illustrations painted.',flush=True)
    page.close()
    page=browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    watch(page)
    page.goto(base+'?ink=succulents',wait_until='domcontentloaded')
    ready(page)
    assert page.inner_text('#ink-name')=='A spiral of leaves'
    page.tap(control('mode'))
    blank=fingerprint(page)
    area=page.locator('.ink-hand').bounding_box()
    page.touchscreen.tap(area['x']+area['width']/2,area['y']+area['height']/2)
    dab=fingerprint(page)
    assert dab!=blank
    for i in range(11):
        page.tap(control('right'))
        ready(page)
        assert page.inner_text(control('count')).startswith(str((i+5)%11+1).zfill(2))
    assert fingerprint(page)==dab
    page.tap(control('mode'))
    for w,h in [(320,568),(375,667),(660,720),(768,1024),(844,390),(390,844)]:
        page.set_viewport_size(dict(width=w,height=h))
        size=page.locator('#ink-book').evaluate('d=>[d.scrollWidth,d.clientWidth,d.scrollHeight,d.clientHeight]')
        assert size[0]<=size[1]+1 and size[2]<=size[3]+1,(w,h,size)
    page.tap(control('close'))
    page.wait_for_selector('#ink-book',state='hidden')
    assert page.url==base
    print('Touch painting, all eleven page turns and six display sizes passed.',flush=True)
    page.close()
    page=browser.new_page()
    watch(page)
    page.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null")
    page.goto(base+'interests/reading/')
    assert page.locator('.keepsake').count()==7 and page.locator('.ink-invite').count()==0
    assert 'objects.webp' in page.locator('.keepsake').first.evaluate("e=>getComputedStyle(e).backgroundImage")
    page.close()
    page=browser.new_page(java_script_enabled=False)
    watch(page)
    page.goto(base)
    assert page.locator('.frontArt img').is_visible()
    assert page.locator('.interest').count()==6
    browser.close()
assert not faults,faults
print('Static fallbacks passed. No page or audit errors.')
