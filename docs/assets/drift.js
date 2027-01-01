const projectBase=new URL('../',import.meta.url).pathname;
// Progress is a reversible function of native scroll. The optional score
// drives the same timeline, with its audio clock as the source of truth.
import {lightfield} from './fieldwork.js';
import {smooth,clamp} from './constellation.js';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const reel=$('#reel'),intro=$('#horizon'),box=$('#observatory'),drop=$('#descent'),canvas=$('#lightfield');
const cards=all('.movement'),ids=cards.map(c=>c.id),links=all('[data-jump]'),colors=['#ffbf8b','#93e6df','#f7c3df','#ffd09b','#ffce92'];
const deck=$('#papersStage'),particles=$('#rulers'),track=$('.trackLine div'),more=$('#more');
const songs=all('.cinema'),authored=new Audio(),player=$('#audio'),freeze=$('#freeze');
let W,H,offset,origin,length,last=0,ambient=0,current=-1,pending=0,active=false,visible=false,ready=false,dirty=true;
let stopped=false,rolling=false,prev=-1,lag=0,mx=0,my=0,x=0,y=0,art;

const scorePosition=(v)=>v<=3?-1+.5*(v/3)**2:v<19?(v-5)/4:3.5+.90*smooth(18.43,23.75,v);
function syncButtons(){
 const value=rolling?!authored.muted:player.getAttribute('aria-pressed')==='true';
 const el=$('#score');el.hidden=player.hidden&&!rolling;
 el.setAttribute('aria-pressed',String(value));el.setAttribute('aria-label',el.lastChild.textContent=value?'Sound on':'Sound off');
 stopped=freeze.getAttribute('aria-label')==='Play animation';
 drop.classList.toggle('nightStill',stopped);
 $('#hold').setAttribute('aria-label',stopped?'Play animation':'Pause animation');
 $('#hold path').setAttribute('d',freeze.querySelector('path').getAttribute('d'));
 if(stopped)end();
 update()
}
function end(){
 if(!rolling)return;
 rolling=false;authored.pause();drop.classList.remove('playing');syncButtons();
 for(const e of songs){
  e.setAttribute('aria-pressed','false');e.querySelector('span').textContent='Play film';e.querySelector('b').textContent='24 s';
  e.querySelector('path').setAttribute('d','M6 4v16l13-8z')
 }
 update()
}
async function play(){
 if(rolling){end();return}
 if(stopped)freeze.click();
 if(player.getAttribute('aria-pressed')==='true')player.click();
 rolling=true;drop.classList.add('playing');syncButtons();
 if(!authored.src)authored.src=projectBase+'assets/drift.mp3';
 authored.currentTime=0;
 for(const e of songs){
  e.setAttribute('aria-pressed','true');e.querySelector('span').textContent='Stop film';
  e.querySelector('path').setAttribute('d','M8 5v14M16 5v14')
 }
 history.replaceState(history.state,'',location.pathname+location.search);
 window.scrollTo({top:origin,behavior:'instant'});update();
 try{await authored.play()}catch{end()}
}
function move(i,focal=true,animate=true){
 end();
 const y=i<0?0:i>4?offset+reel.offsetHeight:offset+(i+1)*length/5.4;
 const hash=i<0?'':i>4?'#more':'#'+ids[i];
 history.replaceState(history.state,'',location.pathname+location.search+hash);
 window.scrollTo({top:y,behavior:animate?'smooth':'instant'});
 if(focal){
  const target=i<0?$('#main'):i>=5?more:$('#rise');
  if(target===more||i<0||reel.classList.contains('onstage'))target.focus({preventScroll:true});
  else focusNext=true
 }
 update()
}
let focusNext=false;
function request(){if(!pending&&!document.hidden)pending=requestAnimationFrame(draw)}
function update(){dirty=true;request()}
function resize(){
 const height=intro.offsetHeight;

 drop.style.setProperty('--surface',height+'px');
 W=box.clientWidth;H=box.clientHeight;origin=Math.round(drop.getBoundingClientRect().top+scrollY);offset=origin+height-H;length=reel.offsetHeight-H;
 art.resize(W,H);update()
}
function setLive(v){
 if(active===v)return;
 active=v;reel.classList.toggle('onstage',v);reel.inert=!v;
 intro.inert=v;
 if(v&&focusNext){$('#rise').focus({preventScroll:true});focusNext=false}
}
let settled=0;
function chapter(s,idx){
 // A stopped scroll can land exactly between two chapters. Keep the artwork
 // at that precise point but restore the nearer caption for reading.
 if(!rolling&&Math.abs(s-idx)>.33){
  clearTimeout(settled);
  settled=setTimeout(()=>{
   if(Math.abs(prev-s)>.001||rolling||!active)return;
   const c=cards[idx];
   const rectified=[{opacity:c.style.opacity,transform:c.style.transform},{opacity:1,transform:'none'}];
   c.style.opacity=1;c.style.visibility='visible';c.style.transform='none';
   if(!stopped)c.animate(rectified,{duration:300,easing:'ease-out'})
  },230)
 }
 const prevIdx=current;
 current=idx;drop.style.setProperty('--wash',colors[idx]);
 for(const [i,c]of cards.entries()){
  const dist=Math.min(s,4)-i,opacity=1-smooth(.33,.5,Math.abs(dist));
  c.classList.toggle('active',i===idx);
  c.inert=idx!==i;
  c.style.opacity=opacity;
  c.style.visibility=opacity<.001?'hidden':'visible';
  c.style.transform='translate3d(0,'+(-dist*dist*dist*340)+'px,0)';
  const a=links[i];
  if(i===idx)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')
 }
 $('#rise').setAttribute('aria-label',idx===0?'Back to top':'Previous chapter');
 $('#sink').setAttribute('aria-label',idx===4?'Research index':'Next chapter');
 deck.inert=idx!==4;
 const page=smooth(3.32,3.69,s);
 deck.hidden=page<=0;
 reel.classList.toggle('onPaper',s>=3.55);
 deck.style.setProperty('--sheet',page);
 if(rolling&&s>3.54)document.dispatchEvent(new CustomEvent('leaf-turn',{detail:[0,4,16,18][Math.min(3,Math.floor((s-3.54)*4.1))]}));
 if(idx!==prevIdx){
  if(active)document.dispatchEvent(new CustomEvent('story-note',{detail:idx}))
 }
}
function draw(ms){
 pending=0;
 if(document.hidden||!visible||document.querySelector('dialog[open]'))return;
 if(rolling){
  let now=authored.currentTime;
  const dest=now<3?origin+(offset-origin)*(now/3)+length*(1+scorePosition(now))/5.4:offset+length*(1+scorePosition(now))/5.4;
  window.scrollTo({top:dest,behavior:'instant'});
  for(const e of songs)e.querySelector('b').textContent=Math.ceil(24-now)+' s';
  request()
 }
 const sy=scrollY,unit=clamp((sy-offset)/length),s=unit*5.4-1;
 if(!ready&&sy>origin*.55)prepare();
 if(s!==prev||dirty){
  const paper=intro.classList.contains('etching');
  const opening=paper?smooth(-.67,-.405,s):smooth(-1,-.36,s);
  const leave=paper?smooth(-1,-.811,s):smooth(-.99,-.6,s);
  if(paper){
   intro.dataset.unwind=clamp(s+1);
   
   // A circular aperture opens at the ECG trace and reveals the point cloud.
   const phone=W<=760&&H>W*.97;
   const cx=phone?.5:.718,cy=phone?.38:.53;
   const radius=Math.hypot(W*cx,H*Math.max(cy,1-cy))+2;
   box.style.clipPath=opening===1?'none':'circle('+opening*radius+'px at '+cx*100+'% '+cy*100+'%)';
  }

  intro.style.setProperty('--lift',-leave*95+'px');
  intro.style.setProperty('--gone',1-leave);
  intro.classList.toggle('submerged',opening>=1);
  reel.style.setProperty('--run',paper?Number(opening>0):opening);
  reel.style.setProperty('--hud',paper?smooth(-.49,-.36,s):smooth(-.69,-.5,s));
  setLive(s>=(paper?-.46:-.51));
  const idx=Math.max(0,Math.min(4,Math.round(s)));
  chapter(s,idx);
  track.style.transform='scaleX('+unit+')';
  particles.style.setProperty('--meter',(12+76*unit)+'%');
  prev=s;

 }
 if(s<=-.997||sy>offset+length+H||s<-.68&&intro.classList.contains('etching'))return;
 if(!stopped&&s<3.7)request();
 if(!dirty&&ms-last<31)return;
 const delta=(ms-last)/1000;
 if(delta>.079&&delta<.6&&++lag===8)art.setLite();
 if(!stopped)ambient+=Math.min(.11,delta);
 x+=(mx-x)*.14;y+=(my-y)*.14;
 art.frame(s,ambient,x,y);
 dirty=false;last=ms
}
function prepare(){if(!ready){ready=true;art.prepare().then(update)}}
function deep(event){
 if(event?.oldURL&&new URL(event.oldURL).searchParams.has('paper'))return;
 const i=ids.findIndex(id=>'#'+id===location.hash);
 if(i>=0&&Math.abs(scrollY-(offset+length*(i+1)/5.4))>1)move(i,false,false)
}
function mount(){
 if(!canvas.getContext('2d')||!('IntersectionObserver' in window))return;
 art=lightfield(canvas);
 drop.classList.add('drifting');
 // Native fragment landing positions coincide with the chapter centres.
 for(const [i,c] of cards.entries()){
  const mark=document.createElement('span');mark.className='driftMarker';
  mark.id=c.id;c.removeAttribute('id');
  mark.style.top='calc((100% - var(--port)) * '+((i+1)/5.4)+')';
  reel.append(mark)
 }
 $('#storyName').hidden=canvas.hidden=$('.bridge').hidden=$('.rail').hidden=$('#featureFilm').hidden=false;
 reel.inert=true;
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)update()},{rootMargin:'0px 0px 100%'}).observe($('#main'));
 const ro=new ResizeObserver(resize);ro.observe(intro);ro.observe(box);ro.observe($('.cover'));
 if($('#fieldbook'))ro.observe($('#fieldbook'));
 new MutationObserver(()=>{
  if(document.querySelector('dialog[open]'))end();
  update()
 }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 const buttons=new MutationObserver(syncButtons);
 for(const el of [player,freeze])buttons.observe(el,{attributes:true,attributeFilter:['aria-pressed','aria-label','hidden']});
 $('#hold').onclick=()=>freeze.click();
 $('#score').onclick=()=>{
  if(rolling){authored.muted=!authored.muted;syncButtons()}
  else player.click()
 };
 for(const e of songs)e.onclick=play;
 authored.onended=end;
 for(const evt of ['wheel','touchstart','pointerdown','keydown','touchmove'])addEventListener(evt,e=>{
  if(rolling&&(!e.target.closest?.('.cinema,#score')||e.key==='Escape'||evt==='wheel'||evt==='touchmove'))end()
 },{passive:true});
 for(const [anchor,i] of [[$('#dive'),0],[$('#ascend'),-1],[$('#passage'),5],...links.map((el,j)=>[el,j])]){
  anchor.onclick=e=>{
   if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
   e.preventDefault();move(i,anchor===$('#dive')||i<0||i>4)
  }
 }
 $('#rise').onclick=()=>move(current-1);
 $('#sink').onclick=()=>move(current+1);
 reel.addEventListener('pointermove',e=>{mx=2*e.clientX/W-1;my=2*e.clientY/H-1;if(stopped)update()});
 reel.addEventListener('pointerleave',()=>{mx=my=0});
 addEventListener('scroll',update,{passive:true});
 addEventListener('resize',resize);
 addEventListener('hashchange',deep);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)end();update()});
 resize();deep();syncButtons();
 if(scrollY>=origin)prepare()
}
mount()
