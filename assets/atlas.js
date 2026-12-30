const projectBase=new URL('../',import.meta.url).pathname;
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));

let ctx,bus,beat,voice=0,key=1,voices=5;
const audio=$('#audio');
function note(freq,t,duration,strength){
 const osc=ctx.createOscillator(),g=ctx.createGain();
 osc.frequency.value=freq;osc.type='sine';osc.connect(g);g.connect(bus);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(strength,t+.05);
 g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 osc.start(t);osc.stop(t+duration+.03)
}
function chord(){
 if(!bus||document.hidden)return;
 const notes=[[146.83,220,293.66,369.99,440,659.25],[130.81,196,261.63,329.63,392,587.33],[110,164.81,220,277.18,329.63,493.88]][voice];
 notes.slice(0,voices).forEach((n,i)=>note(n*key,ctx.currentTime+i*.155,4.7-i*.3,.042/(1+i*.6)));
}
if(window.AudioContext&&document.querySelector('.home,.studio-page')){
 audio.hidden=false;
 audio.onclick=async()=>{
  if(bus){
   clearInterval(beat);const prev=bus;prev.gain.setTargetAtTime(0,ctx.currentTime,.045);
   setTimeout(()=>prev.disconnect(),400);bus=null
  }else{
   ctx??=new AudioContext();await ctx.resume();bus=ctx.createGain();bus.connect(ctx.destination);chord();beat=setInterval(chord,4450)
  }
  audio.setAttribute('aria-pressed',String(!!bus));audio.lastElementChild.textContent=bus?'Sound on':'Sound off';audio.setAttribute('aria-label',audio.lastElementChild.textContent)
 };
 document.addEventListener('visibilitychange',()=>{if(bus){if(document.hidden)ctx.suspend();else ctx.resume()}})
}
if($('.stage')){
 let canvas=$('.particles canvas');
 const stage=$('.stage'),still=$('#still'),command=$('.command');
 let current=0,paused=false,field,failed=false;
 const intro=$('#introcopy').textContent;
 const copy=[
 ['Generic face',$('#focusTitle').textContent,$('#focusCopy').textContent,'Multimodal computing','multimodal'],
 ['Cortical template','Tracing tumour margins','A classifier can assign a label to each region of a brain MRI scan. Taken together, the labels mark the boundary between a suspected tumour and surrounding tissue.','Biomedical signals','biomedical'],
 ['Conceptual rover','A wheel in a rut','When the front wheel drops into a rut, the rover tips forward. In the driving exercise, the angle of the chassis follows the line between the front and rear wheels.','Intelligent systems','systems']
 ];
 function choose(i){
  if(i===current)return;
  current=i;voice=i;chord();
  const [alt,title,text,name,key]=copy[i];
  stage.dataset.scene=i;
  $('#piece').textContent=$('#studyTitle').textContent=['Facial geometry','Cortical surface','Rover chassis'][i];
  $('#studyNo').textContent='0'+(i+1);
  $('#studyPaper').href=$('#studyPaper').dataset.links.split(' ')[i];
  $('#introcopy').textContent=[intro,'Rotate the cortical surface to see the folds between neighbouring ridges. This model uses a reference template.','Rotate the six-wheel model to inspect its suspension. The linked study uses a different design with four legs and wheels.'][i];
  $('#labLink').firstChild.textContent=['Mix two signals','Smooth a signal','Drive the rover'][i];
  $('#labLink').href=[projectBase+'lab/#combine',projectBase+'research/#signal',projectBase+'lab/#terrain'][i];
  all('.mode').forEach((e,j)=>e.setAttribute('aria-pressed',String(i===j)));
  $('#current').textContent=$('#number').textContent='0'+(i+1);
  $('.track b').style.transform='translateX('+100*i+'%)';
  $('#areaLink').firstChild.textContent=name;$('#areaLink').href=projectBase+'research/#'+key;
  $('#focusTitle').textContent=title;$('#focusCopy').textContent=text;
  document.querySelector('.story .secondary').href=projectBase+'research/#'+key;
  canvas.setAttribute('aria-label',alt+' made of particles. Drag or use arrow keys to rotate. Home resets the view.');
  if(!failed)field?.select(i);
  if(failed)fallback()
 }
 function studio(open){
  stage.classList.toggle('studio',open);$('#panel').hidden=!open;
  document.body.classList.toggle('locked',open);
  all('header,footer,.story,main>section:not(.stage),.skip').forEach(el=>el.inert=open);
  $('#wide').hidden=open;
  if(!open){$('#scatter').value=0;field?.scatter(0)}
  $(open?'#exit':'#wide').focus({preventScroll:true})
 }
 $('#wide').onclick=()=>studio(true);$('#exit').onclick=()=>studio(false);
 $('#scatter').oninput=e=>field.scatter(+e.target.value/100);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('studio'))studio(false)});
 let renderer;
 function recover(){
  try{
   const next=canvas.cloneNode(false);next.classList.remove('started');
   canvas.replaceWith(next);canvas=next;
   field=renderer.field(canvas,paused,fallback,true);
   if(current)field.select(current);
   field.scatter(+$('#scatter').value/100);command.hidden=false;refresh()
  }catch{fallback()}
 }
 function fallback(){
  if(stage.classList.contains('studio'))studio(false);
  failed=true;command.hidden=true;canvas.hidden=true;canvas.classList.remove('started');still.src=projectBase+'assets/scene'+current+'.webp';still.alt=copy[current][0]+' made of particles.'
 }
 $('.deck').hidden=false;
 all('.mode').forEach((el,i)=>el.onclick=()=>choose(i));
 all('[data-step]').forEach(el=>el.onclick=()=>choose((current+Number(el.dataset.step)+3)%3));
 const requested=Number(new URLSearchParams(location.search).get('mode'));
 if(requested===1||requested===2)choose(requested);
 const pause=$('#pause');
 function refresh(){
  pause.setAttribute('aria-label',paused?'Play motion':'Pause motion');
  pause.querySelector('path').setAttribute('d',paused?'M6 4v16l13-8z':'M8 5v14M16 5v14');
  field?.pause(paused)
 }
 pause.onclick=()=>{paused=!paused;refresh()};

 $('#zero').onclick=()=>field?.reset();
 try{
  {
   renderer=await import('./field.js');
   field=renderer.field(canvas,paused,recover);
   if(current)field.select(current);
   command.hidden=false;refresh()
  }
 }catch{recover()}
}
if($('#wave'))await import('./lab.js');
document.addEventListener('story-note',e=>{
 voice=[1,1,0,2,1][e.detail];voices=5;key=[1,1.125,1.3333,.891,1][e.detail];
 if(bus){note([65.4,98,146.83,110,130.81][e.detail],ctx.currentTime,2.2,.075);chord()}
});

// When sound is enabled, the illustrated index is a six-note keyboard.
const scale=[0,2,4,7,9,12];
all('.cover .interest').forEach((link,index)=>{
 const chime=()=>{
  if(!bus||document.hidden)return;
  const hz=293.66*2**(scale[index]/12);
  note(hz,ctx.currentTime,.92,.06);
  note(2*hz,ctx.currentTime,.43,.019);
 };
 link.addEventListener('pointerenter',chime);
 link.addEventListener('focus',event=>{if(event.target.matches(':focus-visible'))chime()});
});
