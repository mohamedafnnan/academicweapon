// Each line is one projected, closed Lissajous curve. Relative phase advances
// evenly between lines. The same vertices drive both display and vector export.
const {sin,cos,PI,min,max,sqrt,atan2,abs,round}=Math, TAU=2*PI;
export const stock='#f7f5ef', oxide='#c23419', blue='#122f62';
export const studies=[[3,2,.54,1.36,-.48],[2,3,1.82,1.5,.35],[5,4,.9,1.05,-.25],[3,4,.68,.97,-.14],[2,1,1.69,2.24,-.49],[4,5,.72,.73,-.36],[5,3,.34,.78,.13],[3,1,.56,1.95,.62],[7,4,.85,.81,.35]];
export function weave(cfg,walk,spin=0,n=128,hi=false,stroke=[]){
 const [a,b,phase,spread,angle]=cfg,L=hi?960:420;
 const rotate=angle+.14*sin(spin*.35),sx=cos(rotate),sy=sin(rotate);
 const table=new Float32Array(4*L);
 for(let j=0;j<L;j++){
  const t=TAU*j/L;
  table[4*j]=sin(a*t);table[4*j+1]=cos(a*t);
  table[4*j+2]=sin(b*t);table[4*j+3]=cos(b*t)
 }
 // Interpolate the hand-drawn path at even distances. Travel back along it
 // during the second half of a cycle to keep every loop continuous.
 const path=new Float32Array(L*2);
 if(stroke.length>1){
  const arc=[0];
  for(let i=1;i<stroke.length;i++){
   const [x,y]=stroke[i], [u,v]=stroke[i-1];
   arc.push(arc[i-1]+Math.hypot(x-u,y-v))
  }
  for(let i=0,j=1;i<=L/2;i++){
   const pos=(1-cos(TAU*i/L))*.5*arc.at(-1);
   while(j<arc.length-1&&arc[j]<pos)j++;
   const t=(pos-arc[j-1])/max(.0001,arc[j]-arc[j-1]);
   for(let a=0;a<2;a++)path[(L-i)%L*2+a]=path[i*2+a]=1.45*(stroke[j-1][a]*(1-t)+stroke[j][a]*t)
  }
 }
 const lines=[];
 let x0=1e4,y0=1e4,x1=-1e4,y1=-1e4;
 for(let k=0;k<n;k++){
  const d=k/(n-1),v=d-.5,z=phase+walk+v*spread;
  const cx=cos(z),dx=sin(z),cy=cos(v*.53),dy=sin(v*.53),p=new Float32Array(L*2);
  const scx=(1+.31*v),scy=.87*(1-.46*v);
  const R=spin*.15+v*.65;
  const ax=sx*scx+.19*sin(R),ay=sy*scx+.08*cos(R);
  const bx=-sy*scy+.14*cos(R),by=sx*scy-.1*sin(R);
  for(let i=0;i<L;i++){
   const h=table[i*4]*cx+table[i*4+1]*dx,q=table[i*4+2]*cy+table[i*4+3]*dy;
   const x=ax*h+bx*q+.31*v+path[2*i],y=ay*h+by*q-.32*v+path[2*i+1];
   p[i*2]=x;p[i*2+1]=y;
   if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y
  }
  lines.push(p)
 }
 return {lines,w:x1-x0,h:y1-y0,x:(x0+x1)/2,y:(y0+y1)/2}
}
export function draw(g,r,x,y,W,H,color=oxide,size=.78){
 const k=min(W/r.w,H/r.h);
 g.save();g.translate(x,y);g.scale(k,k);g.translate(-r.x,-r.y);
 g.lineJoin='round';g.strokeStyle=color;g.lineWidth=size/k;
 for(const p of r.lines){
  g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  g.closePath();g.stroke()
 }
 g.restore()
}

