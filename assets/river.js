import "./cover-map.js";
import {accents,landscape} from './riverside.js';
import {getAccents,setAccents} from './swara.js';
import {paint} from './ink-engine.js';

const book=document.querySelector('#fieldbook');
const get=s=>book.querySelector(s),all=s=>[...book.querySelectorAll(s)];
const stops=all('[data-stop]'),panels=all('.leafScene'),marks=all('.bookMark'),fold=get('.fold');
const stretch=matchMedia('(min-height:546px)');
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=t=>t*t*(3-2*t);
const graph=get('.backwater'),plateIDs=[10,8,9,7],figures=all('.scenePlate'),lines=all('.datum');
const handwriting=all('.movingInk');
const force=all('.grasp input'),switches=all('.traceSwitch button');
const beats=all('.footfall'),perform=get('#perform');
let mask=getAccents();
function showPattern(){
 beats.forEach((b,i)=>b.setAttribute('aria-pressed',mask[i]));
}
showPattern();
addEventListener('pageshow',e=>{
 if(e.persisted){mask=getAccents();showPattern();changes()}
});
const labels=['Eight beats in a cycle','Grip force on a gourd','Voltage across a sensor','A trace on the screen'];
const buttonPath=perform.querySelector('path'),playSign=buttonPath.getAttribute('d');
let page=-1,active=false,request=0,previous=-1,position=0,nextUpdate=0,settle;
let load=4,input=0,music,begin=null,ink=false;
const sheets=all('.washSheet');
const paintJobs=new Map();

landscape(graph);
for(const [i,layer] of handwriting.entries())layer.innerHTML=accents[i];
const wire=get('.waterLine'),flash=get('.waterPulse'),green=get('#greenLine');
const staff=get('.staff path'),staffLength=staff.getTotalLength(),notes=all('.swaras path');
const rings=all('.resonance ellipse'),lamp=get('.wicks'),boat=get('.riceBoat'),birds=get('.riverBirds');
const penTip=get('.phosphor'),meter=get('.meterFlow path');
const switchPath=get('#greenBlur');
const detail=get('.ringLight');
const path=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n)).join(' ');

// One signal drives the shoreline and the instrument. Accent positions
// persist between the verandah and scope. The gripper and the voltmeter
// share a single idealised transducer with a sensitivity of 0.5 V/N.
function wave(mode,t){
 if(mode===0){
   const beat=t*8,dt=beat%1;
   const strength=mask[Math.floor(beat)%8]?1:.35;
   return strength*Math.exp(-dt*3.3)*(Math.sin(21*dt)+.29*Math.sin(38*dt));
 }
 if(mode===1)return load*.085*(ease(clamp((t-.06)*5))-ease(clamp((t-.71)*5)));
 const z=t*3%1-.375,b=(shift,f)=>Math.exp(-(((z-shift)/f)**2));
 return .12*b(-.17,.035)-.21*b(-.04,.019)+b(0,.021)-.27*b(.049,.019)+.24*b(.211,.057);
}
function changes(){
  const m=page>2?input:page<1?0:1;
  const signal=path(470,t=>'L'+(534+t*533).toFixed(1)+' '+(57-34*wave(m,t)).toFixed(1));
  const d='M0 140Q280 153 376 114C446 86 439 39 534 57'+signal+' C1195 55 1156 174 1458 124T1610 132';
  for(const p of [wire,flash])p.setAttribute('d',d);
  const trace=path(233,t=>(t?'L':'M')+(2+88*t).toFixed(2)+' '+(38-wave(input,t)*26).toFixed(2));
  for(const p of [green,switchPath])p.setAttribute('d',trace);
  get('#paperTrace').setAttribute('d',path(220,t=>(t?'L':'M')+(103+99*t).toFixed(1)+' '+(243+21*t-9*wave(input,t)).toFixed(1)));
  lines[3].textContent=[mask.filter(Boolean).length+' accented beats out of eight','Peak force of '+load+' N','Simulated heartbeat at 72 bpm'][input];
}
function grip(value) {
  load=Number(value);
  for(const s of force){
    s.value=load;
    s.nextElementSibling.value=load+' N';
  }
  const volts=(load*.5).toFixed(2);
  lines[2].textContent='Simulated output   ·   '+volts+' V';
  get('.volts').textContent=volts+' V';
  get('.lcd').textContent=volts;
  get('.pointerArm').setAttribute('transform','rotate('+(-66+13.2*load)+')');
  get('[data-site=trellis] .numbered').textContent=load+' N';
  const x=load===0?23:12-.34*load;
  for(const [i,grip] of all('.jaws>g').entries())grip.setAttribute('transform','scale('+(i?-1:1)+' 1) translate('+(-x)+' 0)');
  get('#magnified').setAttribute('transform','scale('+(1-.023*load)+' 1)');
  changes();
}
for(const s of force)s.oninput=()=>grip(s.value);
grip(load);

