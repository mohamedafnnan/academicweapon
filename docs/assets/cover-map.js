// Each object in the opening plate has a companion in the row below it.
// The leader is actually measured between the two, including after reflow.
const root=document.querySelector('.cover'),art=root.querySelector('.frontArt');
const index=[...root.querySelectorAll('.interest')];
const points=[...art.querySelectorAll('[data-place]')];
const launch=root.querySelector('.goByBoat');
const narrow=matchMedia('(max-width:760px)');
const ring=document.createElement('span');
ring.className='loupe';ring.setAttribute('aria-hidden','true');
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
ring.innerHTML=`<span class="medallion"></span>
  <svg aria-hidden="true" viewBox="-100 -100 200 200" class="wheelRim">
    <circle r="85" stroke="#14654c" fill="none" stroke-width=".8"/>
    <circle r="92" stroke="#a86921" fill="none" stroke-width="2"/>
    ${repeat(32,i=>'<g transform="rotate('+i*11.25+')"><path d="M0-85Q-9-90 0-100Q9-90 0-85" stroke="#613916" stroke-width=".8" fill="'+(i%2?'#b53318':'#155244')+'"/><path d="M0-88Q-4-91 0-96Q4-91 0-88" fill="#f5c263"/><circle r="1.65" cy="-84" fill="#bd8741"/></g>')}
  </svg><i class="platelet"></i>`;
art.append(ring);
const image=ring.querySelector('i');
const threads=document.createElementNS('http://www.w3.org/2000/svg','svg');
threads.setAttribute('aria-hidden','true');
threads.classList.add('thread');
threads.innerHTML='<g fill="none" stroke-linecap="round"><path stroke="#fff2c9" stroke-width="4"/><path stroke="#994421" stroke-width="1.55"/></g><g class="dot" fill="#95401e"><circle r="4"/><circle r="8" stroke="#994421" fill="none"/></g>';
root.append(threads);
const pens=[...threads.querySelectorAll('path')],tip=threads.querySelector('.dot');
const coords=[[24,77],[78,65],[82,39],[22,63],[21,42],[46,76]];
let selected=-1,loop=0,waiting=0;
function dismiss(){
 clearTimeout(waiting);
 cancelAnimationFrame(loop);
 if(index[selected])index[selected].classList.remove('chosen');
 ring.classList.remove('inView');
 threads.style.visibility='hidden';
 selected=-1;
}
dismiss();
function mark(i){
 if(selected===i)return;
 dismiss();
 selected=i;
 if(!index[i]||!art.offsetWidth)return;
 index[i].classList.add('chosen');
 const [left,top]=coords[i];
 ring.style.setProperty('--x',left+'%');
 ring.style.setProperty('--y',top+'%');
 image.style.backgroundPosition=(i%3)*50+'% '+Math.floor(i/3)*100+'%';
 ring.classList.add('inView');
 ring.animate([{scale:.25,opacity:0},{scale:1.04,opacity:1,offset:.8},{scale:1}],{duration:440,easing:'cubic-bezier(.21,.66,.26,1)'});
 if(narrow.matches||art.getBoundingClientRect().bottom<0)return;
 const bounds=root.getBoundingClientRect(),a=art.getBoundingClientRect();
 const from=index[i].querySelector('.keepsake').getBoundingClientRect();
 const sx=from.left-bounds.left+from.width*.5,sy=from.top-bounds.top;
 const ex=a.left-bounds.left+a.width*left/100,ey=a.top-bounds.top+a.height*top/100+ring.offsetHeight*.49;
 const y=a.bottom-bounds.top+8, sign=from.left+from.width*.5<bounds.left+bounds.width*.5?-1:1;
 const mid=ex+sign*Math.min(120,a.width*.12);
 // Go around the sprigs and the title, even when the index wraps.
 const title=root.querySelector('.ornament').getBoundingClientRect();
 const edge=root.querySelectorAll('.ornament svg')[sign===-1?0:1].getBoundingClientRect();
 const elbow=(sign===-1?edge.left:edge.right)-bounds.left+sign*21;
 const low=title.bottom-bounds.top+7,high=Math.min(y,title.top-bounds.top-7);
 const outer=sign<0?Math.min(sx,elbow):Math.max(sx,elbow);
 const corner=Math.min(25,Math.abs(outer-mid)*.25);
 const d=`M${sx} ${sy} C${sx} ${low} ${outer} ${low+6} ${outer} ${low-6}
  C${outer} ${high} ${outer-sign*corner} ${high} ${mid} ${high}
  C${mid-sign*75} ${high} ${ex+sign*61} ${ey+29} ${ex} ${ey}`;
 for(const path of pens)path.setAttribute('d',d);
 threads.style.visibility='visible';
 const len=pens[0].getTotalLength(),start=performance.now();
 function wet(t){
   const f=1-Math.pow(1-Math.max(0,Math.min(1,(t-start)/710)),3);
   const head=pens[0].getPointAtLength(f*len);
   for(const path of pens)path.setAttribute('stroke-dasharray',(f*len)+' '+(len+4));
   tip.setAttribute('transform','translate('+head.x+' '+head.y+')');
   if(f<1)loop=requestAnimationFrame(wet);
 }
 wet(start);
}
function bind(el,i,delay){
 el.addEventListener('pointerenter',e=>{
   if(e.pointerType==='touch')return;
   clearTimeout(waiting);
   waiting=setTimeout(()=>mark(i),delay);
 });
 el.addEventListener('pointerleave',dismiss);
 el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))mark(i)});
 el.addEventListener('blur',dismiss);
}
index.forEach((el,i)=>bind(el,i,85));
for(const p of points){
 const id=Number(p.dataset.place);
 if(id===6)continue;
 bind(p,id,id===5?530:150);
}
function placeBoat(){
 if(narrow.matches)root.querySelector('.bookFront').append(launch);
 else root.querySelector('.frontActions').append(launch);
}
narrow.addEventListener('change',placeBoat);
placeBoat();
addEventListener('resize',dismiss);

// The halo follows the drawn sun. Flecks in the water run in the reverse
// direction to the notes rising from the dancer's outstretched hand.
const foil=art.querySelector('.flourish');
foil.insertAdjacentHTML('afterbegin',`<g transform="translate(720 356)" stroke="#b06d1b" stroke-linecap="round" fill="none">
 <path d="M-249 -22A250 250 0 0 1 106 -227" opacity=".72" stroke-width="1.8"/>
 ${repeat(37,i=>'<g transform="rotate('+(-84+3*i)+')"><path d="M0 -255V-'+(i%3===0?276:263)+'" stroke-width="'+(i%3===0?2.5:1.4)+'"/>'+(i%3?'':'<circle r="2.7" cy="-284" fill="#b46c21"/>')+'</g>')}
 </g><g class="rippleLine" fill="none" stroke="#fff2b2" stroke-width="3">
 <path d="M360 622Q439 626 573 622M404 632Q477 630 540 633M436 643H517M411 650L490 652"/>
 </g>`);
