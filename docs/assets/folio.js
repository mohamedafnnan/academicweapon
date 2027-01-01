if(document.querySelector(".frontArt,.keepsake,.vignette"))import("./ink.js");

// Only the selected interest loads its instrument.
const panel=document.querySelector('[data-instrument]');
if(panel){
 const kind=panel.dataset.instrument;
 const garden=kind==='succulents'||kind==='vegetables';
 const draw=garden?(await import('./garden.js')).mountGarden:(await import('./cycle.js')).mountCycle;
 panel.replaceChildren();
 const dispose=draw(panel,kind);
 window.addEventListener('pagehide',e=>{if(!e.persisted)dispose()});
}
const tabs=document.querySelector('.pageTabs');
if(tabs){
 const {plate}=await import('./plates.js');
 const papers=[...document.querySelectorAll('.excerpt')];
 const figures=papers.map(p=>p.querySelector('[data-study]'));
 const pick=i=>{
   for(const [k,article] of papers.entries()){
     article.hidden=k!==i;
     tabs.children[k].setAttribute('aria-pressed',k===i);
   }
   figures[i].animate([{opacity:0,translate:'6px 0'}, {opacity:1,translate:'0 0'}],{duration:310});
 };
 for(const [i,item] of figures.entries()){
   item.innerHTML=plate(item.dataset.study);
   const btn=document.createElement('button');
   btn.textContent=['Leaf','Heart','Voice'][i];
   btn.onclick=()=>{
     pick(i);
     history.replaceState(history.state,'','#'+papers[i].id);
   };
   tabs.append(btn);
 }
 tabs.hidden=false;
 const follow=()=>{
   const i=papers.findIndex(p=>'#'+p.id===location.hash);
   pick(Math.max(0,i));
   if(i!==-1)tabs.scrollIntoView({block:'center',behavior:'instant'});
 };
 follow();
 addEventListener('hashchange',follow);
}
const first=document.querySelector('.question');
if(first){
 const questions=[...document.querySelectorAll('.question')];
 function openQuestion(){
  const selected=questions.find(q=>'#'+q.id===location.hash);
  (selected||first).open=true;
  if(selected)selected.scrollIntoView({block:'center',behavior:'instant'});
 }
 openQuestion();
 addEventListener('hashchange',openQuestion);
 for(const q of questions)q.addEventListener('click',e=>{
   if(e.target.closest('summary'))history.replaceState(history.state,'',q.open?location.pathname:'#'+q.id);
 });
}

const front=document.querySelector('.frontArt');
if(front){
 const svg=front.querySelector('.motes');
 const notes=front.querySelector('#raga');
 const length=notes.getTotalLength();
 const sparks=Array.from({length:8},(_,i)=>{
   const e=document.createElementNS('http://www.w3.org/2000/svg','path');
   e.setAttribute('d',i%3?'M0-12Q2-2 8 0Q2 2 0 12Q-2 2-8 0Q-2-2 0-12':'M-3-9v-20q18 2 13 14q-2-8-10-8v18a8 6 -24 1 1-3-4Z');
   svg.append(e);return e
 });
 const art=document.querySelector('.cover');
 let showing=false,playing=0,marked=false,last=0;
 const step=t=>{
   playing=0;
   if(!showing||document.hidden)return;
   if(t-last<32){start();return}
   last=t;
   const progress=scrollY/art.offsetHeight;
   for(const [i,e] of sparks.entries()){
     const f=(i/8+t/7600+progress*.92)%1;
     const point=notes.getPointAtLength(f*length);
     const size=Math.sin(Math.PI*f);
     e.setAttribute('transform','translate('+(point.x+Math.cos(f*23+i)*21)+' '+point.y+') scale('+size*(marked?1.38:.89)+')');
   }
   playing=requestAnimationFrame(step)
 };
 const start=()=>{if(!playing&&showing)playing=requestAnimationFrame(step)};
 new IntersectionObserver(([entry])=>{showing=entry.isIntersecting;start()}).observe(front);
 front.addEventListener('pointerenter',()=>{marked=true});
 front.addEventListener('pointerleave',()=>{marked=false});
 document.addEventListener('visibilitychange',start)
}
// A vine grows into a trace as the illustrated index leaves the page.
const tendril=document.querySelector('.tendril');
if(tendril){
 const stem=tendril.querySelector('.stem');
 const tip=tendril.querySelector('.bud');
 const leaves=tendril.querySelectorAll('use');
 const size=stem.getTotalLength();
 let queued=false;
 function trace(){
   queued=false;
   const y=tendril.getBoundingClientRect().top;
   const p=Math.max(0,Math.min(1,(1-y/innerHeight)*1.65));
   const head=stem.getPointAtLength(p*size);
   stem.style.strokeDashoffset=1-p;
   tip.setAttribute('transform','translate('+head.x+' '+head.y+')');
   for(const leaf of leaves){
     const at=Number(leaf.dataset.at);
     const scale=Math.max(0,Math.min(1,(p-at)*22));
     leaf.setAttribute('transform','scale('+scale+')');
   }
 }
 function schedule(){
   if(!queued){queued=true;requestAnimationFrame(trace)}
 }
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule);
 trace()
}
