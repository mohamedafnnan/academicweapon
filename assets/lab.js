const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const pi=Math.PI,tau=2*pi,{sin,cos,min,max,abs,round}=Math;
const clamp=(v,a,b)=>max(a,min(v,b)),array=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const val=id=>+$('#'+id).value;
function read(id,unit=''){
 const input=$('#'+id),label=val(id)+unit;
 $('#'+id+'Val').textContent=label;
 input.setAttribute('aria-valuetext',label);
 input.parentNode.style.setProperty('--deg',(270*(val(id)-input.min)/(input.max-input.min)-135)+'deg')
}
// Keep native range semantics for keys and screen readers while the knob
// accepts vertical or horizontal drag. A click sets the indicated angle.
for(const input of all('.calibration input')){
 let start;
 function set(v){input.value=v;input.dispatchEvent(new Event('input'))}
 input.onpointerdown=e=>{
  if(e.button||!e.isPrimary)return;
  e.preventDefault();
  input.focus({preventScroll:true});input.setPointerCapture(e.pointerId);
  start={x:e.clientX,y:e.clientY,v:+input.value,moved:false}
 };
 input.onpointermove=e=>{
  if(!start||!input.hasPointerCapture(e.pointerId))return;
  const dx=e.clientX-start.x,dy=start.y-e.clientY;
  if(!start.moved&&Math.hypot(dx,dy)<3)return;
  start.moved=true;
  set(start.v+(abs(dx)>abs(dy)?dx:dy)*(input.max-input.min)/(e.shiftKey?750:168))
 };
 input.onpointerup=e=>{
  if(!start||!e.isPrimary)return;
  if(!start.moved){
   const box=input.getBoundingClientRect(),u=e.clientX-box.left-box.width/2,v=box.top+box.height/2-e.clientY;
   if(Math.hypot(u,v)>box.width*.16)set(+input.min+(input.max-input.min)*(.5+Math.atan2(u,v)/(1.5*pi)))
  }
  start=null
 };
 input.onlostpointercapture=()=>{start=null}
}
const tabs=all('.labTabs a'),panels=tabs.map(tab=>$(tab.hash));
const embed=panels.findIndex(p=>p.classList.contains('chosen'));
function selectTab(i,write=false){
 document.dispatchEvent(new Event('benchChange'));
 panels.forEach((panel,j)=>{
  panel.hidden=i!==j;
  tabs[j].setAttribute('aria-selected',String(i===j));tabs[j].tabIndex=i===j?0:-1
 });
 if(write&&location.hash!==tabs[i].hash)history.pushState(null,'',tabs[i].hash);
 if(write)tabs[i].focus({preventScroll:true});
}
function chooseHash(){
 const i=tabs.findIndex(tab=>tab.hash===location.hash);
 selectTab(embed!==-1?embed:max(0,i))
}
$('.labTabs').setAttribute('role','tablist');
tabs.forEach((tab,i)=>{
 tab.setAttribute('role','tab');tab.setAttribute('aria-controls',panels[i].id);
 panels[i].setAttribute('aria-labelledby',tab.id);panels[i].setAttribute('role','tabpanel');
 tab.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();selectTab(i,true)};
 tab.onkeydown=e=>{
  const n=tabs.length,to={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1,' ':i}[e.key];
  if(to===undefined)return;
  e.preventDefault();selectTab(to,true)
 }
});
chooseHash();addEventListener('hashchange',chooseHash);addEventListener('popstate',chooseHash);

