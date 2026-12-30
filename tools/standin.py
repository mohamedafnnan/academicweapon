"""Capture the complete recorder as a local fallback, using the live orthographic projection."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, sys
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    t=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=2)
    t.goto('http://127.0.0.1:'+str(int(sys.argv[1]))+'/academicweapon/#horizon',wait_until='networkidle')
    t.wait_for_selector('#assembly.ready')
    t.evaluate("document.querySelector('#assembly').dataset.clean=''")
    t.wait_for_timeout(240)
    blob=t.locator('#device').evaluate("e=>e.toDataURL('image/webp',.96)")
    assert blob.startswith('data:image/webp;base64,')
    (Path(__file__).resolve().parent.parent/'assets'/'recorder.webp').write_bytes(base64.b64decode(blob.split(',')[1]))
    b.close()