// The circular insets on both paintings are alternate handles for the
// same instrument. Keep the two native range inputs for key navigation.
for(const [i,g] of [get('.jaws'),get('.pointerArm')].entries()){
 const lens=g.closest('.movingInk');
 const spot=document.createElementNS(lens.namespaceURI,'circle');
 const [cx,cy]=i?[408,241]:[69,245];
 spot.setAttribute('cx',cx);
 spot.setAttribute('cy',cy);
 spot.setAttribute('r',61);
 spot.setAttribute('class','touchLens');
 lens.append(spot);
 function adjust(e){
   const frame=spot.getBoundingClientRect();
   const relative=(e.clientX-frame.left)/frame.width;
   grip(Math.round(20*clamp((relative-.12)/.76))/2);
 }
 spot.onpointerdown=e=>{
   if(e.button!==0)return;
   spot.setPointerCapture(e.pointerId);
   adjust(e);
 };
 spot.onpointermove=e=>{if(spot.hasPointerCapture(e.pointerId))adjust(e)};
}
switches.forEach((b,i)=>b.onclick=()=>{
  input=i;
  switches.forEach((tab,j)=>tab.setAttribute('aria-pressed',i===j));
  changes();
});

// Bright, inharmonic partials give each accent a short brass tail.
function strike(n,accent) {
 if(!window.AudioContext)return;
 music??=new AudioContext();
 if(music.state==='suspended')music.resume().catch(()=>{});
 const t=music.currentTime;
 for(const [k,ratio] of [1,1.525,2.73,4.25].entries()){
   const oscillator=music.createOscillator(),envelope=music.createGain();
   oscillator.frequency.value=ratio*(630+17*n);
   oscillator.connect(envelope);envelope.connect(music.destination);
   envelope.gain.setValueAtTime(.0001,t);
   envelope.gain.exponentialRampToValueAtTime((accent?.105:.034)/(1+k*.67),t+.008);
   envelope.gain.exponentialRampToValueAtTime(.0001,t+.58-k*.049);
   oscillator.start(t);oscillator.stop(t+.62);
 }
}
let beatTime=-999,which=0,played=-1;
function hit(i){
 which=i;beatTime=performance.now();
 strike(i,mask[i]);
 beats.forEach((b,j)=>b.classList.toggle('isBeat',j===i));
}
beats.forEach((b,i)=>b.onclick=()=>{
 mask[i]=!mask[i];
 setAccents(mask);
 b.setAttribute('aria-pressed',mask[i]);
 changes();hit(i);
});
function stop(){
 begin=null;played=-1;
 perform.title='Play one cycle';perform.setAttribute('aria-label',perform.title);
 buttonPath.setAttribute('d',playSign);
 beats.forEach(b=>b.classList.remove('isBeat'));
}
perform.onclick=()=>{
 if(begin!==null){stop();return}
 begin=performance.now();played=0;
 hit(0);
 perform.title='Stop cycle';perform.setAttribute('aria-label',perform.title);
 buttonPath.setAttribute('d','M5 4h5v16H5zM14 4h5v16h-5z');
 wake();
};

