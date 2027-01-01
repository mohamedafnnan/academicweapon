// The traces are illustrative. The point sets are teaching figures.
import {constellation,loadClouds,clamp,mix,smooth} from './constellation.js';
import {terrain} from './terrain-flight.js';
import {backwater} from './nightwater.js';
const {sin,cos,PI,min,max,abs,exp,floor,round,sqrt}=Math,tau=PI*2;
const frac=x=>x-floor(x),rand=i=>frac(sin(i*551.843+1.234)*23453.57);
const colors=['#e94623','#08659b','#483f86','#b6572c'];
const glowCache=new Map();
function glow(g,x,y,r,col,a){
 if(!glowCache.has(col)){
  const d=document.createElement('canvas');d.width=d.height=160;
  const p=d.getContext('2d'),light=p.createRadialGradient(80,80,0,80,80,80);
  for(const [k,l] of [[0,'ff'],[.12,'b5'],[.32,'45'],[.61,'11'],[1,'00']])light.addColorStop(k,col+l);
  p.fillStyle=light;p.fillRect(0,0,160,160);glowCache.set(col,d)
 }
 g.globalAlpha=clamp(a);g.drawImage(glowCache.get(col),x-r,y-r,2*r,2*r)
}
function pen(g,col,width,a){g.strokeStyle=col;g.lineWidth=width;g.globalAlpha=clamp(a);g.stroke()}
function path(g,x,y,r,h,angle=0,lo=0,hi=tau){g.beginPath();g.ellipse(x,y,r,h,angle,lo,hi)}
function ecg(g,x,y,L,s,t,a){
 g.save();g.translate(x,y);g.globalCompositeOperation='lighter';g.rotate(-.075+.065*sin(s*4));
 const phase=frac(t*.155+.31+s*.4),traveller=-.59+phase*1.16;
 function form(q){
  const f=frac(q*1.97+.66+s*1.26+t*.06)-.5;
  return .019*exp(-((f+.2)**2)/.0014)-.039*exp(-((f+.026)**2)/.00014)+.17*exp(-(f*f)/.00009)-.057*exp(-((f-.03)**2)/.00026)+.043*exp(-((f-.168)**2)/.00291)
 }
 const h=q=>L*(.113+.02*sin(q*6+s*5)-form(q));
 const fade=g.createLinearGradient(-.64*L,0,.58*L,0);
 for(const [k,c] of [[0,'#ff585500'],[.18,'#ff5154'],[.44,'#ffa367'],[.68,'#ffdfbb'],[1,'#ff502300']])fade.addColorStop(k,c);
 g.beginPath();
 for(let j=0;j<770;j++){
  const q=-.66+j/600;g.lineTo(L*q,h(q))
 }
 pen(g,fade,L*.023,.05*a);pen(g,fade,L*.009,.11*a);pen(g,fade,max(1.6,L*.0026),a);
 const py=h(traveller);
 for(let k=0;k<3;k++)glow(g,L*traveller,py,L*[.109,.046,.015][k],['#fb2636','#ff9243','#fffade'][k],a);
 for(let k=1;k<=8;k++){
  g.translate(0,L*.013);pen(g,fade,.6,a*.21*(1-k/9))
 }
 g.restore()
}
function scan(g,x,y,L,s,t,a){
 g.save();g.translate(x,y);g.globalCompositeOperation='lighter';
 const z=(13-26*clamp((s-.55)/.9)+1.45*sin(t*1.5))/29;
 for(let k=0;k<9;k++){
  const r=L*(.463-k*.014);
  path(g,0,-L*z+k*L*.009,r,r*.134,0,-.6,PI+.36);pen(g,'#29ddff',k?.64:1.6,a*(k?.24:.92))
 }
 const p=-L*z;
 const beam=g.createLinearGradient(0,p-5,0,p+L*.18);
 beam.addColorStop(0,'#1d99ff00');beam.addColorStop(.05,'#32fdff87');beam.addColorStop(.12,'#29c7ff33');beam.addColorStop(1,'#0369ff00');
 g.fillStyle=beam;g.globalAlpha=a;g.fillRect(-L*.437,p-5,.874*L,L*.2);
 g.beginPath();g.moveTo(-L*.437,p);g.lineTo(L*.437,p);pen(g,'#dbffff',1.3,a);
 for(const k of [-1,1]){
  glow(g,k*.437*L,p,L*.092,'#1df1ff',a);glow(g,k*.437*L,p,L*.028,'#e0ffff',a)
 }
 g.restore()
}
function voice(g,x,y,L,s,t,a){
 g.save();g.translate(x,y);g.globalCompositeOperation='lighter';g.rotate(-.085);
 const start=.3-(s-2)*.21;
 for(let j=0;j<40;j++){
  const n=j/40;g.beginPath();
  for(let i=0;i<=184;i++){
   const u=i/184,q=u*1.23-.68;
   const envelope=exp(-((q+start)**2)/.027)*.078+exp(-((q-start)**2)/.012)*.074;
   const v=envelope*sin(30*q-3*t+n*5+13*s)*cos(5.8*q+n+.56*t)+.072*sin(q*6+s*3+n*1.32)+.086*(n-.5)*sin(11*q+n+t);
   g.lineTo(q*L,(v+.088)*L)
  }
  pen(g,j<17?'#ff618e':j<29?'#bf8cff':'#51dafa',j%8?.65:1.25,a*(j%8?.31:.76))
 }
 g.restore()
}
export function lightfield(canvas){
 const g=canvas.getContext('2d',{alpha:false});

 const cloud=constellation(), water=backwater();
 let w=0,h=0,scale=1,quality=true,prepared=false;
 function resize(width,height){
  w=width;h=height;scale=min(devicePixelRatio||1.4,1.75,sqrt(1750000/max(1,w*h)));
  canvas.width=round(w*scale);canvas.height=round(h*scale);
  g.setTransform(scale,0,0,scale,0,0);
  water.resize(w,h,w<=760&&h>w*.97)
 }
 function frame(s,t,dx,dy){
  if(s>3.71)return;
  const phone=w<=760&&h>w*.97;
  const L=phone?min(w*1.05,h*(h<715?.459:.509)):min(w*.631,h*.887);
  const x=(phone?w*.5:w*.716)+dx*L*.03;
  const y=(phone?h*(h<715?.242:.265):h*.456)+dy*L*.024;
  const transition=1-smooth(0,.34,abs(frac(s)-.5));
  const travel=smooth(2.28,2.74,s)*(1-smooth(3.26,3.79,s));
  g.globalAlpha=1;g.fillStyle='#071a1d';g.fillRect(0,0,w,h);
  if(travel<1){
   const p=max(0,floor(s)),next=min(colors.length-1,p+1),u=smooth(.19,.81,s-p);
   g.save();g.globalCompositeOperation='lighter';
   for(const [col,m]of [[colors[p],1-u],[colors[next],u]]){
    if(m<.001)continue;
    glow(g,x,y,L*.93,col,.38*m);glow(g,x-L*.12,y-L*.09,L*.54,col,.28*m)
   }
   g.restore();

  }
  if(travel<1)water.draw(g,s,t,x,1-travel,quality);
  if(s<2.73){
   const a=1-smooth(2.24,2.68,s);
   g.save();g.globalAlpha=a;
   const scale=L*(1+.087*transition);
   cloud(g,x,y,scale,s,t,dx,s,quality);
   const e=clamp(1-abs(s)*1.5);
   if(e>0)ecg(g,x,y,L,s,t,e);
   const k=clamp(1-abs(s-1)*1.94);if(k>0)scan(g,x,y,L,s,t,min(1,k*1.42));
   const q=1-smooth(.26,.6,abs(s-2));if(q>0)voice(g,x,y,L,s,t,q);
   g.restore()
  }
  if(travel>0){g.save();g.globalAlpha=travel;terrain(g,w,h,clamp(s-2.5),t);g.restore()}
  const scrim=g.createLinearGradient(0,0,phone?0:w,phone?h:0);
  if(phone){
   scrim.addColorStop(0,'#041714df');scrim.addColorStop(.14,'#02131000');scrim.addColorStop(h<715?.42:.46,'#081f1a00');scrim.addColorStop(h<715?.487:.536,'#071b1bfa');scrim.addColorStop(1,'#061616')
  }else{
   scrim.addColorStop(0,'#041612a4');scrim.addColorStop(.38,'#041714df');scrim.addColorStop(.55,'#040b1000')
  }
  g.globalAlpha=1;g.fillStyle=scrim;g.fillRect(0,0,w,h);

 }
 return {resize,frame,prepare(){if(!prepared){prepared=true;return Promise.all(loadClouds())}},setLite(){quality=false}}
}
