"""Exercise the six illustrated pages and the transition to the research film."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from project import PREFIX
import os

base = os.environ.get('PORTFOLIO_URL', 'http://127.0.0.1:'+os.environ.get('PORT','3000')+PREFIX)
review = Path(__file__).resolve().parent/'review'
review.mkdir(exist_ok=True)
failures = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-webgl'])
    for w,h in [(1366,768),(390,844)]:
        page = browser.new_page(viewport=dict(width=w, height=h),has_touch=w<500,is_mobile=w<500)
        page.on('pageerror',lambda error:failures.append(str(error)))
        page.on('response',lambda r:failures.append((r.status,r.url)) if r.status>=400 else None)
        page.set_default_timeout(30000)
        page.goto(base, wait_until='networkidle')
        page.wait_for_function("document.querySelector('#assembly.ready')")
        page.wait_for_timeout(700)
        assert page.locator('.byline h1').inner_text()=='Dr. Sreevidya P'
        assert page.locator('.cover .interest').count()==6
        page.screenshot(path=review/f'Home-{w}.png')
        page.click('#audio')
        assert page.get_attribute('#audio','aria-pressed')=='true'
        page.locator('.interest').first.focus()
        page.click('#audio')
        page.evaluate("document.querySelector('#interests').scrollIntoView({behavior:'instant'})")
        page.wait_for_function("Number(document.querySelector('.stem').style.strokeDashoffset||1)<1")
        page.wait_for_function("document.querySelectorAll('.interest').length === 6 && [...document.querySelectorAll('.interest')].every(el => el.getAnimations().length === 0)")
        page.screenshot(path=review/f'Interests-{w}.png')
        for i,slug in enumerate(['reading','mentoring','vegetables','succulents','music','dance']):
            page.locator('.interest').nth(i).click()
            page.wait_for_url(base+'interests/'+slug+'/')
            assert page.locator('.interest[aria-current]').count()==1
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),slug
            if slug=='reading':
                for j,key in enumerate(['Leaf','Heart','Voice']):
                    page.get_by_role('button',name=key,exact=True).click()
                    assert page.locator('.excerpt:visible svg').count()==1
                    assert '/publications/' in page.get_attribute('.excerpt:visible a','href')
            elif slug=='mentoring':
                page.locator('.question summary').last.click()
                assert page.locator('.question[open]').count()==1
                assert 'gesture' in page.inner_text('.question[open] h3')
            elif slug=='vegetables':
                slider=page.locator('.garden-plate input')
                slider.press('End')
                assert 'ripe' in page.inner_text('.garden-stage').lower()
                slider.press('Home')
                assert slider.input_value()=='0'
            elif slug=='succulents':
                page.locator('button[data-angle="120"]').click()
                assert page.locator('.garden-plate input').first.input_value()=='120'
                page.get_by_text('Use golden angle').click()
                assert page.locator('.garden-plate input').first.input_value()=='137.5'
            elif slug=='music':
                for j in (2,4,1):
                    page.locator('.cy-key').nth(j).click()
                assert page.inner_text('.cy-play')=='Play phrase'
                page.click('.cy-play')
                page.wait_for_function("document.querySelector('.cy-play').textContent.includes('Play phrase')")
                page.click('.cy-reset')
                assert page.inner_text('.cy-play')=='Play scale'
            else:
                page.click('.cy-play')
                page.wait_for_function("document.querySelector('.cy-gesture').textContent!=='Clap'")
                page.click('.cy-play')
                page.locator('.cy-tempo input').press('End')
                assert '160' in page.inner_text('.cy-speed')
                page.click('.cy-reset')
                page.screenshot(path=review/f'Dance-{w}.png')
        page.click('.allLoves')
        page.wait_for_url(base+'#interests')
        page.wait_for_selector('#assembly.ready')
        print(w, 'All six activities and return navigation passed.',flush=True)
        page.close()
    browser.close()
assert not failures, failures
