import {notes,soundBank,menuPhrase,savePhrase} from './swara.js';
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
let strings;
const backing=$('.home,.studio-page');
if(window.AudioContext&&audio){
 audio.title='Turn on sound to play the seven menu strings';
 audio.hidden=false;
 audio.onclick=async()=>{
  if(bus){
   clearInterval(beat);const prev=bus;prev.gain.setTargetAtTime(0,ctx.currentTime,.045);
   setTimeout(()=>prev.disconnect(),400);bus=null
  }else{
   ctx??=new AudioContext();
   await ctx.resume();
   bus=ctx.createGain();bus.connect(ctx.destination);
   strings=soundBank(ctx,bus);
   strings.play(0,.45);
   if(backing){chord();beat=setInterval(chord,4450)}
  }
  $('#nav').classList.toggle('tuned',!!bus);
  audio.title=bus?'Turn off sound':'Turn on sound to play the seven menu strings';
  audio.setAttribute('aria-pressed',String(!!bus));audio.lastElementChild.textContent=bus?'Sound on':'Sound off';audio.setAttribute('aria-label',audio.lastElementChild.textContent)
 };
 document.addEventListener('visibilitychange',()=>{if(bus){if(document.hidden)ctx.suspend();else ctx.resume()}})
}
// Seven links, seven strings. Play a phrase here and carry it to Music.
const musicIndex=$('.cover .interest[href*="/music/"]');
const originalLabel=musicIndex?.lastElementChild.textContent;
function scoreLabel(){
 if(musicIndex)musicIndex.lastElementChild.textContent=menuPhrase().length?'Play your tune':originalLabel;
}
addEventListener('pageshow',scoreLabel);
scoreLabel();
const playLink=[];
const stringsInMenu=all('#nav a').map((link,i)=>{
 const ink=document.createElementNS('http://www.w3.org/2000/svg','svg');
 ink.setAttribute('viewBox','0 -12 100 24');
 ink.setAttribute('preserveAspectRatio','none');
 ink.setAttribute('aria-hidden','true');
 ink.classList.add('pluckedLine');
 ink.innerHTML='<path fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke" d="M0 0H100"/>';
 link.append(ink);
 link.setAttribute('aria-label',link.textContent.trim());
 link.dataset.swara=notes[i];
 let frame,fade;
 function vibrate(){
  cancelAnimationFrame(frame);
  clearTimeout(fade);
  link.classList.add('ringing');
  const start=performance.now();
  function draw(now){
   const t=Math.max(0,now-start);
   const displacement=16*Math.cos(t*(.053+i*.003))*Math.exp(-t*.0058);
   ink.firstChild.setAttribute('d','M0 0Q50 '+displacement+' 100 0');
   if(t<700)frame=requestAnimationFrame(draw);
   else fade=setTimeout(()=>link.classList.remove('ringing'),100);
  }
  draw(start);
 }
 function pick(){
  vibrate();
  if(!bus||document.hidden)return;
  strings.play(i,.55);
  savePhrase(menuPhrase().concat(i));
  scoreLabel();
  document.dispatchEvent(new CustomEvent('menu-note',{detail:i}));
 }
 link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')pick()});
 link.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')pick()});
 link.addEventListener('focus',()=>{if(link.matches(':focus-visible'))pick()});
 playLink.push(pick);
 return vibrate;
});
document.addEventListener('string-plucked',e=>stringsInMenu[e.detail]?.());
// With the narrow menu open, a swipe can play all seven notes without
// activating a link. Keyboard clicks and taps use the same instrument.
const bridge=document.createElement('div');
bridge.className='menuStrings';
bridge.setAttribute('role','group');
bridge.setAttribute('aria-label','Play a tune with the menu');
bridge.innerHTML='<div>'+notes.map((name,i)=>'<button type="button" data-key="'+i+'">'+name+'</button>').join('')+'</div><a href="'+projectBase+'interests/music/">Play it back in Music →</a>';
$('#nav').append(bridge);
const keys=Array.from(bridge.querySelectorAll('button'));
let brushing=-1,pressed=-1;
function sweep(i){
 if(pressed===i||i<0)return;
 pressed=i;
 playLink[i]();
 keys[i].animate([{transform:'translateY(-5px)',color:'#ce641b'},{transform:'translateY(0)'}],{duration:430});
}
function release(){brushing=pressed=-1}
keys.forEach((b,i)=>{
 b.onclick=e=>{if(e.detail===0){sweep(i);release()}};
 b.onpointerdown=e=>{
  if(e.button!==0)return;
  b.setPointerCapture(e.pointerId);
  brushing=e.pointerId;sweep(i);
 };
 b.onpointermove=e=>{
  if(e.pointerId===brushing)sweep(keys.indexOf(document.elementFromPoint(e.clientX,e.clientY)));
 };
 b.onlostpointercapture=release;
});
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
const scale=[0,1,2,4,5,6];
all('.cover .interest').forEach((link,index)=>{
 const chime=()=>{
  if(!bus||document.hidden)return;
  strings.play(scale[index],.36);
 };
 link.addEventListener('pointerenter',chime);
 link.addEventListener('focus',event=>{if(event.target.matches(':focus-visible'))chime()});
});