// Keep only four moderate-resolution sheets. The ink engine runs its
// absorption simulation in the same worker as the cover and sketchbook.
function loadPlate(i){
 if(i<0||i>3||paintJobs.has(i))return;
 const el=sheets[i];
 const job={picture:null,last:-1};
 paintJobs.set(i,job);
 paint(plateIDs[i],Math.ceil(Math.min(768,Math.max(390,el.offsetWidth*devicePixelRatio)))).then(art=>{
   art.canvas.setAttribute('aria-hidden','true');
   job.picture=art;
   if(active){ink=true;wake()}
 }).catch(()=>{}); // original sprite still in place
}
function pigment(i,value){
 const job=paintJobs.get(i);
 if(!job?.picture)return;
 const t=Math.round(value*112);
 if(job.last===t)return;
 job.last=t;
 if(t>=112){
   sheets[i].style.backgroundImage='';
   job.picture.canvas.remove();
 }else{
   job.picture.frame(t/112);
   if(!job.picture.canvas.isConnected){
     sheets[i].append(job.picture.canvas);
     sheets[i].style.backgroundImage='none';
   }
 }
}
function turn(next) {
 if(page===next)return;
 if(page===0)stop();
 page=next;
 for(const [k,section] of panels.entries()){
   section.inert=k!==page;
   if(k===page){
     stops[k].setAttribute('aria-current','step');
     section.setAttribute('aria-current','step');
   }else{
     stops[k].removeAttribute('aria-current');
     section.removeAttribute('aria-current');
   }
 }
 get('.legendText').textContent=labels[page];
 get('#upstream').setAttribute('aria-label',page?'Previous scene':'Back to interests');
 get('#downstream').setAttribute('aria-label',page===3?'Continue to the ECG recorder':'Next scene');
 changes();
}
function progress(t){
 if(t===previous&&!ink)return;
 ink=false;
 previous=t;
 const next=Math.max(0,Math.round(t));
 turn(next);
 if(active){loadPlate(next);loadPlate(next+1)}
 for(const [i,el] of panels.entries()){
   const delta=i-Math.max(0,t),d=Math.abs(delta);
   const visible=d<.71;
   el.style.visibility=visible?'visible':'hidden';
   if(!visible)continue;
   const phase=ease(clamp((d-.13)/.58));
   const direction=Math.sign(delta);
   const art=figures[i],writing=el.firstElementChild;
   art.style.transform='translate3d('+(direction*phase*78)+'%,0,0)';
   art.style.opacity=1-phase*.96;
   writing.style.opacity=1-ease(clamp((d-.29)/.33));
   writing.style.transform='translateY('+(direction*phase*68)+'px)';
   handwriting[i].style.opacity=clamp(1-phase*3);
   const reveal=i===0&&t<0?clamp(1+t*1.35):1-ease(clamp((d-.055)/.58));
   pigment(i,reveal);
 }
}
function measure(){
 if(!stretch.matches)return;
 const rect=book.getBoundingClientRect();
 position=Math.min(3,Math.max(-1,-rect.top*3/(rect.height-fold.clientHeight)));
 target=position;
 wake();
 // Restore legibility when a trackpad stops between consecutive openings.
 clearTimeout(settle);
 settle=setTimeout(()=>{
   if(!active||position<=0)return;
   target=Math.round(position);wake();
 },200);
}
function go(index){
 if(index<0||index>3){
   document.getElementById(index<0?'interests':'horizon').scrollIntoView({behavior:'smooth'});
   return;
 }
 history.replaceState(history.state,'',location.pathname+location.search+'#'+marks[index].id);
 if(stretch.matches){
   marks[index].scrollIntoView({block:'start',behavior:'smooth'});
 }else{
   position=target=index;progress(index);book.scrollIntoView({block:'center'});
 }
}
get('#upstream').onclick=()=>go(page-1);
get('#downstream').onclick=()=>go(page+1);
stops.forEach((link,i)=>link.onclick=e=>{
 if(e.ctrlKey||e.altKey||e.shiftKey||e.metaKey)return;
 e.preventDefault();go(i);
});
function jump(){
 const i=marks.findIndex(m=>location.hash==='#'+m.id);
 if(i<0)return;
 if(stretch.matches)marks[i].scrollIntoView({behavior:'instant'});
 else{position=target=i;book.scrollIntoView({behavior:'instant'})}
 progress(i);
}

