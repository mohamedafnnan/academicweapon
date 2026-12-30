const projectBase=new URL('../',import.meta.url).pathname;
// Orthographic render passes from tools/recorder.py. The same projection maps
// the live trace to the screen and constrains the parts to their guide pins.
const {min,max,round,exp,sin,PI}=Math;
const $=s=>document.querySelector(s);
function smooth(a,b,x){const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
function signal(t){
 const q=t-Math.floor(t)-.44, bell=(x,w)=>exp(-(((q-x)/w)**2));
 return .13*bell(-.175,.036)-.19*bell(-.034,.015)+.96*bell(0,.015)-.29*bell(.04,.018)+.25*bell(.227,.067)
}
function trace(g,w,h,t){
 g.save();
 g.fillStyle='#0d201e';g.fillRect(-1,-1,w+2,h+2);
 g.lineWidth=1.1;
 for(let i=0;i<=38;i++){
  g.beginPath();g.strokeStyle=i%5?'#223936':'#39524d';g.moveTo(i*20,0);g.lineTo(i*20,h);g.stroke();
  if(i<21){g.beginPath();g.moveTo(0,i*20);g.lineTo(w,i*20);g.stroke()}
 }
 g.font='bold 44px monospace';g.fillStyle='#def9c4';g.fillText('72',31,65);
 g.font='bold 24px monospace';g.fillText('BPM',96,64);
 g.fillStyle='#e2efdb';g.fillText('ECG',w-91,58);
 g.fillStyle='#ff693d';g.beginPath();g.arc(w-116,49,10,0,PI*2);g.fill();
 const tip=.94*w;
 function Y(x){return h*(.59-.407*signal(x/w*3+t*1.2))}
 g.beginPath();for(let i=0;i<=tip;i+=1.3)g.lineTo(i,Y(i));
 g.lineJoin='round';g.lineCap='round';
 for(const [k,col] of [[16,'#acffb829'],[7,'#c1ffb8']]){g.lineWidth=k;g.strokeStyle=col;g.stroke()}
 g.fillStyle='#f2ffce';g.beginPath();g.arc(tip,Y(tip),8,0,PI*2);g.fill();
 const shine=g.createLinearGradient(0,0,w,h);shine.addColorStop(0,'#c6f1fb18');shine.addColorStop(.36,'#b3f0ea0f');shine.addColorStop(.365,'#c5ebff01');shine.addColorStop(1,'#ffffff10');
 g.fillStyle=shine;g.fillRect(0,0,w,h);g.restore()
}
const names=['Housing','Circuit board','Display'];
const notes=['Four posts inside the case keep the circuit board clear of the metal base.','An amplifier strengthens the voltage signal from the electrodes. An analogue-to-digital converter then samples it at regular intervals.','This model plots a simulated ECG at 72 beats per minute. Each tall spike marks the electrical activity that triggers a contraction of the ventricles.'];
export async function recorder(){
 const root=$('#horizon'),canvas=$('#device'),holder=$('#assembly'),g=canvas.getContext('2d');
 const strip=$('#lead'),p=strip.getContext('2d'),range=$('#spread'),note=$('#partNote'),pause=$('#freeze');
 let stopped=false;
 const updatePause=()=>{
  pause.setAttribute('aria-label',stopped?'Play animation':'Pause animation');
  pause.querySelector('path').setAttribute('d',stopped?'M6 4v16l13-8z':'M8 5v14M16 5v14')
 };
 pause.onclick=()=>{stopped=!stopped;updatePause();request()};
 if(!g||!p)return;
 const imgs=[0,1,2,3].map(i=>{let a=new Image();a.src=projectBase+'assets/layer'+i+'.webp';return a});
 let data;
 try{[data]=await Promise.all([fetch(projectBase+'assets/projection.json').then(r=>r.json()),...imgs.map(a=>a.decode())])}catch{return}
 let time=0,held=-1,frame=0,prev=0,init=true,value=1,target=1,start=1,began=-1,visible=true,selected=-1;
 const buttons=names.map((name,i)=>{
  const el=document.createElement('button');el.className='calloutPart part'+i;
  el.innerHTML='<span>'+name+'</span><b aria-hidden="true">+</b>';el.setAttribute('aria-expanded','false');
  el.setAttribute('aria-controls','partNote');el.onclick=()=>annotate(selected===i?-1:i);
  holder.append(el);return el
 });
 function annotate(i){
  selected=i;note.hidden=i<0;
  if(i>=0)note.querySelector('span').textContent=notes[i];
  buttons.forEach((b,j)=>{b.setAttribute('aria-expanded',i===j?'true':'false');b.querySelector('b').textContent=i===j?'−':'+'});
  request()
 }
 note.querySelector('button').onclick=()=>{const i=selected;annotate(-1);buttons[i]?.focus()};
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected>=0)note.querySelector('button').click()});
 function resize(el,c){
  const w=el.clientWidth,h=el.clientHeight,d=min(2,devicePixelRatio||1);
  if(el.width!==round(w*d)||el.height!==round(h*d)){
   el.width=round(w*d);el.height=round(h*d);c.setTransform(d,0,0,d,0,0)
  }
  c.clearRect(0,0,w,h);return [w,h]
 }
 function path(c,x,y,x1,y1,color,width=1){
  c.strokeStyle=color;c.beginPath();c.lineWidth=width;c.moveTo(x,y);c.lineTo(x1,y1);c.stroke()
 }
 function paint(t){
  frame=0;
  if(document.hidden||!visible||root.classList.contains('submerged')||$('dialog[open]')){prev=0;return}
  if(!stopped&&prev&&t-prev<29){request();return}
  if(!stopped&&prev)time+=min(.09,(t-prev)/1000);
  prev=t;
  if(began>=0){
   const d=smooth(began,began+810,t);value=start+(target-start)*d;
   if(d===1)began=-1;
   range.value=round(value*100)
  }
  const u=Number(root.dataset.unwind||0),unroll=smooth(.13,.355,u);
  const open=value*(1-smooth(0,.24,u));
  const [w,h]=resize(canvas,g);
  const L=min(w*.996,h/1.035),cx=w*.498,cy=h*.519;
  const left=cx-L/2,F=2*L/3,lift=-data.lift*F;
  // Centres in model units. The highest switch clears the top of the board.
  const gap=2.09*open;
  const layer=[cy+lift*(.464+gap),cy,cy-lift*(.63+gap)];
  layer[3]=layer[2]-lift*(-.27+.87*open);
  const pt=(uv,i)=>[left+uv[0]*L,layer[i]+(uv[1]-.5)*F];
  const vignette=(x,y,rx,ry,alpha)=>{
   g.save();g.translate(x,y);g.rotate(.268);g.scale(rx,ry);
   const a=g.createRadialGradient(0,0,0,0,0,1);
   a.addColorStop(0,'rgba(34,24,13,'+alpha+')');a.addColorStop(1,'rgba(34,24,13,0)');
   g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore()
  };
  vignette(cx,layer[0]+L*.114,.443*L,.162*L,.22);
  for(let i=0;i<4;i++){
   if(i&&open>.04){
    g.setLineDash([3,4]);
    for(const uv of data.guides)path(g,...pt(uv,i-1),...pt(uv,i),'#61574680',.9);
    g.setLineDash([])
   }
   if(i<2)vignette(cx,layer[i]+.06*L,.435*L,.158*L,.16);
   g.save();if(selected>=0&&selected!==i&&i!==3)g.globalAlpha=.37;
   g.drawImage(imgs[i],left,layer[i]-F/2,L,F);
   if(i===2){
    const [a,b,c]=data.screen.map(uv=>pt(uv,i));
    g.save();g.transform((b[0]-a[0])/760,(b[1]-a[1])/760,(c[0]-a[0])/400,(c[1]-a[1])/400,...a);
    trace(g,760,400,time);g.restore()
   }
   g.restore()
  }
  const tips=[[.74,.734],[.168,.525],[.592,.387]];
  buttons.forEach((button,i)=>{
   const hide=open<.78||u>.015;
   button.hidden=hide;
   if(hide||holder.hasAttribute('data-clean'))return;
   const right=i!==1;
   const [x,y]=pt(tips[i],i),end=right?w-4:4,ey=i===2?cy-L*.399:i===1?cy-L*.079:cy+L*.346;
   button.style.top=ey+'px';
   const pin=right?end-button.offsetWidth-8:end+button.offsetWidth+8;
   const hue=selected===i?'#bd3015':'#6f655b';
   path(g,x,y,pin,ey,hue,.85);
   g.fillStyle='#c23518';g.beginPath();g.arc(x,y,3,0,PI*2);g.fill()
  });
  if(init){init=false;holder.classList.add('ready');$('.controlSet').hidden=false}
  if(u>0||strip.width){
   const [a,b]=u>0?resize(strip,p):[strip.width,strip.height];
   if(u===0){p.clearRect(0,0,a,b);strip.width=0}
   if(unroll>0){
    const step=round(max(17,min(a,b)/29));
    p.save();p.globalAlpha=unroll;p.fillStyle='#f5f8f7';p.fillRect(0,0,a,b);
    for(let x=0;x<a;x+=step)path(p,x,0,x,b,'#c433161e');
    for(let y=0;y<b;y+=step)path(p,0,y,a,y,'#c433161e');
    const mid=b*.54,amp=min(b*.29,a*.22),cycles=a>760?3:2;
    const start=holder.getBoundingClientRect(),box=root.getBoundingClientRect();
    const [q,r,z]=data.screen.map(uv=>pt(uv,2));
    const head=start.x-box.x+q[0],base=start.y-box.y+q[1];
    p.beginPath();
    for(let i=0;i<=1024;i++){
     const k=i/1024,v=signal(k*cycles+time*1.2),f=.59-.407*v;
     const xx=head+(r[0]-q[0])*k+(z[0]-q[0])*f,yy=base+(r[1]-q[1])*k+(z[1]-q[1])*f;
     p.lineTo(xx+(k*a-xx)*unroll,yy+(mid-amp*v-yy)*unroll)
    }
    p.strokeStyle='#c23718';p.lineJoin='round';p.lineWidth=3;p.stroke();p.restore()
   }
  }
  if(!stopped||began>=0)request()
 }
 function request(){if(!frame)frame=requestAnimationFrame(paint)}
 function set(v,transition){
  start=value;target=max(0,min(1,v));began=transition?performance.now():-1;
  if(!transition)value=target;
  range.value=round(100*value);annotate(-1);request()
 }
 $('#collapse').onclick=()=>set(0,true);
 $('#expand').onclick=()=>set(1,true);
 range.oninput=()=>set(+range.value/100,false);
 let at=0,before=0;
 canvas.onpointerdown=e=>{
  if(e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);held=e.pointerId;at=e.clientX;before=value
 };
 canvas.onpointermove=e=>{
  if(e.pointerId===held)set(before+(e.clientX-at)/(holder.clientWidth*.54),false)
 };
 canvas.onpointerup=e=>{if(e.pointerId===held&&Math.abs(at-e.clientX)<5)set(value>.5?0:1,true)};
 canvas.onlostpointercapture=()=>held=-1;
 new ResizeObserver(request).observe(holder);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()},{rootMargin:"0px 0px 85%"}).observe(root);
 new MutationObserver(request).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 new MutationObserver(request).observe(root,{attributes:true,attributeFilter:['class','data-unwind']});
 document.addEventListener('visibilitychange',request);
 request()
}
