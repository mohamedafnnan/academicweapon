"""Render the six illustrated scenes and the original score at 30 fps."""
import base64
import os
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright

tools = Path(__file__).resolve().parent
out = tools.parent / 'review'
out.mkdir(exist_ok=True)
score = tools.parent / 'assets' / 'drift.mp3'
url = 'http://127.0.0.1:' + os.getenv('PORT','3000') + '/academicweapon/'
master = out / 'Sreevidya-in-ink.mp4'
ffmpeg = ['ffmpeg','-nostdin','-loglevel','error','-y']
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-gpu'])
    page = browser.new_page(viewport={'width':1280,'height':720})
    page.route(url, lambda route:route.fulfill(body='<!doctype html>',content_type='text/html'))
    page.goto(url)
    page.evaluate((tools/'ink-film.js').read_text())
    command = ffmpeg + [
        '-r','30','-f','image2pipe','-vcodec','mjpeg','-threads','1','-i','-','-i',str(score),
        '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
        '-af','rubberband=tempo=0.8:transients=crisp:window=long,apad,atrim=duration=30,afade=t=out:st=29.65:d=0.35',
        '-c:v','libx264','-preset','veryfast','-crf','15','-threads','2','-pix_fmt','yuv420p',
        '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
        '-c:a','aac','-b:a','192k','-movflags','+faststart',
        '-metadata','title=Sreevidya in ink','-t','30',str(master)]
    with subprocess.Popen(command,stdin=subprocess.PIPE) as encoder:
        for i in range(900):
            frame = page.evaluate('time => window.frame(time)', i / 30 * .8)
            encoder.stdin.write(base64.b64decode(frame))
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('Unable to encode the master')
    browser.close()
subprocess.run(ffmpeg+['-i',str(master),'-c:v','libx264','-threads','2','-preset','fast',
               '-crf','23','-pix_fmt','yuv420p','-c:a','copy','-t','30',
               '-movflags','+faststart',str(out/'in-ink.mp4')],check=True)
