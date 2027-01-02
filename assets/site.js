'use strict';
const projectBase=new URL('../',document.currentScript.src).pathname;
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const menu=$('.menu'),nav=$('#nav');
function toggle(open){menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)}
menu.hidden=false;document.documentElement.classList.add('enhanced');
menu.onclick=()=>{
 const opening=!nav.classList.contains('open');
 toggle(opening);
 if(opening)nav.querySelector('a').focus({preventScroll:true});
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggle(false)});
if($('#filters')){
 const fields=['q','area','kind','year'].map(k=>$('#'+k)), records=all('[data-row]');
 const clean=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const index=records.map(r=>clean(r.querySelector('.paperInfo').textContent+' '+r.dataset.venue+' '+r.dataset.doi+' '+$('#area').options[Number(r.dataset.area)+1].textContent));
 function filter(write=true){
   const [q,area,kind,year]=fields.map(f=>f.value);
   let count=0;
   records.forEach((r,i)=>{
     const d=r.dataset;
     r.hidden=!(clean(q).split(' ').every(word=>index[i].includes(word))&&(!area||d.area===area)&&(!kind||d.kind===kind)&&(!year||d.year===year));
     if(!r.hidden)count++;
   });
   $('#found').textContent=count+' of '+records.length+' publications';
   $('.empty').hidden=count>0;
   $('#clear').hidden=!fields.some(f=>f.value);
   all('[data-idx]').forEach(dot=>dot.classList.toggle('dim',records[+dot.dataset.idx].hidden));
   all('[data-date]').forEach(btn=>{
     btn.setAttribute('aria-pressed',String(btn.dataset.date===year));
     btn.setAttribute('aria-label',btn.dataset.date+' · '+btn.querySelectorAll('i').length+' in archive');
   });
   $('#export').disabled=!count;
   if(write){
     const url=new URL(location.href);
     fields.forEach(f=>{if(f.value)url.searchParams.set(f.id,f.value);else url.searchParams.delete(f.id)});
     history.replaceState(null,'',url)
   }
 }
 all('[data-date]').forEach(btn=>btn.onclick=()=>{
   $('#year').value=$('#year').value===btn.dataset.date?'':btn.dataset.date;
   filter()
 });
 $('#export').onclick=async()=>{
  const selection=records.map(r=>!r.hidden);
  try{
   const res=await fetch(projectBase+'assets/citations.json');
   const bib=(await res.json()).filter((_,i)=>selection[i]).join('\n');
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([bib],{type:'application/x-bibtex'}));a.download='sreevidya-selection.bib';a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }catch{$('#found').textContent='Could not export. Please try again.'}
 };
 function restore(){
  const params=new URLSearchParams(location.search);
  fields.forEach(f=>{f.value=params.get(f.id)||'';if(f.selectedIndex===-1)f.selectedIndex=0});
  filter(false)
 }
 $('#filters').hidden=false;restore();addEventListener('pageshow',restore);
 fields.forEach(f=>f.oninput=()=>filter());
 $('#clear').onclick=()=>{fields.forEach(f=>f.value='');filter();fields[0].focus()};
}
if($('#copy')){
 const copy=$('#copy');copy.hidden=false;
 copy.onclick=async()=>{
 const p=document.getElementById(copy.dataset.target);
 try{await navigator.clipboard.writeText(p.textContent);$('#copied').textContent='Copied to clipboard.'}
 catch{const r=document.createRange();r.selectNodeContents(p);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);$('#copied').textContent='Text selected. Use your device’s Copy command.'}
 }
}
if($('#slider')){
 const x=n=>.58*Math.sin(2*Math.PI*n/100)+.2*Math.sin(2*Math.PI*n/13)+.14*Math.cos(2*Math.PI*n/7),w=$('#width');
 const probe=$('#sample'),plot=$('.plot'),cursor=$('#cursor');
 let y=[];
 function inspect(){
  const i=+probe.value;
  cursor.setAttribute('visibility','visible');
  cursor.setAttribute('transform','translate('+2*i+' 0)');
  cursor.querySelector('circle').setAttribute('cy',130-115*x(i));
  cursor.querySelector('circle:last-child').setAttribute('cy',130-115*y[i]);
  $('#index').textContent=i;
  $('#values').textContent='Input '+x(i).toFixed(3)+' · Average '+y[i].toFixed(3);
 }
 function sampleAt(e){
  const loc=new DOMPoint(e.clientX,e.clientY).matrixTransform(plot.getScreenCTM().inverse());
  probe.value=Math.min(300,Math.max(0,Math.round(loc.x/2)));inspect()
 }
 plot.onclick=sampleAt;
 plot.onpointermove=e=>{if(e.buttons===1&&e.pointerType==='mouse')sampleAt(e)};
 probe.oninput=inspect;
 $('#probe').hidden=false;
 function refresh(){
  const n=+w.value,k=(n-1)/2;
  y=Array.from({length:301},(_,i)=>{let s=0;for(let j=-k;j<=k;j++)s+=x(i+j);return s/n});
  $('#output').setAttribute('d','M'+y.map((v,i)=>2*i+' '+(130-115*v).toFixed(2)).join(' '));
  inspect();$('#samples').textContent=n+' sample'+(n===1?'':'s');
  $('#peak').textContent=n===1?'The peak is 0.917 in both signals.': 'The peak after averaging is '+Math.max(...y).toFixed(3)+', compared with 0.917 in the original signal.';
  $('#points').textContent='Sample index (input → average) · '+[0,25,50,75].map(i=>i+' ('+x(i).toFixed(3)+' → '+y[i].toFixed(3)+')').join(', ')+'.';
 }
 $('#slider').hidden=false;w.oninput=refresh;refresh()
}
if($('#model')){
 const load=$('#load'),controls=$('#adjust'),a=$('#angle'),s=$('#spacing'),msg=$('#note'),holder=$('#model');
 let viewer=null;
 function restore(note){
  viewer?.stop();viewer=null;
  holder.classList.remove('live');load.hidden=false;load.disabled=false;controls.hidden=true;msg.textContent=note;load.focus({preventScroll:true})
 }
 function update(){viewer?.set(+a.value,+s.value);$('#deg').textContent=a.value+'°'}
 function reset(){a.value=0;s.value=88;update()}
 load.hidden=false;msg.textContent='Optional 3D view · about 2.2 MB. Illustration not to scale.';
 async function flat(){
  try{
   const mod=await import('./diagram.js');
   viewer=mod.diagram(holder);holder.classList.add('live');controls.hidden=false;load.hidden=true;
   msg.textContent='Projected view · Rotate and separate the components.';update();a.focus({preventScroll:true})
  }catch{restore('Interactive graphics unavailable. You can still use the illustration.')}
 }
 load.onclick=async()=>{
  load.disabled=true;msg.textContent='Loading the interactive model…';
  try{
    const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{antialias:true,alpha:true});
    if(!gl)throw Error('WebGL unavailable');
    const mod=await import('./model.js');
    viewer=mod.draw(holder,gl,flat);
    holder.classList.add('live');controls.hidden=false;load.hidden=true;
    msg.textContent='Use the sliders or arrow keys to inspect the components.';reset();a.focus({preventScroll:true})
  }catch{await flat()}
 };
 a.oninput=s.oninput=update;$('#reset').onclick=reset;$('#close').onclick=()=>restore('Static view restored.');
 addEventListener('pagehide',()=>{if(viewer)restore('Static view restored.')});
}
