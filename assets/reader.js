const projectBase=new URL('../',import.meta.url).pathname;
import {plate} from './plates.js';
import {plant,sprig} from './paper-garden.js';

// A single history entry for the open reader, even after paging through the set.
export function reader(records){
 if(!records.length || document.getElementById('reader') || !window.HTMLDialogElement)return;
 const panel=document.createElement('dialog');
 panel.id='reader';
 panel.setAttribute('aria-labelledby','readerTitle');
 const icon=d=>'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="'+d+'"/></svg>';
 const arrow=icon('M4 12h16m-7-7 7 7-7 7');
 panel.innerHTML=`
  <div class="readerBar">
   <button id="readerIndex" aria-expanded="false" aria-controls="readerContents">${icon('M3 6h2m4 0h12M3 12h2m4 0h12M3 18h2m4 0h12')}<span>Contents</span></button>
   <button id="readerGarden" hidden aria-controls="readerContents"><span></span><span>Garden</span></button>
   <button id="readerSave" aria-pressed="false" title="Save to your reading garden">${sprig}<span>Save</span></button>
   <button id="readerClose" autofocus aria-label="Close paper">${icon('M5 5l14 14M19 5 5 19')}</button>
  </div>
  <article id="readerPage">
   <figure><div id="readerPlate" aria-hidden="true"></div><figcaption id="readerTopic"></figcaption></figure>
   <div class="readerText">
    <div id="readerMeta"></div>
    <h2 id="readerTitle" tabindex="-1" aria-live="polite" aria-atomic="true"></h2>
    <p id="readerIntro"></p>
    <p id="readerBy"></p>
    <p id="readerVenue"></p>
    <div class="readerLinks"><a id="readerFull">Full citation ${arrow}</a><a id="readerDemo"><span></span>${arrow}</a></div>
   </div>
  </article>
  <section id="readerContents" hidden>
   <div class="readerFilters">
    <h2 id="readerHeading" tabindex="-1">Papers</h2>
    <button id="readerAll" aria-pressed="true">All</button>
    <button id="readerSaved" aria-pressed="false">Saved</button>
   </div>
   <ol id="readerList"></ol>
   <p id="readerEmpty" hidden>${sprig}Choose All to browse the papers. Each one you save grows a plant here.</p>
  </section>
  <div id="readerPager" class="readerBar">
   <button id="readerBack" aria-label="Previous paper">${arrow}<span>Previous</span></button>
   <span id="readerCount"></span>
   <button id="readerNext" aria-label="Next paper"><span>Next</span>${arrow}</button>
  </div>
  <div id="readerTools" class="readerBar" hidden>
   <span id="readerNotice" role="status"></span>
   <button id="readerExport">${icon('M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5')}<span>Export BibTeX</span></button>
  </div>`;
 document.body.append(panel);
 const $=id=>panel.querySelector('#reader'+id);
 const show=(id,text)=>{$(id).textContent=text};
 const fmt=i=>String(records.length-i).padStart(2,'0');
 const key='sreevidya-reading-list';
 let saved=new Set(),durable=true,idx=0,savedOnly=false,source=null,y=0;
 try{
  const ids=JSON.parse(localStorage.getItem(key)||'[]');
  if(Array.isArray(ids))saved=new Set(records.filter(r=>ids.includes(r.id)).map(r=>r.id));
 }catch{durable=false}
 const archive=document.querySelector('#more .printIndex .sectionhead a');
 const shelf=document.createElement('button');
 shelf.id='openGarden';
 shelf.setAttribute('aria-haspopup','dialog');
 shelf.innerHTML=sprig+'<span></span>';
 archive?.before(shelf);
 function labelGarden(){
  const name='Reading garden'+(saved.size?' ('+saved.size+')':'');
  shelf.lastElementChild.textContent=name;
  $('Garden').firstElementChild.textContent=name;
  $('Garden').title=name;
 }
 labelGarden();
 const selection=()=>records.filter(r=>!savedOnly||saved.has(r.id));
 function mark(){
  const active=saved.has(records[idx].id);
  const save=$('Save');
  const change=active?'Remove from reading garden':'Save to reading garden';
  save.title=change;
  save.querySelector('svg').remove();
  save.insertAdjacentHTML('afterbegin',active?plant(records[idx],fmt(idx)):sprig);
  save.setAttribute('aria-pressed',String(active));
  $('Garden').hidden=!saved.size;
  labelGarden();
  $('Save').querySelector('span').textContent=active?'Saved':'Save';
  $('Save').setAttribute('aria-label',active?'Remove from saved papers':'Save paper');
 }
 function index(){
  $('All').setAttribute('aria-pressed',String(!savedOnly));
  $('Saved').setAttribute('aria-pressed',String(savedOnly));
  show('Saved','Saved ('+saved.size+')');
  show('Heading',savedOnly?'Reading garden':'Papers');
  const list=$('List');
  list.classList.toggle('potShelf',savedOnly);
  list.replaceChildren();
  records.slice().reverse().forEach((p,n)=>{const i=records.length-n-1;
   if(savedOnly&&!saved.has(p.id))return;
   const row=document.createElement('li'),button=document.createElement('button');
   button.dataset.record=i;
   if(i===idx)button.setAttribute('aria-current','true');
   if(savedOnly)button.innerHTML=plant(p,fmt(i));
   const caption=savedOnly?['Fig. '+fmt(i)+' · '+p.year,p.chapter]:[fmt(i),p.year,p.chapter];
   for(const text of caption){
    const part=document.createElement('span');part.textContent=text;button.append(part)
   }
   button.title=p.title;
   row.append(button);list.append(row)
  });
  $('Empty').hidden=list.childElementCount>0;
  $('Export').disabled=!list.childElementCount;
  show('Notice',durable?(savedOnly?'Saved papers':'All papers'):'Saved for this visit');
  $('Contents').scrollTop=0
 }
 function contents(open){
  $('Page').hidden=$('Pager').hidden=open;
  $('Contents').hidden=$('Tools').hidden=!open;
  $('Save').hidden=open;
  $('Garden').hidden=open||!saved.size;
  $('Index').setAttribute('aria-expanded',String(open));
  $('Index').querySelector('span').textContent=open?'Back to paper':'Contents';
  panel.setAttribute('aria-labelledby',open?'readerHeading':'readerTitle');
  if(open)index();
 }
 function paper(i){
  const p=records[i];
  idx=i;contents(false);mark();
  $('Plate').innerHTML=plate(p.id);
  show('Topic','Fig. '+fmt(i)+'   '+p.topic);
  show('Meta',p.kind+', '+p.year);
  show('Title',p.title);show('Intro',p.intro);
  show('By',p.authors.join(', '));show('Venue',p.venue);
  $('Full').href=projectBase+'publications/'+p.slug+'/';
  $('Demo').href=p.experiment[1];
  $('Demo').querySelector('span').textContent=p.experiment[0];
  show('Count',fmt(i)+' / '+records.length);
  $('Back').disabled=i===records.length-1;
  $('Next').disabled=i===0;
  $('Page').scrollTop=0;
  if(panel.open){
   $('Plate').animate?.([{opacity:.25,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
   if(panel.contains(document.activeElement)&&document.activeElement.disabled)$('Title').focus({preventScroll:true})
  }
 }
 function updateURL(i,push=false,garden=false){
  const u=new URL(location.href);
  u.searchParams.delete(garden?'paper':'garden');
  u.searchParams.set(garden?'garden':'paper',garden?'1':records[i].slug);
  u.hash='';
  if(push)history.pushState({...history.state,readerOrigin:y},'',u);
  else history.replaceState(history.state,'',u)
 }
 function turn(i){
  if(!records[i])return;
  paper(i);updateURL(i)
 }
 function open(i,origin,garden=false){
  if(!panel.open){
   source=origin||null;
   y=origin?scrollY:(history.state?.readerOrigin??scrollY);
   savedOnly=false;
  }
  if(origin){
   // A wheel or touch scroll can leave the URL on an earlier chapter.
   const chapter=origin.closest('#reel')?.querySelector('[aria-current="step"]');
   const fragment=chapter?.hash||(origin.closest('#more')?'#more':null);
   if(fragment&&location.hash!==fragment)history.replaceState(history.state,'',fragment);
   updateURL(i,true,garden)
  }
  paper(i);
  if(garden){
   savedOnly=true;
   contents(true);
  }
  if(!panel.open)panel.showModal()
 }
 function dismiss(){
  if(!panel.open)return;
  panel.close();
  if(source?.isConnected)source.focus({preventScroll:true});
  const prior=y;
  const putBack=()=>{if(!panel.open)window.scrollTo({top:prior,behavior:'instant'})};
  putBack();requestAnimationFrame(putBack)
 }
 function close(){
  if(history.state?.readerOrigin!=null){history.back();return}
  const u=new URL(location.href);u.searchParams.delete('paper');u.searchParams.delete('garden');
  history.replaceState(history.state,'',u);
  dismiss()
 }
 function plot(origin){
  let latest=records.length-1;
  while(latest>0&&saved.size&&!saved.has(records[latest].id))latest--;
  open(latest,origin,true);
 }
 shelf.onclick=()=>plot(shelf);
 $('Garden').onclick=()=>{
  savedOnly=true;contents(true);$('Heading').focus({preventScroll:true});
 };
 function restore(){
  if(new URL(location.href).searchParams.get('garden')==='1'){plot();return}
  const slug=new URL(location.href).searchParams.get('paper');
  const i=records.findIndex(r=>r.slug===slug);
  if(i>=0)open(i);else dismiss()
 }
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[data-reader]');
  if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button>0)return;
  const i=Number(link.dataset.reader);
  if(!records[i])return;
  e.preventDefault();open(i,link)
 });
 window.addEventListener('popstate',restore);
 panel.addEventListener('cancel',e=>{e.preventDefault();close()});
 panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
 });
 panel.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||!$('Contents').hidden)return;
  if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
  e.preventDefault();turn(idx+(e.key==='ArrowRight'?-1:1))
 });
 $('Close').onclick=close;
 $('Back').onclick=()=>turn(idx+1);
 $('Next').onclick=()=>turn(idx-1);
 $('Index').onclick=()=>{
  contents($('Contents').hidden);
  if($('Contents').hidden&&new URL(location.href).searchParams.has('garden'))updateURL(idx);
 };
 $('List').onclick=e=>{
  const button=e.target.closest('button[data-record]');
  if(button){turn(+button.dataset.record);$('Title').focus({preventScroll:true})}
 };
 $('Save').onclick=()=>{
  const id=records[idx].id;
  if(saved.has(id))saved.delete(id);else saved.add(id);
  try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{durable=false}
  mark()
 };
 $('All').onclick=()=>{savedOnly=false;index()};
 $('Saved').onclick=()=>{savedOnly=true;index()};
 $('Export').onclick=async()=>{
  const chosen=selection();
  if(!chosen.length)return;
  $('Export').disabled=true;
  try{
   const response=await fetch(projectBase+'assets/citations.json');
   if(!response.ok)throw Error();
   const bib=(await response.json()).reverse();
   const entries=chosen.map(p=>bib[records.indexOf(p)]);
   if(entries.some(entry=>!entry))throw Error();
   const blob=new Blob([entries.join('\n')],{type:'application/x-bibtex;charset=utf-8'});
   const link=document.createElement('a');
   link.href=URL.createObjectURL(blob);link.download='Sreevidya-P.bib';
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
   show('Notice',chosen.length+(chosen.length===1?' citation':' citations'))
  }catch{show('Notice','Couldn’t load the citations. Check your connection and try again.')}
  finally{$('Export').disabled=!selection().length}
 };
 restore()
}
