// The three research plates illustrate synthetic signals and terrain.
const {cos,sin,exp}=Math;
const clamp=n=>Math.max(0,Math.min(1,n));
const $$=s=>Array.from(document.querySelectorAll(s));
function decoration(parent,tag,cls){
 const el=document.createElement(tag);
 el.className=cls;el.setAttribute('aria-hidden','true');parent.append(el);return el
}
const blue='#6fe4ff',coral='#ff9d6c',lilac='#c5adff';
function path(g,pts,ink,width,opacity){
 g.strokeStyle=ink;g.lineWidth=width;g.globalAlpha=opacity;g.beginPath();
 for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
 g.stroke()
}
function flare(g,x,y,c,r){
 const fill=g.createRadialGradient(x,y,0,x,y,r);
 fill.addColorStop(0,'#fff');fill.addColorStop(.07,c);
 fill.addColorStop(.34,c+'4c');fill.addColorStop(1,c+'00');
 g.globalAlpha=.78;g.fillStyle=fill;g.fillRect(x-r,y-r,r*2,r*2)
}
// The header traces and three chapter plates share a 600 × 320 coordinate space.

function draw(g,mode,u){
 g.clearRect(0,0,600,320);
 g.globalCompositeOperation='lighter';
 const phase=u*4.1;
 const scan=600*clamp(1.5*u-.21);
 if(mode>=0){
  for(let x=0;x<600;x+=20)for(let y=0;y<320;y+=20){
   g.fillStyle='#8eb4e7';g.globalAlpha=.24;g.fillRect(x,y,1.7,1.7)
  }
  path(g,[scan,6,scan,315],blue,1,.25)
 }
 if(mode===2){
  // A moving band of light across a synthetic elevation grid.
  for(let j=0;j<42;j++){
   const points=[];
   const z=j/41;
   for(let k=0;k<=108;k++){
    const x=k/108,y=(x-.53)*8;
    const wave=sin(3*y+4*z+phase*.46)+.48*sin(8*y+2*z-phase*.61)+.14*sin(17*y-3*z);
    const h=1.34*exp(-((y-1.6+z*1.2)**2)*1.3)+.56*exp(-((y+1.3+z*.73)**2)*1.7);
    const v=(72*h+13*wave+12*cos(y+z*8))*(.9+.1*cos(j*.23));
    points.push(300+(x-.5)*(485+240*z),157+152*z-v-38*(1-z))
   }
   const peak=exp(-((z-.5-.41*sin(phase))**2)*110);
   path(g,points,j%7===2?blue:coral,1.2+peak,.21+peak*.57)
   if(j%5===0)flare(g,points[116+j],points[117+j],coral,8)
  }
 }else if(mode===1){
  // P, QRS and T-like shapes. No measured ECG data.
  const peak=(x,w)=>exp(-((x/w)**2));
  for(let j=0;j<21;j++){
   const points=[];let head=0;
   for(let x=0;x<=600;x+=2){
    const p=x-291-(j-10)*3.4-44*sin(phase);
    const v=15*peak(p+76,17)-21*peak(p+19,7)+108*peak(p,8)-37*peak(p-18,8)+25*peak(p-87,30);
    const y=158+3.4*(j-10)-v+4*sin(x*.037+j*.14+phase);
    points.push(x,y);if(x<=scan)head=y
   }
   path(g,points,j===10?'#ebffff':j<10?blue:lilac,j===10?2.5:1,j===10?.96:.3);
   if(j%5===0)flare(g,scan,head,blue,17)
  }
 }else{
  // Two families of waves crossing to form a single signal.
  for(let j=0;j<52;j++){
   const a=j/51,group=a>.5?1:-1,line=(a%0.5)*2;
   const pts=[];let head=0;
   for(let k=0;k<=168;k++){
    const x=k/168,r=2*x-1;
    const twist=sin(7*x+phase*1.2+line*1.8);
    const width=Math.abs(r)*1.27;
    const y=156+(16+73*width)*twist*group+31*cos(10*x-phase+line*1.4)+33*sin(5*x+line*3+phase)*width;
    pts.push(600*x,y);if(600*x<=scan)head=y
   }
   const c=group>0?lilac:blue;
   path(g,pts,c,1.15,.09+.28*(1-line));
   if(j%10===0)flare(g,scan,head,c,15)
  }
 }
 g.globalAlpha=1;g.globalCompositeOperation='source-over'
}

function mount(){
 const main=document.querySelector('main>.document');
 if(!main||window!==window.top||document.body.matches('.home,.studio-page,.embedded'))return;
 document.body.classList.add('with-traces');
 const jobs=[];
 function animate(node,apply){
  jobs.push({node,apply,previous:-1})
 }
 function plate(el,mode){
  const canvas=decoration(el,'canvas','trace-plate'),g=canvas.getContext('2d');
  if(!g){canvas.remove();return}
  canvas.width=900;canvas.height=480;g.scale(1.5,1.5);
  el.classList.add('has-plate');
  animate(el,v=>{
   draw(g,mode,v);
   canvas.style.translate='0 '+((v-.25)*12).toFixed(2)+'px'
  })
 }
 $$('.theme .art').forEach((el,i)=>plate(el,i));
 $$('.bench,.theme').forEach(el=>{
  el.classList.add('trace-item');
  animate(el,(u,top,height,view)=>{
   const fraction=clamp((view-top)/(view*.25));
   el.style.setProperty('--arrival',String(fraction));
   el.style.setProperty('--trace',String(u))
  })
 });
 if(!jobs.length)return;
 let frame=0;
 function update(){
  frame=0;
  const view=innerHeight;
  // Read layout before writing the next frame.
  const visible=[];
  for(const job of jobs){
   const {top,bottom,height}=job.node.getBoundingClientRect();
   if(!height||bottom<0||top>view)continue;
   const u=clamp((view-top)/(view+height));
   if(u===job.previous)continue;
   job.previous=u;visible.push([job,u,top,height])
  }
  for(const [job,u,top,height] of visible)job.apply(u,top,height,view)
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule);
 addEventListener('pageshow',schedule);
 if(window.ResizeObserver)new ResizeObserver(schedule).observe(main);
 update()
}
mount();
