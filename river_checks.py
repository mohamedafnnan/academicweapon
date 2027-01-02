"""Exercise the illustrated fieldbook with a keyboard, mouse and touch."""
import os
from playwright.sync_api import sync_playwright
from project import PREFIX

base = os.getenv('PORTFOLIO_URL', 'http://127.0.0.1:' + os.getenv('PORT', '3000') + PREFIX)
scenes = ('verandah', 'trellis', 'workbench', 'oscilloscope')
faults = []


def layout(page):
    """Check all four leaves, even the ones currently under the top sheet."""
    result = page.evaluate("""() => {
        const rect = node => node.getBoundingClientRect();
        const book = document.querySelector('#fieldbook');
        const bounds = rect(book.querySelector('.fold'));
        const top = rect(book.querySelector('.routeTop')).bottom;
        const bottom = rect(book.querySelector('.shore')).top;
        const problems = [];
        if (document.documentElement.scrollWidth > innerWidth+1) problems.push('horizontal overflow');
        for (const leaf of book.querySelectorAll('.leafScene')) {
            const copy = leaf.querySelector('.entryText'), ink = rect(leaf.querySelector('.scenePlate'));
            // The animation translates the text when turning a page.
            const offset = new DOMMatrix(getComputedStyle(copy).transform).m42;
            const text = rect(copy);
            const e = leaf.dataset.site;
            if (text.top-offset < top-2 || text.bottom-offset > bottom+2) problems.push(e+' text');
            if (ink.top < top-2 || ink.bottom > bottom+2) problems.push(e+' image');
            if (text.left < bounds.left-1 || text.right > bounds.right+1 ||
                copy.scrollWidth > copy.clientWidth+1) problems.push(e+' width');
        }
        return problems;
    }""")
    if result:
        faults.append((page.viewport_size, result))
        print('Layout issues', page.viewport_size, result, flush=True)


def scene(page, name):
    """Wait for the active controls, rather than guessing the scroll duration."""
    page.wait_for_function("""key=>{
        const active=document.querySelector('#fieldbook .leafScene[aria-current=step]');
        const link=document.querySelector('#fieldbook [data-stop][aria-current=step]');
        return active && active.dataset.site===key && !active.inert &&
            link && link.hash==='#'+key &&
            getComputedStyle(active.querySelector('.entryText')).opacity==='1' &&
            getComputedStyle(active.querySelector('.scenePlate')).opacity==='1';
    }""", arg=name)
    assert page.locator('#fieldbook .leafScene[inert]').count() == 3
    leaf = page.locator('#fieldbook .leafScene[aria-current=step]')
    assert leaf.get_by_role('heading', level=2).count() == 1
    assert leaf.get_by_role('img').get_attribute('aria-label')
    assert leaf.get_by_role('link').get_attribute('href')
    assert leaf.evaluate("""el => [...el.querySelectorAll('button, input, a')].every(node => {
        const box=node.getBoundingClientRect();
        const hit=document.elementFromPoint(box.left+box.width/2, box.top+box.height/2);
        return node.contains(hit) && !node.disabled && (node.ariaLabel || node.innerText.trim());
    })"""), (name, page.viewport_size, 'inaccessible control')


def visit(browser, mobile):
    page = browser.new_page(viewport=dict(width=390, height=844) if mobile else dict(width=1366, height=768),
                            has_touch=mobile, is_mobile=mobile, reduced_motion='reduce')
    page.set_default_timeout(30000)
    page.on('pageerror', lambda e: faults.append(str(e)))
    page.on('response', lambda r: faults.append((r.status, r.url)) if r.status >= 400 else None)
    page.goto(base, wait_until='domcontentloaded')
    page.wait_for_selector('#fieldbook.bound')
    page.evaluate('document.fonts.ready')
    activate = page.tap if mobile else page.click
    if not mobile:
        # The cover and its illustrated links must work before entering the book.
        page.locator('.interest').first.hover()
        page.wait_for_selector('.loupe.inView')
        assert page.locator('.interest.chosen').count() == 1
        page.locator('.goByBoat').press('Enter')
    else:
        activate('.goByBoat')
    page.wait_for_function("Math.abs(document.querySelector('.fold').getBoundingClientRect().top)<2")
    scene(page, 'verandah')
    layout(page)
    assert page.locator('.footfall').count() == 8
    assert page.locator('.footfall[aria-pressed=true]').count() == 3
    wave = lambda: page.get_attribute('#greenLine', 'd')
    before = wave()
    beat = page.get_by_role('button', name='Accent beat 2')
    if mobile:
        beat.tap()
    else:
        beat.press('Space')
    assert beat.get_attribute('aria-pressed') == 'true'
    accented = wave()
    assert accented != before
    activate('#perform')
    assert page.get_attribute('#perform', 'aria-label') == 'Stop cycle'
    page.wait_for_selector('.footfall.isBeat:not(:nth-child(2))')
    activate('#perform')
    assert page.get_attribute('#perform', 'aria-label') == 'Play one cycle'
    activate('#downstream')
    scene(page, 'trellis')
    garden = page.get_by_role('slider', name='Grip force in newtons')
    jaws = page.locator('.jaws > g').first
    old = jaws.get_attribute('transform')
    garden.press('End')
    assert garden.input_value() == '10'
    assert jaws.get_attribute('transform') != old
    assert page.inner_text('[data-site=trellis] output') == '10 N'
    activate('[data-stop="2"]')
    scene(page, 'workbench')
    meter = page.get_by_role('slider', name='Sensor input in newtons')
    assert meter.input_value() == '10'
    assert page.text_content('.lcd') == '5.00'
    meter.press('ArrowLeft')
    assert page.text_content('.volts') == '4.75 V'
    assert page.input_value('[data-site=trellis] input') == '9.5'
    activate('#downstream')
    scene(page, 'oscilloscope')
    assert wave() == accented
    status = '[data-site=oscilloscope] .datum'
    assert '4 of 8 beats accented' in page.inner_text(status)
    activate('.traceSwitch button:text-is("Grip")')
    grip = wave()
    assert '9.5 N' in page.inner_text(status) and grip != accented
    activate('.traceSwitch button:text-is("ECG")')
    assert '72 bpm' in page.inner_text(status) and wave() not in (accented, grip)
    assert page.locator('.traceSwitch button[aria-pressed=true]').count() == 1
    activate('#upstream')
    scene(page, 'workbench')
    assert meter.input_value() == '9.5'
    activate('[data-stop="0"]')
    scene(page, 'verandah')
    assert beat.get_attribute('aria-pressed') == 'true'
    print('Touch' if mobile else 'Desktop', 'passed all scenes, accent and force sharing, and return navigation.', flush=True)

    for width, height in ([(320,568),(375,667),(768,1024),(844,390)] if mobile else
                          [(820,570),(1024,768),(1280,720),(1440,900)]):
        page.set_viewport_size(dict(width=width, height=height))
        page.evaluate("document.getElementById('verandah').scrollIntoView({behavior:'instant'})")
        page.wait_for_timeout(150)
        layout(page)
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--disable-webgl'])
        for mobile in (False, True):
            visit(browser, mobile)
        browser.close()
    assert not faults, faults
    print('Four scenes fit ten viewport sizes. No page or resource errors.')