function curve(id,data,col,dashed=false){
 const g=$(id).getContext('2d'),{width:w,height:h}=g.canvas;
 g.save();g.lineWidth=3.3;g.lineJoin='round';g.strokeStyle=col;g.shadowColor=col;
 if(dashed)g.setLineDash([9,8]);else g.shadowBlur=10;
 g.beginPath();data.forEach((y,i)=>g.lineTo(w*i/(data.length-1),h*(.5-y*.455)));g.stroke();g.restore()
}
function erase(id){
 const c=$(id);c.getContext('2d').clearRect(0,0,c.width,c.height)
}
if($('#wave').getContext('2d'))startLab();
else for(const panel of panels)panel.querySelector('details').open=true;
function startLab(){
all('.rig').forEach(e=>e.hidden=false);
// Wavetable editor, real-valued discrete Fourier coefficients and PCM export.
{
 const n=256,w=$('#wave');
 const shapes=[a=>sin(a),a=>1-a/pi,a=>a<pi?1:-1,a=>.52*sin(a)+.24*sin(a*3+.7)+.12*cos(7*a)+.12*sin(11*a)];
 const cs=array(32,k=>array(n,i=>cos((k+1)*tau*i/n))),sn=array(32,k=>array(n,i=>sin((k+1)*tau*i/n)));
 let raw=[],wave=[],pick=0,before=null,ctx,voice=null,split=false,real,imag;
 const bars=array(32,()=>$('#spectrum').appendChild(document.createElement('i')));
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)*2/n;
 function update(){
  read('partials');read('pitch',' Hz');
  const maxH=val('partials'),a=cs.map(line=>dot(line,raw)),b=sn.map(line=>dot(line,raw));
  wave=array(n,i=>{let v=0;for(let k=0;k<maxH;k++)v+=a[k]*cs[k][i]+b[k]*sn[k][i];return v});
  const levels=a.map((x,k)=>Math.hypot(x,b[k])),peak=max(.0001,...levels);
  bars.forEach((bar,i)=>{bar.style.height=max(3,levels[i]/peak*100)+'%';bar.classList.toggle('audible',i<maxH)});
  const scale=max(1.05,...wave.map(abs));
  erase('#wave');
  const g=w.getContext('2d');
  if(split){
   // A common vertical scale keeps relative partial amplitudes intact.
   for(let k=0;k<maxH;k++){
    if(levels[k]<.0001)continue;
    const samples=cs[k].map((c,j)=>(a[k]*c+b[k]*sn[k][j])/scale);
    g.globalAlpha=.78;curve('#wave',samples,k%2?'#ace4e7':'#86d3d5')
   }
   g.globalAlpha=1
  }else curve('#wave',raw.map(x=>x/scale),'#87adb3',true);
  curve('#wave',wave.map(x=>x/scale),'#ffc477');
  if(document.activeElement===w){g.fillStyle='#fff';g.beginPath();g.arc(w.width*pick/(n-1),w.height*(.5-raw[pick]*.455/scale),6,0,tau);g.fill()}
  $('#rms').textContent='RMS '+Math.sqrt(dot(wave,wave)/2).toFixed(3);
  const level=.22/max(1,...wave.map(abs));
  real=Float32Array.from([0,...a.slice(0,maxH).map(v=>v*level)]);
  imag=Float32Array.from([0,...b.slice(0,maxH).map(v=>v*level)]);
  if(voice)tune()
 }
 function edit(i,h){
  raw[i]=clamp(h,-1,1);
  if(before!==null&&i!==before){
   const lo=min(i,before),hi=max(i,before);
   for(let j=lo+1;j<hi;j++)raw[j]=raw[lo]+(raw[hi]-raw[lo])*(j-lo)/(hi-lo)
  }
  pick=i;all('[data-preset]').forEach(b=>b.setAttribute('aria-pressed','false'));update();
  $('#waveStatus').textContent='Sample '+(i+1)+' of 256 · '+raw[i].toFixed(2)
 }
 function paint(e){
  const r=w.getBoundingClientRect(),i=clamp(round((e.clientX-r.left)/r.width*(n-1)),0,n-1);
  edit(i,(.5-(e.clientY-r.top)/r.height)*max(1.05,...wave.map(abs))/.455);before=i
 }
 w.onpointerdown=e=>{w.setPointerCapture(e.pointerId);before=null;paint(e)};
 w.onpointermove=e=>{if(w.hasPointerCapture(e.pointerId))paint(e)};
 w.onlostpointercapture=()=>before=null;
 w.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();before=null;
  pick=clamp(pick+(e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0),0,n-1);
  edit(pick,raw[pick]+(e.key==='ArrowUp'?.08:e.key==='ArrowDown'?-.08:0))
 };
 all('[data-preset]').forEach((btn,i)=>btn.onclick=()=>{
  raw=array(n,j=>shapes[i](tau*j/n));all('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));update();
  $('#waveStatus').textContent='Drag the dials up or down. Use arrow keys for fine adjustments.'
 });
 $('#split').onclick=()=>{
  split=!split;$('#split').setAttribute('aria-pressed',String(split));
  $('#split').textContent=split?'Hide partials':'Show partials';
  $('#waveStatus').textContent=split?'Blue lines show the individual harmonics. The amber trace is their sum.':'The dotted trace is your input. The amber trace is what you hear.';
  update()
 };
 $('#partials').oninput=$('#pitch').oninput=update;
 const sr=44100;
 function pcm(){
  const freq=val('pitch'),scale=.22/max(1,...wave.map(abs));
  return Float32Array.from({length:sr*2},(_,i)=>{
   const phase=(i*freq/sr%1)*n,j=Math.floor(phase);
   return (wave[j]+(phase-j)*(wave[(j+1)%n]-wave[j]))*scale*min(1,i/550,(sr*2-1-i)/1800)
  })
 }
 // Preserve the oscillator phase when the pitch or harmonics change.
 function tune(){
  voice.setPeriodicWave(ctx.createPeriodicWave(real,imag,{disableNormalization:true}));
  voice.frequency.setTargetAtTime(val('pitch'),ctx.currentTime,.004)
 }
 const listen=$('#listen'),markup=listen.innerHTML;
 function stop(){if(voice){voice.stop();voice=null}listen.innerHTML=markup;$('#sweep').hidden=true}
 listen.onclick=async()=>{
  if(voice)return stop();
  if($('#audio')?.getAttribute('aria-pressed')==='true')$('#audio').click();
  ctx??=new AudioContext();await ctx.resume();
  if(voice||$('#sound').hidden)return;
  const o=ctx.createOscillator(),gain=ctx.createGain(),at=ctx.currentTime;
  o.frequency.value=val('pitch');voice=o;tune();
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(1,at+.013);
  gain.gain.setValueAtTime(1,at+1.96);gain.gain.linearRampToValueAtTime(0,at+2);
  o.connect(gain).connect(ctx.destination);
  o.onended=()=>{o.disconnect();gain.disconnect();if(voice===o){voice=null;listen.innerHTML=markup;$('#sweep').hidden=true}};
  listen.textContent='Stop tone';$('#sweep').hidden=false;o.start(at);o.stop(at+2)
 };
 document.addEventListener('benchChange',stop);
 if(!window.AudioContext)listen.hidden=true;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 $('#wav').onclick=()=>{
  const a=pcm(),v=new DataView(new ArrayBuffer(44+2*a.length));
  const str=(i,s)=>[...s].forEach((c,j)=>v.setUint8(i+j,c.charCodeAt(0)));
  str(0,'RIFF');str(8,'WAVEfmt ');str(36,'data');
  for(const [i,j] of [[4,36+a.length*2],[16,16],[24,sr],[28,sr*2],[40,a.length*2]])v.setUint32(i,j,true);
  for(const [i,j] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(i,j,true);
  a.forEach((s,i)=>v.setInt16(44+i*2,round(s*32767),true));
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([v],{type:'audio/wav'}));
  link.download='wave-'+val('pitch')+'Hz.wav';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
 };
 $('[data-preset="3"]').click()
}
// Align and mix two synthetic traces.
{
 const pulse=x=>.8*Math.exp(-(((x-115)/17)**2))-.48*Math.exp(-(((x-145)/14)**2))+.32*Math.exp(-(((x-54)/15)**2));
 const first=x=>pulse(x)+.13*sin(2.6*x)+.11*sin(.7*x);
 const second=x=>pulse(x-23)+.19*sin(1.6*x)+.13*cos(.81*x);
 const A=array(256,first),R=array(256,pulse);
 function score(delay,p,draw=false){
  const b=array(256,i=>second(i+delay)),mix=A.map((v,i)=>v*(1-p)+b[i]*p);
  const err=Math.sqrt(mix.reduce((s,x,i)=>s+(x-R[i])**2,0)/256);
  if(draw){
   erase('#inputs');erase('#fused');
   curve('#inputs',A,'#ff934a');curve('#inputs',b,'#6edffb');
   curve('#fused',mix,'#ffc477');curve('#fused',R,'white',true);
   $('#err').textContent='Error '+err.toFixed(3);
   $('#hint').textContent=err<.1?'Below 0.10. The peaks align and the mix reduces noise.':abs(delay-23)>4?'Try shifting sensor B until the peaks overlap.':'The peaks are close. Adjust the weight of the noisier sensor.'
  }
  return err
 }
 function combine(){read('shift',' samples');read('mix','%');score(val('shift'),val('mix')/100,true)}
 $('#unmix').onclick=()=>{$('#shift').value=0;$('#mix').value=80;combine()};
 $('#shift').oninput=$('#mix').oninput=combine;
 $('#solve').onclick=()=>{
  let low=Infinity;
  for(let d=-40;d<=40;d++){
   const b=array(256,i=>second(i+d)),diff=b.map((v,i)=>v-A[i]);
   const p=clamp(round(100*diff.reduce((s,x,i)=>s+x*(R[i]-A[i]),0)/diff.reduce((s,x)=>s+x*x,0)),0,100);
   const err=score(d,p/100);if(err<low){low=err;$('#shift').value=d;$('#mix').value=p}
  }
  combine()
 };combine()
}
// Side elevation explorer. Height, wheel contacts and range share one terrain function.
{
 const c=$('#route'),g=c.getContext('2d'),W=1600,H=600;
 const copper='#ffac6b',blush='#fee2b9',coal='#191414';
 let x=0,relief=.55,frame=0,last=0,dir=0,started=0;
 const rnd=i=>{const n=sin(i*137.82+4.69)*11354;return n-Math.floor(n)};
 function line(path,color,width=2,fill=false){
  g.beginPath();for(const [x,y]of path)g.lineTo(x,y);
  g.lineWidth=width;g.strokeStyle=color;g.fillStyle=color;fill?g.fill():g.stroke()
 }
 function ring(a,b,r,col,w=0){
  g.beginPath();g.arc(a,b,r,0,tau);g.fillStyle=g.strokeStyle=col;g.lineWidth=w||1;w?g.stroke():g.fill()
 }
 function rect(a,b,w,h,col){g.fillStyle=col;g.fillRect(a,b,w,h)}
 function sky(){
  const sky=g.createLinearGradient(0,0,0,480);
  ['#101d22','#1e3038','#344952','#697d83','#9baaa8'].forEach((s,i)=>sky.addColorStop(i/4,s));
  rect(0,0,W,H,sky);
  for(let i=0;i<W;i+=50){
   const u=i-x%50;
   rect(u,0,1,H,'#fff2');rect(u,16,2,i%200===0?18:9,'#fff8');
  }
  for(let j=0;j<H;j+=50)rect(0,j,W,1,'#fff2');
  for(let j=0;j<4;j++){
   let p=[];
   for(let i=-3;i<W+4;i+=3){
    const v=i+x*(.02+j*.062);
    const h=246+j*42+43*sin(v*.008+3*j)+20*cos(v*.02+j*2)+10*sin(v*.047)+6*sin(v*.11)+2.6*sin(v*.41);
    p.push([i,h])
   }
   line(p.concat([[W,H],[0,H]]),['#566c74','#42575e','#2b424c','#192d34'][j],0,true);
   line(p,'#c8edec55',1.8)
  }
 }
 const ground=i=>454+relief*(70*sin(i*.012)+45*cos(i*.0068)+20*sin(.027*i+.6)+4*sin(.068*i));
 function wheel(a,b){
  g.save();g.translate(a,b);g.rotate(x/34);
  ring(0,0,37,'#140f14');ring(0,0,34,'#ee9f68',2);
  for(let k=0;k<18;k++){g.rotate(tau/18);rect(-2.2,-38,4.4,11,'#a88471')}
  ring(0,0,23,'#c6aca0');ring(0,0,18,'#332d32');ring(0,0,10,copper);ring(0,0,5,coal);g.restore()
 }
 function draw(){
  read('rough','%');read('look','°');relief=val('rough')*.01;
  const view=x-535;
  sky();
  const ridge=array(802,i=>[i*2,ground(i*2+view)]);
  line(ridge.concat([[W,H],[0,H]]),'#141d21',0,true);
  line(ridge,copper,3);
  for(let j=0;j<6;j++)line(ridge.map(([u,v])=>[u,v+10+j*22+sin((u+view)/30+j)*j*3]),'#854e3a66',1.5);
  for(let i=Math.floor(view/4);i<(view+W)/4;i++){
   const u=i*4-view;
   for(let j=0;j<5;j++){
    const r=rnd(i*19+j);
    rect(u,ground(i*4)+r**2*208,1+5*rnd(i*9+j),1+r*3,'#af735555')
   }
  }
  const contacts=[-125,0,125].map(dx=>[535+dx,ground(x+dx)-37]);
  const mid=contacts.reduce((v,p)=>v+p[1],0)/3-75;
  const angle=Math.atan2(contacts[2][1]-contacts[0][1],250);
  for(const [a,b] of contacts){
   const path=[[a,b],[535+(a-535)*.69,mid+15+(a-535)*.66*sin(angle)]];
   line(path,coal,18);line(path,blush,10);line(path,'#9c6c59',3);wheel(a,b)
  }
  g.save();g.translate(535,mid);g.rotate(angle);
  rect(-116,-22,238,49,coal);rect(-110,-14,226,34,'#c78757');
  for(let j=0;j<8;j++){rect(-107+j*28,-13,22,28,j%2?'#f5dcc4':'#ccac98');rect(-104+j*28,-9,16,5,'#73564d')}
  rect(-143,-35,292,18,coal);rect(-143,-34,292,4,blush);
  for(let j=0;j<16;j++)rect(-140+j*18,-28,14,7,'#838295');
  rect(-99,-82,4,47,blush);ring(-97,-82,6,copper);
  rect(45,-121,19,89,coal);rect(48,-121,5,89,blush);rect(23,-143,80,37,coal);rect(25,-141,63,29,blush);
  rect(27,-134,37,14,'#75655d');rect(94,-139,16,27,copper);ring(79,-126,10,coal);ring(79,-126,6,'#48e7e7');g.restore();
  const sx=535+110*cos(angle)+126*sin(angle),sy=mid+110*sin(angle)-126*cos(angle),alpha=val('look')*pi/180;
  let d=0;
  while(d<1100&&sy+sin(alpha)*d<ground(sx+view+cos(alpha)*d))d++;
  const end=[sx+cos(alpha)*d,sy+sin(alpha)*d];
  g.setLineDash([9,7]);line([[sx,sy],end],'#ffd178',3);g.setLineDash([]);
  ring(...end,8,'#fff1c4');ring(...end,16,'#ffd388',2);
  $('#distance').textContent='Position '+(x/100).toFixed(1);
  $('#range').textContent='Range '+(d/100).toFixed(2);
  $('#incline').textContent='Pitch '+(-angle*180/pi).toFixed(1)+'°'
 }
 function halt(){cancelAnimationFrame(frame);frame=dir=0}
 document.addEventListener('benchChange',halt);
 function drive(now){
  if(!dir)return;
  const step=min(.04,(now-last)*.001);last=now;
  x+=step*dir*min(260,90+(now-started)*.32);draw();frame=requestAnimationFrame(drive)
 }
 function begin(direction){halt();dir=direction;started=last=performance.now();x+=dir*12;draw();frame=requestAnimationFrame(drive)}
 for(const [key,d] of [['#go',1],['#reverse',-1]]){
  const el=$(key);
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);begin(d)};
  el.onpointerup=el.onlostpointercapture=el.onpointercancel=halt;
  el.onclick=e=>{if(!e.detail){x+=40*d;draw()}}
 }
 c.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(!e.repeat)begin(e.key==='ArrowLeft'?-1:1)}};
 c.onkeyup=c.onblur=halt;window.addEventListener('blur',halt);document.addEventListener('visibilitychange',halt);
 $('#origin').onclick=()=>{halt();x=0;$('#rough').value=55;$('#look').value=38;draw()};
 $('#rough').oninput=$('#look').oninput=draw;draw()
}
// A four-state, qualitative magnetocaloric cycle.
{
 const scene=$('#spins'),g=scene.getContext('2d');
 let stage=0,alignment=.15,heat=0,raf=0;
 const steps=[
  ['Apply the field','Isolate the material and apply the field. Its magnetic moments tend to line up. The material warms.','Field on','Warmer','Isolated',.77,1],
  ['Release heat','Keep the field on. Heat flows from the hot material to the outside air.','Field on','Cooling down','Heat out',.88,.25],
  ['Remove the field','Isolate the material again. The magnetic moments lose alignment and the material cools below the temperature inside the chamber.','Field off','Colder','Isolated',.26,-1],
  ['Absorb heat','Let the material take in heat from the space being cooled. It warms up, ready to start another cycle.','Field off','Warming up','Heat in',.085,-.25]
 ];
 const render=()=>{
  const a=steps[stage];
  const factor=.14;
  alignment+=(a[5]-alignment)*factor;heat+=(a[6]-heat)*factor;
  g.clearRect(0,0,980,410);
  const tint='hsl('+(heat<0?202:22)+',96%,'+(90-27*abs(heat))+'%)';
  g.strokeStyle=tint;g.fillStyle=tint;g.lineWidth=4;g.lineCap='round';
  for(let i=0;i<126;i++){
   g.save();g.translate(35+(i%14)*70,25+Math.floor(i/14)*45);
   g.rotate((1-alignment)*pi*(2*((sin(95.61*i+7.1)*3123.93)%1+1)%2-1));
   g.beginPath();g.moveTo(-14,0);g.lineTo(14,0);g.lineTo(5,-7);g.moveTo(14,0);g.lineTo(5,7);g.stroke();g.restore()
  }
  if(abs(heat-a[6])+abs(alignment-a[5])>.002)raf=requestAnimationFrame(render)
 };
 function select(i){
  stage=i;const a=steps[i];
  ['stepTitle','stepText','strength','warmth','energy'].forEach((id,j)=>$('#'+id).textContent=a[j]);
  all('[data-state]').forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)));
  cancelAnimationFrame(raf);render()
 }
 all('[data-state]').forEach((el,i)=>el.onclick=()=>select(i));$('#cycle').onclick=()=>select((stage+1)%4);select(0)
}
}
