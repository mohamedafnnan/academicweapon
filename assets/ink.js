import {paint} from './ink-engine.js';

const front=document.querySelector('.frontArt');
const featured=document.querySelector('.foreword .keepsake');
const vignettes=document.querySelectorAll('.vignette');
const entry=()=>new URL(location.href).searchParams.get('ink');
const images=new Map();
const active=new Set();
const ok=!!document.createElement('canvas').getContext('2d');
let player;
let raf=0;

// The original image or CSS sprite remains in place as a permanent fallback.
// The temporary canvas takes its place only after we have a complete sketch.
function mount(target,index,delay,duration) {
  const state={target,index,delay,duration,visible:false};
  images.set(target,state);
  observer.observe(target);
}
function release(state) {
  const {target,picture}=state;
  target.classList.remove('ink-wait','ink-flow');
  picture?.canvas.remove();
  active.delete(state);
  state.picture=null;
  state.done=true;
}
function tick(time) {
  raf=0;
  if(document.hidden||player?.open)return;
  for(const state of active){
    const {last,start,picture,duration}=state;
    if(time<start||time-last<26)continue;
    const f=(time-start)/duration;
    if(f>=1){release(state);continue}
    picture.frame(f);
    state.last=time;
  }
  if(active.size)raf=requestAnimationFrame(tick);
}
function wake(){
  if(!raf&&active.size)raf=requestAnimationFrame(tick);
}
async function enter(state) {
  if(state.busy||state.done||player?.open||entry())return;
  const {target,index,delay}=state;
  const w=target.getBoundingClientRect().width;
  const width=Math.ceil(Math.min(index?480:960,w*Math.min(1.7,devicePixelRatio*1.1)));
  if(w<1)return;
  state.busy=true;
  target.classList.add('ink-wait');
  try{
    const picture=await paint(index,width);
    if(!state.visible||player?.open||state.done){release(state);return}
    picture.frame(0);
    picture.canvas.className='ink-sheet';
    picture.canvas.setAttribute('aria-hidden','true');
    target.prepend(picture.canvas);
    state.picture=picture;
    state.start=performance.now()+delay;
    state.last=-1000;
    target.classList.replace('ink-wait','ink-flow');
    active.add(state);
    wake();
  }catch{
    release(state);
  }
}
const observer=new IntersectionObserver(entries=>{
  for(const record of entries){
    const state=images.get(record.target);
    state.visible=record.isIntersecting&&record.intersectionRatio>=.14;
    if(state.visible)enter(state);
    else if(state.picture)release(state);
  }
},{threshold:[0,.14]});
document.addEventListener('visibilitychange',wake);

const nib='<svg viewBox="0 0 44 40" aria-hidden="true"><path d="M17 22C22 14 34 2 41 1C42 6 29 19 21 25Z" fill="#17453b"/><path d="M16 22L21 26L18 29L13 25Z" fill="#a0712a"/><path d="M13 26Q3 27 7 35Q3 36 1 34C2 40 18 37 18 30Z" fill="#ab3717"/><path d="M8 36Q23 32 42 35Q26 34 10 38Z" fill="#a53719"/></svg>';
async function studio(button,index){
  const {openBook}=await import('./ink-studio.js');
  if(!player)player=openBook(nib,()=>{
    for(const state of images.values())if(state.visible)enter(state);
    wake();
  });
  for(const state of active)release(state);
  player.show(button,index);
}
function invitation(target,index) {
  const button=document.createElement('button');
  button.className='ink-invite';
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-label','Paint along');
  button.innerHTML=nib+'<span>Paint along</span>';
  button.onclick=()=>studio(button,index);
  target.append(button);
  return button;
}
if(ok){
  const book=window.HTMLDialogElement;
  const index=el=>1+Number(el.style.getPropertyValue('--order'));
  if(front){
    mount(front,0,0,4400);
    if(book)invitation(front,0);
  }
  if(featured){
    mount(featured,index(featured),0,2700);
    if(book){
      const holder=document.createElement('div');
      holder.className='ink-pair';
      featured.before(holder);
      holder.append(featured);
      invitation(holder,index(featured));
    }
  }
  for(const stamp of document.querySelectorAll('.sampler .keepsake')){
    mount(stamp,index(stamp),(index(stamp)-1)*190,1980);
  }
  for(const link of vignettes){
    const id=7+Number(link.className.match(/plate(\d+)/)[1]);
    if(book){
      const passage=document.createElement('div');
      passage.className='ink-passage';
      link.before(passage);
      passage.append(link);
      invitation(passage,id);
    }
    mount(link.querySelector('span'),id,0,2750);
  }
  // A direct link opens the requested page of the sketchbook.
  if(book&&entry()&&!new URL(location.href).searchParams.has('paper'))studio(null,entry());
}
