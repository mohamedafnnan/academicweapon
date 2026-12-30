"""Confirm the shipped font, readings and room for long paper summaries."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, json
root=Path(__file__).resolve().parent
(root/'review').mkdir(exist_ok=True)
url='http://127.0.0.1:'+os.environ.get('PORT','3000')+'/academicweapon/'
data=json.loads((root/'docs/assets/journey.json').read_text())
assert len(data)==19
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-webgl'])
 t=b.new_page(viewport=dict(width=1440,height=900))
 t.set_default_timeout(22000)
 t.goto(url+'#papers',wait_until='networkidle')
 t.wait_for_selector('#reel.onPaper')
 t.wait_for_selector('#drawing svg')
 t.click('#hold')
 assert t.evaluate("""async()=>{await document.fonts.ready;return [...document.fonts].some(f=>f.family==='Anek'&&f.status==='loaded')}""")
 sizes=[(1440,900),(1280,720),(1024,768),(768,1024),(844,390),(430,932),(390,844),(375,667),(320,568)]
 issues=[]
 for w,h in sizes:
  t.set_viewport_size(dict(width=w,height=h))
  t.wait_for_timeout(150)
  t.evaluate("document.getElementById('papers').scrollIntoView({behavior:'instant'})")
  t.wait_for_timeout(350)
  errors=t.evaluate("""records=>{
    const q=s=>document.querySelector(s),r=s=>q(s).getBoundingClientRect(), problems=[];
    for(const [i,p] of records.entries()){
      q('[data-record-tab="'+i+'"]').click();
      const panel='.movement[data-part="4"]',heading=r(panel+' h2'),flip=r('#flip'),nav=r('.rail'),link=r('#readSelected'),text=r(panel+' p');
      if(q(panel+' p').textContent!==p.intro||q('#leaf strong').textContent!==p.chapter)problems.push(['paper text',i]);
      if(innerWidth<=760&&innerHeight>innerWidth&&heading.top<flip.bottom-1)problems.push(['text overlaps selector',i,Math.round(heading.top-flip.bottom)]);
      if(link.bottom>nav.top+1||link.left<0||r('.movement.active .doSignal').right>innerWidth)problems.push(['action overflow',i]);
      if(r('#leaf strong').right>r('#leaf>.icon').left-1&&r('#leaf strong').bottom>r('#leaf>.icon').top)problems.push(['figure label',i]);
      if(r('#leaf').top<r('.bridge').bottom-2 || flip.bottom>nav.top+2)problems.push(['figure vertical space',i]);
      if(text.width>innerWidth||heading.left<0)problems.push(['width',i]);
    }
    return problems
  }""", data)
  if errors:issues.append((w,h,errors[:8]))
  print(w,h,'checked all figure labels and synopses',len(errors),'issues')
 t.goto(url,wait_until='networkidle')
 t.wait_for_selector('.calloutPart')
 for w,h in sizes:
  t.set_viewport_size(dict(width=w,height=h));t.wait_for_timeout(130)
  r=t.evaluate("""async()=>{await document.fonts.ready;
    const name=document.querySelector('.byline h1'),box=name.getBoundingClientRect(),c=getComputedStyle(name);
    return [c.fontFamily,c.fontWeight,c.fontStretch,Math.round(name.scrollWidth-name.clientWidth),document.documentElement.scrollWidth-innerWidth,Math.round(box.right-innerWidth)]
  }""")
  if not r[0].startswith('Newsreader') or r[3]>4 or r[4]>0 or r[5]>0:issues.append((w,h,r))
 print('Name and font checks for',len(sizes),'viewports.',issues)
 assert not issues,issues
 b.close()
