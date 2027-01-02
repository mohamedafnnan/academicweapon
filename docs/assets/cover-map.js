// Connect each link to the corresponding object in the original painting.
const root=document.querySelector('.cover'),art=root.querySelector('.frontArt');
const index=[...root.querySelectorAll('.interest')];
const points=[...art.querySelectorAll('[data-place]')];
const ring=document.createElementNS('http://www.w3.org/2000/svg','svg');
ring.setAttribute('viewBox','0 0 1536 1024');
ring.setAttribute('aria-hidden','true');
ring.classList.add('loupe');
const stroke='M90 35C68 -22 -54 -24 -93 29S-47 125 26 94C102 62 119 3 27 -3';
ring.innerHTML=`<g fill="none" stroke-linecap="round"><path d="${stroke}" stroke="#fff3dc" stroke-width="5" pathLength="1"/><path d="${stroke}" stroke="#a73c21" stroke-width="2.3" pathLength="1"/></g>`;
art.append(ring);
const areas=[[326,799,1.65,.95],[1310,616,1.18,1.65],[1320,324,1.23,1.55],[320,642,1.15,1.12],[300,415,1.23,1.65],[755,767,1.12,1.25]];
let selected=-1,waiting;
function dismiss(){
 clearTimeout(waiting);
 if(index[selected])index[selected].classList.remove('chosen');
 ring.classList.remove('inView');
 selected=-1;
}
function mark(i){
 if(selected===i)return;
 dismiss();
 selected=i;
 index[i].classList.add('chosen');
 const [x,y,w,h]=areas[i];
 ring.firstChild.setAttribute('transform',`translate(${x} ${y}) scale(${w} ${h})`);
 ring.classList.add('inView');
 for(const path of ring.querySelectorAll('path')){
   path.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:520,easing:'ease-out'});
 }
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
 bind(p,id,id===5?830:190);
}
addEventListener('resize',dismiss);

// Reflections move across the painted water.
const foil=art.querySelector('.flourish');
foil.insertAdjacentHTML('afterbegin',`<g class="rippleLine" fill="none" stroke="#fff2b2" stroke-width="3">
 <path d="M360 622Q439 626 573 622M404 632Q477 630 540 633M436 643H517M411 650L490 652"/>
 </g>`);
