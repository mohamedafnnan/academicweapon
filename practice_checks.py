"""Play a short phrase, share a rhythm, and grow a reading garden."""
import os
from playwright.sync_api import sync_playwright
from project import PREFIX

base = os.getenv('PORTFOLIO_URL', 'http://127.0.0.1:' + os.getenv('PORT', '3000') + PREFIX)
errors = []


def exercise(browser, mobile):
    width, height = (390, 844) if mobile else (1366, 768)
    page = browser.new_page(viewport=dict(width=width, height=height),
                            has_touch=mobile, is_mobile=mobile, reduced_motion='reduce')
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
    page.set_default_timeout(30000)
    use = page.tap if mobile else page.click
    page.goto(base, wait_until='domcontentloaded')
    page.wait_for_selector('#audio')
    assert page.get_attribute('#audio', 'aria-pressed') == 'false'
    assert page.locator('#nav a[data-swara]').count() == 7
    if not mobile:
        page.locator('#nav a[data-swara=Ma]').hover()
        assert not page.evaluate("sessionStorage.getItem('sp:tune')")
    use('#audio')
    page.wait_for_selector('#audio[aria-pressed=true]')
    if mobile:
        use('.menu')
        page.wait_for_selector('.menuStrings button')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        for i in (0, 2, 4):
            use(f'.menuStrings button[data-key="{i}"]')
        page.screenshot(path="review/Plucked-menu.png")
        use('.menuStrings a')
    else:
        for note in ['Sa', 'Ga', 'Pa']:
            page.locator(f'#nav a[data-swara="{note}"]').hover()
        page.wait_for_selector('.interest[href*="/music/"]:has-text("Play your tune")')
        use('.interest[href*="/music/"]')
    page.wait_for_selector('.cy-key')
    print(width, page.inner_text('.cy-tip'),flush=True)
    assert page.inner_text('.cy-tip').endswith('Sa Ga Pa'), page.inner_text('.cy-tip')
    use('.cy-play')
    page.wait_for_selector('.cy-key.cy-on')
    use('.cy-reset')
    assert page.inner_text('.cy-play') == 'Play scale'
    print(width, 'navigation tune and replay passed', flush=True)

    page.goto(base + '#verandah', wait_until='domcontentloaded')
    page.wait_for_selector('#fieldbook.bound')
    use('[aria-label="Accent beat 3"]')
    use('[data-site=verandah] .marginLink')
    page.wait_for_selector('.cy-beat')
    assert page.locator('.cy-beat').nth(2).get_attribute('aria-pressed') == 'true'
    page.locator('.cy-beat').nth(3).click()
    page.goto(base + '#trellis', wait_until='domcontentloaded')
    page.wait_for_selector('[data-site=trellis][aria-current=step] .touchLens')
    assert page.locator('.footfall[aria-pressed=true]').count() == 5
    for place, portion, value in [('trellis', .88, '10'), ('workbench', .5, '5')]:
        lens = page.locator(f'[data-site={place}][aria-current] .touchLens')
        page.wait_for_function("""place=>document.querySelector('[data-site='+place+'][aria-current] .scenePlate')?.style.opacity==='1'""", arg=place)
        box = lens.bounding_box()
        activate = page.touchscreen.tap if mobile else page.mouse.click
        activate(box['x'] + portion*box['width'], box['y'] + .5*box['height'])
        assert page.input_value('[data-site=trellis] input') == value
        assert page.input_value('[data-site=workbench] input') == value
        if place == 'trellis':
            use('#downstream')
    print(width, 'two-way rhythm transfer and interactive lenses passed', flush=True)

    page.goto(base + '?paper=quadruped-robot', wait_until='domcontentloaded')
    page.wait_for_selector('#reader[open] .mentor summary')
    use('.mentor summary')
    page.locator('.mentorOptions button').first.click()
    answer = page.inner_text('#mentorReply')
    page.locator('.mentorOptions button').last.click()
    assert answer and answer != page.inner_text('#mentorReply')
    use('#readerSave')
    use('#readerNext')
    use('#readerSave')
    use('#readerGarden')
    assert page.locator('.potShelf .paperPlant').count() == 2
    assert page.evaluate("document.querySelector('#reader').scrollWidth <= document.querySelector('#reader').clientWidth")
    page.goto(base + '?garden=1', wait_until='domcontentloaded')
    page.wait_for_selector('.potShelf .paperPlant')
    assert page.locator('.potShelf .paperPlant').count() == 2
    page.locator('.potShelf button').first.click()
    assert 'quadruped-robot' in page.url
    print(width, 'feedback, saving, garden and paper reopening passed', flush=True)
    page.close()


if __name__ == '__main__':
    os.makedirs('review',exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--disable-webgl'])
        for mobile in (False, True):
            exercise(browser, mobile)
        browser.close()
    assert not errors, errors
