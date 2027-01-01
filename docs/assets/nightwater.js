// An evening version of the backwater in the cover illustration. Engrave
// the distant shore and boat once, then animate the water under each study.
import {clamp,mix,smooth} from './constellation.js';

const {cos,sin,PI,min,max,abs,exp}=Math;
const gold='#ffd588', ink='#061618', lake='#173636', edge='#a9a675';
function sheet(width,height,density){
 const c=document.createElement('canvas');
 c.width=Math.ceil(width*density);
 c.height=Math.ceil(height*density);
 const g=c.getContext('2d');
 g.scale(density,density);
 g.lineCap=g.lineJoin='round';
 return g
}
function path(g,shape,tone,fill,width=1){
 const line=new Path2D(shape);
 if(fill){g.fillStyle=fill;g.fill(line)}
 if(tone){g.lineWidth=width;g.strokeStyle=tone;g.stroke(line)}
}
function dot(g,x,y,r,c){
 g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill()
}

// The curved, thatched roof and stern have different radii. Each rib
// follows the curvature of the roof at its own station along the hull.
function kettuvallam(){
 const g=sheet(254,85,2);
 g.translate(7,75);
 path(g,'M29-19V-43Q31-58 54-63Q80-69 151-65Q185-62 190-34L192-16Z',gold,'#795432',1.3);
 for(let j=0;j<64;j++){
  const x=34+j*2.4;
  const y=-65+((x-105)/74)**8*16;
  path(g,'M'+x+' '+y+'q9 14 7 30',j%6?'#b48948':ink,null,j%6?.7:2.5)
 }
 path(g,'M32-48Q41-52 52-53Q62-52 66-38L68-18H30Z',gold,lake,1.25);
 path(g,'M63-49L160-46Q177-45 184-32L186-16L66-20Z',gold,'#302420',1.2);
 for(let j=0;j<6;j++){
  const x=73+14*j;
  g.fillStyle=j%3?'#d49041':gold;g.fillRect(x,-42+j*.5,10,17);
  g.fillStyle='#452217';g.fillRect(x+4,-42+j*.5,1.2,17);
 }
 path(g,'M9-29Q27-48 54-41L74-36H167Q191-39 212-29Q206-26 201-26L179-30H76Q35-41 9-29Z',gold,ink,.8);
 for(const x of [17,53,74,171,190,205])path(g,'M'+x+'-31v19',gold,null,1.6);
 path(g,'M0-36Q7-21 47-20L177-18Q228-18 239-32Q235-6 204-2Q119 4 35-3Q8-7 0-36Z',gold,ink,1.8);
 path(g,'M8-25C23-11 55-15 85-14S214-8 231-22M18-15Q50-5 99-7L193-6',edge,null,1.2);
 for(let x=42;x<195;x+=7)path(g,'M'+x+'-14l4 7','#936230',null,1.15);
 path(g,'M146-68H191M157-68L163-61M178-68L180-57M19-34L22-52M22-50L37-47L22-44Z',gold,'#af4a29',1.5);
 dot(g,216,-23,2.3,'#fff4cf');
 return g.canvas
}

// A palm is drawn as curving ribs with separate tapering leaflets. Lean
// and frond spread vary along each of the two banks.
function palm(g,x,y,size,bend,random,lit){
 g.save();g.translate(x,y);g.scale(size/100,size/100);
 const side=random()>.5?1:-1;
 g.scale(side,1);
 g.transform(1,0,bend,1,0,0);
 const shade=lit?ink:'#143333',glint=lit?'#bb9e5d':'#407164';
 path(g,'M-4 0Q-2-45 4-86L7-86Q1-51 4 0Z',glint,shade,.75);
 for(let k=1;k<17;k++){
  const n=k/17;
  path(g,'M'+(-3+6*n*n)+' '+(-86*n)+'q3 2 '+(6-3*n)+' 0',glint,null,.6)
 }
 g.translate(5,-83);
 for(let j=0;j<10;j++){
  const a=j*PI/5+random()*.25;
  const dx=43*cos(a),dy=18*sin(a)+3,arch=-18-random()*22;
  g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(dx*.7,arch,dx,dy);
  g.strokeStyle=glint;g.lineWidth=.94;g.stroke();
  for(let k=1;k<=31;k++){
   const f=k/31;
   const px=dx*f*(1.4-.4*f),py=2*f*(1-f)*arch+dy*f*f;
   const len=(4+8*random())*sin(f*PI);
   g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px+dx*.08,py+len*.3,px+dx*.08,py+len);
   g.quadraticCurveTo(px+dx*.042,py+len*.25,px,py);
   g.fillStyle=k%3?shade:glint;g.fill()
  }
 }
 for(let i=0;i<5;i++)dot(g,i*1.9-5,1+2*random(),2,i%2?glint:shade);
 g.restore()
}
function shoreline(w,height,phone,density){
 const g=sheet(w,height,density);
 let seed=918742;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const d=height/198;
 g.translate(0,height-3*d);
 const haze=g.createLinearGradient(0,-107*d,0,0);
 haze.addColorStop(0,'#175b5200');haze.addColorStop(1,'#427b675e');
 g.fillStyle=haze;g.fillRect(0,-107*d,w,107*d);
 // Fine, uninterrupted ridge lines sit behind the silhouetted palms.
 for(let row=0;row<5;row++){
  const ridge=new Path2D();
  for(let k=0;k<=270;k++){
   const p=k/270,x=w*p,q=p*8+row*1.27;
   const y=d*(9*row-42+(9*sin(q*1.9)+4*sin(q*4.54)+2*sin(q*11)+sin(q*39))*(1-row*.09));
   ridge.lineTo(x,y);
  }
  ridge.lineTo(w,0);ridge.lineTo(0,0);
  g.fillStyle=['#285352','#214141','#163638','#102c2e','#0d2327'][row];g.fill(ridge);
  g.lineWidth=d*.57;g.strokeStyle='#939765';g.stroke(ridge)
 }
 for(const bank of [-1,1]){
  const count=phone?16:37;
  for(let j=0;j<count;j++){
   const p=random()**1.4,k=1-p;
   const x=bank===-1?p*w*.39:w*(1-p*.37);
   const height=(17+(random()*.58+.42)*57*k)*d;
   palm(g,x,0,height,.08+random()*.33,random,false)
  }
 }
 for(let j=0;j<155;j++){
  const x=random()*w;
  if(x/w>.40&&x/w<.67)continue;
  dot(g,x,-random()*4*d,(1.9+random()*5)*d,ink);
 }
 for(const [x,size] of [[.011,.83],[.033,.65],[.063,.44],[.923,.51],[.959,.71],[.991,1]]){
  palm(g,w*x,0,size*145*d,random()*.19,random,true);
 }
 path(g,'M0 0H'+w,edge,null,.83);
 return g.canvas
}