function download(figure,ink,cfg){
 const k=900/max(figure.w,figure.h);
 const paths=figure.lines.map(p=>{
  let d='M';
  for(let i=0;i<p.length;i+=2){
   d+=(500+k*(p[i]-figure.x)).toFixed(2)+' '+(500+k*(p[i+1]-figure.y)).toFixed(2)+' '
  }
  return '<path d="'+d+'Z"/>'
 });
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">'+
  '<title>Signal plotter · '+cfg[0]+' ∶ '+cfg[1]+'</title><rect width="1000" height="1000" fill="'+stock+'"/>'+
  '<g fill="none" stroke="'+ink+'" stroke-linejoin="round" stroke-width="1.05">'+paths.join('\n')+'</g></svg>';
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
 link.download='Signal-'+cfg[0]+'-'+cfg[1]+'.svg';
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
export function plotter(){
 const $=s=>document.querySelector(s);
 const dialog=$('#plotDialog'),proof=$('#proof'),context=proof.getContext('2d');
 const inks=[oxide,blue,'#191917'];
 const knobs=[...dialog.querySelectorAll('input')],chips=[...dialog.querySelectorAll('[data-ink]')];
 let index=0,cfg=studies[0].slice(),ink=oxide,stroke=[],phase=0,spin=0,figure;
 let pending=0,ctx,held=-1,baseTime=0,lastTime=0,lastSpin=0,lastPhase=0;
 if(!context)return;
 $('#openPrint').hidden=false;
 function caption(){
  $('#caption').textContent='Lissajous  '+cfg[0]+' ∶ '+cfg[1]
 }
 function pick(i){
  index=(i+studies.length)%studies.length;cfg=studies[index].slice();stroke=[];spin=phase=0;baseTime=lastTime;
  sync()
 }
 $('#studyBack').onclick=()=>pick(index-1);
 $('#studyNext').onclick=()=>pick(index+1);
 function proofing(){
  pending=0;
  if(!dialog.open)return;
  const size=proof.width=proof.height=1120;
  figure=weave(cfg,lastPhase,lastSpin,99,true,stroke);
  context.clearRect(0,0,size,size);
  draw(context,figure,size/2,size/2,size*.9,size*.9,ink,size*.00105);
  if(held!==-1&&stroke.length){
   context.beginPath();context.lineWidth=4;context.strokeStyle='#141624';
   for(const [x,y]of stroke)context.lineTo((x+1)*size/2,(y+1)*size/2);
   context.stroke()
  }
 }
 function refresh(){
  if(!pending)pending=requestAnimationFrame(proofing)
 }
 function sync(){
  knobs.forEach((input,i)=>{
   input.value=i>1?round(((cfg[i]+(i===2?lastPhase:0))*180/PI+360)%360):cfg[i];
   input.previousElementSibling.value=input.value+(i>1?'°':'')
  });
  chips.forEach((c,i)=>c.setAttribute('aria-pressed',String(inks[i]===ink)));
  caption();refresh()
 }
 knobs.forEach((input,i)=>input.oninput=()=>{
  cfg[i]=i>1?(+input.value)*PI/180-(i===2?lastPhase:0):+input.value;
  input.previousElementSibling.value=input.value+(i>1?'°':'');caption();refresh()
 });
 chips.forEach((c,i)=>{
  c.style.background=inks[i];c.onclick=()=>{ink=inks[i];sync()}
 });
 function open(){
  if(dialog.open)return;
  lastPhase=phase;lastSpin=spin;
  dialog.showModal();dialog.scrollTop=0;sync()
 }
 dialog.querySelector('.dismiss').onclick=()=>dialog.close();
 $('#openPrint').onclick=e=>{e.preventDefault();open()};
 function visit(){if(location.hash==='#plotter'&&!document.querySelector('dialog[open]'))open()}
 addEventListener('hashchange',visit);visit();
 dialog.addEventListener('close',()=>{
  if(location.hash==='#plotter')history.replaceState(history.state,'',location.pathname+location.search);

 });
 $('#resetPlot').onclick=()=>{pick(index);lastPhase=lastSpin=0;ink=oxide;sync()};
 $('#savePlot').onclick=()=>{
  if(pending){cancelAnimationFrame(pending);proofing()}
  download(figure,ink,cfg)
 };
 const sound=$('#hear');
 sound.hidden=!(window.AudioContext||window.webkitAudioContext);
 sound.onclick=async()=>{
  ctx??=new (window.AudioContext||window.webkitAudioContext)();
  await ctx.resume();
  const start=ctx.currentTime;
  for(let i=0;i<2;i++){
   const osc=ctx.createOscillator(),gain=ctx.createGain(),at=start+i*.31;
   osc.frequency.value=110*cfg[i];
   gain.gain.setValueAtTime(0,at);
   gain.gain.linearRampToValueAtTime(.075,at+.05);
   gain.gain.exponentialRampToValueAtTime(.0001,start+2.7);
   osc.connect(gain).connect(ctx.destination);osc.start(at);osc.stop(start+2.8)
  }
 };
 function trace(e){
  if(e.pointerId!==held)return;
  const box=proof.getBoundingClientRect(),clamp=v=>max(-1,min(1,v));
  const x=clamp(2*(e.clientX-box.x)/box.width-1),y=clamp(2*(e.clientY-box.y)/box.height-1);
  if(!stroke.length||Math.hypot(x-stroke.at(-1)[0],y-stroke.at(-1)[1])>.009)stroke.push([x,y]);
  if(stroke.length>2048)stroke=stroke.filter((p,i)=>!(i%2));
  refresh()
 }
 proof.onpointerdown=e=>{
  if(held!==-1||e.button!==0)return;
  proof.setPointerCapture(e.pointerId);stroke=[];held=e.pointerId;trace(e)
 };
 proof.onpointermove=trace;
 proof.onlostpointercapture=()=>{held=-1;refresh()};

}