function live(t){
 request=0;
 if(!active||document.hidden||document.querySelector('dialog[open]'))return;
 if(t<nextUpdate){wake();return}
 nextUpdate=t+33;
 if(target!==previous||ink){
   const diff=target-previous;
   progress(Math.abs(diff)<.009||Math.abs(diff)>1.65?target:previous+diff*.37);
 }
 if(page===0){
   if(begin!==null){
     const n=Math.floor((t-begin)*88/60000);
     if(n>=8)stop();
     else if(n>played){played=n;hit(n)}
   }
   const moving=begin!==null?Math.max(0,(t-begin)*88/60000):t/880;
   if(t-beatTime>650&&begin===null)beats[which].classList.remove('isBeat');
   const u=t-beatTime<650?which:Math.floor(moving)%8;
   const x=92+u*9+(u>3?4:0);
   const amp=t-beatTime<650?1-clamp((t-beatTime)/650):.58*(1-moving%1);
   detail.setAttribute('transform','translate('+x+' 254) scale('+amp+')');
   for(const [i,e] of rings.entries()){
     const q=(1-amp+i/3)%1;
     e.setAttribute('transform','translate('+x+' 254) scale('+(.35+q*1.65)+')');
     e.style.opacity=(1-q)*.72;
   }
   for(const [i,note] of notes.entries()){
     const offset=(i/5+t/7700)%1;
     const p=staff.getPointAtLength(offset*staffLength);
     note.setAttribute('transform','translate('+p.x+' '+(p.y+4)+') scale('+Math.sin(Math.PI*offset)+')');
   }
   lamp.style.opacity=.76+.23*Math.sin(t*.016);
 }else if(page===2)meter.setAttribute('stroke-dashoffset',-t*.00047);
 else if(page===3){
   const period=[8*60000/88,3600,2500][input];
   const u=(t%period)/period;
   penTip.setAttribute('cx',2+u*88);penTip.setAttribute('cy',38-wave(input,u)*26);
   get('.led').style.opacity=.4+.55*Math.abs(wave(input,u));
 }
 birds.setAttribute('transform','translate('+(350+880*((t/52000)%1))+' '+(30+10*Math.sin(t/1150))+')');
 boat.setAttribute('transform','translate('+(224-95*clamp(position/3)-20*Math.cos(t*.0004))+' '+(127+Math.cos(t*.0016)*1.2)+')');
 flash.style.strokeDashoffset=-(t/7100%1);
 wake();
}
let target=0;
function wake(){
 if(!request&&active&&!document.hidden)request=requestAnimationFrame(live);
}
function prepare(){
 book.classList.add('bound');
 for(const item of all('[hidden]'))item.hidden=false;
 progress(0);
 new IntersectionObserver(([entry])=>{
   active=entry.isIntersecting;
   if(active){ink=true;measure();wake()}else stop();
 },{rootMargin:'0px'}).observe(book);
 addEventListener('resize',()=>{
   if(stretch.matches)measure();
   else{position=target=Math.round(clamp(position/3)*3);progress(target)}
 });
 addEventListener('scroll',measure,{passive:true});
 addEventListener('hashchange',jump);
 new MutationObserver(()=>{if(document.querySelector('dialog[open]'))stop();else wake()}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else wake()});
 measure();jump();
}
if('IntersectionObserver' in window)prepare();