export function backwater(){
 let shore,boat,w,h,phone,d,base,span,bank;
 function resize(width,height,narrow){
  if(width===w&&height===h&&phone===narrow)return;
  w=width;h=height;phone=narrow;
  // Leave a clear interval for text, both over and under the night sky.
  const short=phone&&h<715;
  base=h*(phone?(short?.412:.463):.801);
  span=phone?h*.045:min(h*.074,max(12,h-base-(h<=650?60:94)));
  d=min(w*(phone?.14:.099),h*(phone?.067:.17));
  bank=phone?h*.139:min(h*.212,w*.17);
  shore=null
 }
 function draw(g,s,t,cx,a,quality){
  if(!a||!w||!h)return;
  if(!shore){
   const density=min(1.5,devicePixelRatio,2200/w);
   shore=shoreline(w,bank,phone,density);
   boat??=kettuvallam()
  }
  g.save();
  const fade=clamp(a);
  // Sweep from warm heart to cool scan and the three overlapping voices.
  const hues=['#ff9256','#8adfff','#fbaaf0'];
  const q=min(2,max(0,s)),i=Math.floor(q),u=smooth(.05,.89,q-i);
  const p=mix(phone?.20:.443,phone?.73:.628,clamp((s+.45)/3));
  const bx=p*w+sin(t*.33)*d*.04;
  const by=base+span*.18+sin(t*2.8)*span*.014;
  const location=clamp((s-.55)/.9);
  const glint=exp(-((t*1.2%1-.25)**2)/.012);
  g.globalAlpha=fade*.89;
  g.drawImage(shore,0,base-bank,w,bank);
  const water=g.createLinearGradient(0,base,0,base+span);
  water.addColorStop(0,'#153836');water.addColorStop(1,'#09192300');
  g.fillStyle=water;g.fillRect(0,base-2,w,span+2);
  g.translate(0,base);
  const n=quality?20:12;
  for(let j=0;j<n;j++){
   const k=(j+1)/n,v=k*span;
   g.globalAlpha=fade*(1-k)*.64;
   g.strokeStyle=j%2?'#5b9891':'#6d9c77';
   g.lineWidth=.52;
   g.beginPath();
   for(let r=0;r<26;r++){
    const phase=j*134.8+r*12.31;
    const x=w*(r+.23*sin(phase+t*.31))/26;
    const y=v+span*.017*sin(phase*5+2*t);
    const len=(.52+.38*sin(phase*13+t))*w*.042;
    g.moveTo(x,y);g.lineTo(x+len,y+.8*sin(phase+t*.81))
   }
   g.stroke();
  }
  // Broken reflections follow the subject and the houseboat separately.
  for(const [tone,weight] of [[hues[i],1-u],[hues[min(i+1,2)],u],[gold,1]]){
   if(weight<.005)continue;
   const lantern=tone===gold;
   g.strokeStyle=tone;
   for(let j=0;j<n;j++){
    const k=j/n,l=.05+.95*abs(sin(j*4.2+2.4*t));
    const width=lantern?d*(.31+k*.51):w*(.09+.056*glint*(1-q)+.073*location+.024*sin(t*3+8*k));
    const x=(lantern?bx:cx)+.19*width*sin(t+j*22.85);
    const y=span*(lantern?.21+.79*k:k);
    g.globalAlpha=fade*weight*(1-k)*(.37+.32*l);
    g.lineWidth=(.38+.79*l)*min(1.8,span/39+.4);
    g.beginPath();
    g.moveTo(x-width*l*.57,y);g.lineTo(x+width*l*.05,y);
    g.moveTo(x+width*l*.2,y);g.lineTo(x+width*l*.53,y+.3);
    g.stroke()
   }
  }
  g.translate(bx,by-base);
  g.rotate(sin(t*1.3)*.011);
  g.globalAlpha=fade;
  g.drawImage(boat,-d*.5,-d*.294,d,d*.335);
  g.beginPath();
  g.moveTo(-d*.62,0);g.lineTo(d*.68,0);g.moveTo(-d*.51,.02*d);g.lineTo(d*.39,.02*d);
  g.lineWidth=.86;g.strokeStyle=gold;g.stroke();
  g.restore()
 }
 return {resize,draw}
}
