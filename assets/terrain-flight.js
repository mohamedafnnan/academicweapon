// A fictional six-wheel test bed. The tyre contacts, mesh and lidar fan all
// sample the same continuous surface. Travel follows the page, not the clock.
const {sin,cos,min,max,abs,pow,sqrt,exp,PI}=Math,T=2*PI;
const clamp=n=>min(1,max(0,n));
const mix=(a,b,k)=>a+(b-a)*k;
const noise=i=>{const r=sin(i*324.117)*3817.75;return r-Math.floor(r)};
const coal='#0d0c17',iron='#251a20',rust='#9e4725',sand='#f59d60',shell='#ffe5ba',light='#fff9df',gold='#ff833b',ice='#91f9ff';
function altitude(x,z){
 const r=clamp((abs(z)-2.1)*.13);
 return .12*sin(.92*x+.84*z)+.077*cos(1.99*x-.85*z)+.058*sin(2.63*x+3.11*z)+.027*cos(4.4*x+2.77*z)
   +r*r*(1.27+.84*sin(.74*x+.57*z)+.62*cos(1.15*z-.08*x)+.21*cos(2.38*x+2.28*z))+.12*sin(.54*x+.33*z)
}
let cached,terrainLayer;
export function terrain(target,w,h,u,t){
 // Sky, specular facets and geometry follow only the scroll position.
 // Cache these at rest so idle frames need only the lidar fan and sparks.
 if(!w||!h)return;
 const cacheable=typeof document!=='undefined'&&target.getTransform;
 let g=target;
 if(cacheable){
  const scale=min(1.65,max(.45,abs(target.getTransform().a)),sqrt(1160000/(w*h)));
  const width=Math.ceil(w*scale),height=Math.ceil(h*scale);
  if(!terrainLayer){
   const c=document.createElement('canvas');terrainLayer=c.getContext('2d')
  }
  if(terrainLayer){
   g=terrainLayer;const c=g.canvas;
   if(c.width!==width||c.height!==height){c.width=width;c.height=height;cached=null}
   g.setTransform(width/w,0,0,height/h,0,0)
  }
 }
 g.save();
 let fade=g.globalAlpha;const phone=w<=760&&h>w*.97;
 const size=(phone?min(w*.149,h*.078):min(w*.0705,h*.122))*(.93+.095*sin(u*PI));
 const cx=w*(phone?.49:.70)+size*(u-.5)*.26,cy=h*(phone?.30:.526)+size*1.37;
 const d=15.3,turn=.25+.53*u,dx=cos(turn),dz=sin(turn),pitch=.224+.071*sin(3.8*u),c=cos(pitch),s=sin(pitch);
 const travel=20*u,sky=cy-size*d*s/c,thin=max(.48,size*.008);
 function camera(x,y,z){
  const k=size*d/(d-z*c-y*s);
  return [cx+k*x,cy+k*(s*z-c*y)]
 }
 function project(x,y,z){return camera(x*dx-z*dz,y,x*dz+z*dx)}
 function ground(x,z,offset=0){return project(x,altitude(x+travel,z)+offset,z)}
 function alpha(a){g.globalAlpha=fade*clamp(a)}
 function pen(color,width=thin,a=1){g.strokeStyle=color;g.lineWidth=width;alpha(a);g.stroke()}
 function wash(color,a=1){g.fillStyle=color;alpha(a);g.fill()}
 function path(points,close=false){
  g.beginPath();for(const p of points)g.lineTo(p[0],p[1]);if(close)g.closePath()
 }
 function line(a,b,color,width=thin,opacity=1){path([a,b]);pen(color,width,opacity)}
 function poly(points,color,edge,width,opacity=1){
  path(points,true);wash(color,opacity);if(edge)pen(edge,width,opacity)
 }
 function circle(x,y,r,col,edge,width,a=1){
  g.beginPath();g.arc(x,y,r,0,T);if(col)wash(col,a);if(edge)pen(edge,width,a)
 }
 function gradient(l,stops){for(const [p,col] of stops)l.addColorStop(p,col);return l}
 function glow(x,y,r,col,a=1){
  const l=gradient(g.createRadialGradient(x,y,0,x,y,r),[[0,col],[1,col+'00']]);
  alpha(a);g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function star(x,y,r,col,a){
  glow(x,y,r*5,col,.58*a);glow(x,y,r*1.5,col,a);
  const ray=gradient(g.createLinearGradient(x-r*8,y,x+r*8,y),[[0,col+'00'],[.5,light],[1,col+'00']]);
  alpha(a);g.fillStyle=ray;g.fillRect(x-r*8,y-.08*r,r*16,.16*r);
  circle(x,y,.41*r,light,null,0,a)
 }
 g.lineCap='round';g.lineJoin='round';
 // Five elevation profiles with varying depths.
 const px=cx-size*(1.60+.54*u),py=max(size*1.54,sky-size*.03),R=size*1.03;
 const paint=g===target||!cached||w!==cached.w||h!==cached.h||u!==cached.u;
 if(paint){
 const skyWash=gradient(g.createLinearGradient(0,sky-size*4,0,sky+size*6),[[0,'#050712'],[.24,'#291320'],[.41,'#974126'],[.56,'#361728'],[1,'#050610']]);
 alpha(1);g.fillStyle=skyWash;g.fillRect(0,0,w,h);
 glow(cx,sky,size*5.4,'#ff6b23',.41);glow(px,py+R*.32,R*2.9,'#ffa456',.76);
 for(let j=0;j<5;j++){
  const y0=sky+size*(1.05+j*.28);
  const ridge=[];
  for(let n=0;n<=220;n++){
   const x=w*n/220,xx=(x-cx)/size,z=xx*(.73+.24*j)+u*(.75+1.16*j)+j*28;
   const amp=.23+.88*clamp(abs(xx)*.34);
   const v=sin(z*.9)+.75*sin(1.81*z+1.8)+.27*sin(4.71*z)+.17*cos(z*10.5)+.068*cos(z*22)+.05*sin(z*44);
   ridge.push([x,y0-size*amp*(.72+.54*v)])
  }
  path([...ridge,[w,h],[0,h]],true);wash(['#b64e27','#85302a','#5c1d25','#411727','#26101c'][j]);
  path(ridge);pen('#ff9064',thin*.9,.54);
  if(j>0){
   for(let k=1;k<7;k++){
    g.beginPath();for(const [x,y]of ridge)g.lineTo(x,mix(y,y0+.28*size,k*.102)+size*.03*k);
    pen(sand,thin*.52,.12)
   }
  }
 }
 glow(px,sky+size*.87,size*2.8,'#ff9237',.34);
 // Perspective terrain strips sampled at equal intervals in projected depth.
 // The next strip covers hidden lines from the previous one.
 const columns=phone?48:82,rows=phone?31:46,spread=w/columns;
 let last;
 for(let j=0;j<=rows;j++){
  const k=.245+.025*j*52/rows;
  const z=d*(1-1/k)/c,pts=[];
  const off=(travel*dx*size)%spread;
  for(let n=-1;n<=columns+2;n++){
   const x=(n*spread-cx-off)/(size*k);
   const far=z<-6?-6-7*Math.log1p((-z-6)/7):z;
   const level=altitude(travel+x*dx+far*dz,-x*dz+far*dx);
   pts.push(camera(x,level,z))
  }
  const tone=.28+.72*clamp((k-.26)*1.6),a=tone*(1-.86*clamp((k-1.1)*2.5));
  path([...pts,[pts.at(-1)[0],h],[pts[0][0],h]],true);
  wash(j<11?'#33141f':j<21?'#23101c':'#130e19');
  path(pts);pen(j%5?'#ec5932':'#ffab63',thin*(j%5?.77:1.31),a*.93);
  if(last){
   g.beginPath();
   for(let n=1;n<pts.length;n++){
    g.moveTo(...last[n]);g.lineTo(...pts[n])
   }
   pen('#ff7945',thin*.67,a*.77);
   g.beginPath();
   for(let n=1;n<pts.length;n++){
    g.moveTo(...last[n-1]);g.lineTo(...pts[n])
   }
   pen('#ed4a25',thin*.64,a*.34)
  }
  last=pts;
  for(let n=0;n<pts.length;n++){
   const [x,y]=pts[n];
   if((j+n)%3===0){alpha(.65*a);g.fillStyle=sand;g.fillRect(x-1,y-1,1.8,1.8)}
  }
 }
 // Long parallel tread marks and contact shadows.
 for(const side of [-1,1]){
  for(let j=0;j<30;j++){
   const x=-1.72-j*.23-((travel%.23));
   line(ground(x,side*1.12-.16),ground(x-.04,side*1.12+.16),gold,.044*size,.46*(1-j/30))
  }
 }
 const shadow=ground(0,0);
 g.save();g.translate(...shadow);g.rotate(.23*dz);g.scale(1,.24);glow(0,0,3.85*size,'#090714',1);glow(0,0,2.8*size,'#03030b',1);g.restore();
 glow(cx+1.3*size,sky+size*2.18,size*2.38,'#fe501d',.31);
 glow(px,sky+size*1.44,size*1.96,'#ff8347',.32);
 }
 // Three axles on two rocker arms. A least-squares plane through the six
 // contacts supplies the platform height, pitch and roll.
 const tyre=.467,span=1.65,track=1.12;
 let Y=0,tilt=0,bank=0;
 for(const x of [-span,0,span])for(const z of [-track,track]){
  const v=altitude(x+travel,z);Y+=v/6;tilt+=x*v/(4*span*span);bank+=z*v/(6*track*track)
 }
 const pos=(x,y,z)=>project(x-tilt*y,Y+y+x*tilt+z*bank,z-bank*y);
 const arm=(a,b,r,col=sand)=>{
  line(a,b,coal,size*r);line(a,b,col,size*r*.67);
  line([a[0],a[1]-size*r*.17],[b[0],b[1]-size*r*.17],light,size*r*.1,.7)
 };
 function box(x,y,z,a,b,f,top=shell,long=rust,front=iron,edge=sand){
  const x0=x-a/2,x1=x+a/2,y0=y-b/2,y1=y+b/2,z0=z-f/2,z1=z+f/2;
  const A=pos(x0,y1,z1),B=pos(x1,y1,z1),C=pos(x1,y1,z0),D=pos(x0,y1,z0),E=pos(x1,y0,z1);
  poly([A,B,E,pos(x0,y0,z1)],long,edge,thin*.78);
  poly([B,C,pos(x1,y0,z0),E],front,edge,thin*.78);
  poly([A,B,C,D],top,edge,thin*.78)
 }
 function wheel(x,z){
  const y=altitude(x+travel,z)+tyre,rotation=-travel/tyre;
  const on=(a,r,k)=>project(x+cos(a)*r,y+sin(a)*r,z+k);
  function disc(r,k,fill,stroke,n=32){
   const pts=[];
   for(let j=0;j<n;j++)pts.push(on(j*T/n,r,k));
   poly(pts,fill,stroke,thin*.92)
  }
  const point=ground(x,z);
  g.save();g.translate(...point);g.scale(1,.22);glow(0,0,size*.76,'#03020c',1);g.restore();
  disc(tyre,-.18,coal,rust);
  for(let i=0;i<22;i++){
   const a=rotation+i*T/22,b=a+.235;
   if(sin(a)*s+cos(a)*dz<-.13)continue;
   const col=sin(a)>.6?'#7f4736':iron;
   poly([on(a,tyre,-.18),on(b,tyre,-.18),on(b,tyre,.18),on(a,tyre,.18)],col,coal);
   path([on(a,tyre+.007,-.19),on(a+.07,tyre+.014,0),on(a,tyre+.007,.19)]);pen(sand,thin*1.4,.78)
  }
  disc(tyre,.18,coal,gold);disc(tyre*.79,.19,iron,rust);disc(tyre*.68,.2,'#281923',shell);
  for(let i=0;i<14;i++){
   const a=rotation+i*T/14;
   poly([on(a,.12,.21),on(a+.235,.28,.21),on(a+.36,.28,.21),on(a+.18,.12,.21)],i%2?sand:rust);
   line(on(a,.36,.191),on(a+.04,.45,.191),rust,thin)
  }
  disc(.152,.22,shell,coal,8);disc(.11,.24,rust,gold);disc(.059,.25,coal,shell);
  const [bx,by]=on(1.91,.416,.2);
  glow(bx,by,size*.128,'#ff8f3a',.64)
 }
 function axle(side){
  const z=side*track;
  for(const x of [-span,0,span]){
   const hub=ground(x,z,tyre),joint=pos(x*.65,1.06,z*.84);
   arm(hub,joint,.178,sand);arm(hub,pos(x*.87,1.02,z*.52),.105,rust);
   arm(hub,pos(x*.43+.39,.97,z*.94),.068,shell);
   circle(...joint,size*.091,iron,sand,thin*2);
   wheel(x,z)
  }
 }
 if(paint){
 axle(-1);
 box(0,1.017,0,3.02,.285,1.53,iron,rust,iron);
 box(0,1.31,0,3.63,.445,1.72,sand,'#b75223','#3e201f');
 for(let j=0;j<4;j++){
  const x=j*.86-1.28;
  box(x,1.34,.873,.79,.306,.04,sand,j===3?gold:'#60302a',coal,rust);
  if(j!==3)for(let k=0;k<9;k++)line(pos(x-.32+.078*k,1.43,.918),pos(x-.32+.078*k,1.21,.918),coal,size*.034);
  for(const a of [-1,1])circle(...pos(x+a*.325,1.46,.91),size*.017,shell)
 }
 box(0,1.57,0,3.92,.094,1.92,shell,sand,iron);
 // Folded photovoltaic deck, service housings, thermal shields.
 box(-.7,1.67,0,2.37,.085,1.88,coal,iron,rust);
 for(let j=0;j<=11;j++)line(pos(-1.86+j*.21,1.718,-.91),pos(-1.86+j*.21,1.718,.91),'#b1bfd7',thin,.77);
 for(let j=0;j<=5;j++)line(pos(-1.86,1.718,j*.36-.9),pos(.45,1.718,j*.36-.9),sand,thin,.66);
 box(1.24,1.71,0,1.11,.24,1.34,light,shell,'#9f4920');
 box(1.22,1.86,0,.96,.086,.76,sand,rust,coal);
 for(let j=0;j<6;j++)box(.88+j*.135,1.92,.08,.052,.06,.64,shell,sand,iron);
 box(-1.48,1.92,-.43,.43,.41,.31,shell,gold,coal);
 for(let j=0;j<2;j++){
  const base=pos(-1.48+j*.22,2.08,-.43);
  const tip=pos(-1.54+j*.22,2.88-.34*j,-.43);
  arm(base,tip,.035,shell);circle(...tip,size*.026,gold);
  if(!j)star(...tip,size*.042,'#ff401e',.84)
 }
 for(const z of [-.59,.59]){
  box(1.838,1.37,z,.16,.17,.36,shell,rust,coal);
  star(...pos(1.924,1.36,z),size*.088,'#ffaa55',1)
 }
 // Articulated camera mast. Two distinct lenses are inset into the housing.
 arm(pos(.5,1.8,0),pos(.87,2.91,0),.17,shell);
 arm(pos(1.41,1.9,0),pos(.81,2.67,0),.105,sand);
 arm(pos(.2,1.7,-.11),pos(.79,2.77,-.11),.06,gold);
 box(.79,2.72,0,.32,.23,.44,light,sand,coal);
 box(.85,3.015,0,.54,.43,1.16,light,shell,coal);
 box(.85,3.25,0,.68,.069,1.31,light,sand,coal);
 box(.88,3.365,0,.28,.18,.43,shell,rust,iron);
 for(const z of [-.31,.31]){
  const [x,y]=pos(1.144,3.015,z);
  const r=.148*size;
  g.save();g.translate(x,y);g.rotate(-pitch);g.scale(max(.44,dz),1);
  circle(0,0,r,coal,shell,thin*1.4);circle(0,0,r*.71,'#134259','#6797ad',thin);
  circle(0,0,r*.49,coal,ice,thin*.5);circle(-r*.18,-r*.31,r*.18,ice);
  g.restore()
 }
 for(let j=0;j<3;j++)line(pos(.7+j*.098,3.12,.592),pos(.7+j*.098,2.96,.592),iron,thin*2.3);
 const joint=pos(.45,1.75,.22),lead=pos(.74,2.85,.21);
 g.beginPath();g.moveTo(...joint);g.bezierCurveTo(joint[0]-.39*size,joint[1]-.4*size,lead[0]-.52*size,lead[1]+.16*size,...lead);
 pen(coal,.038*size);pen(sand,.016*size);
 axle(1);
 const backdrop=gradient(g.createLinearGradient(0,0,0,h),phone?[[0,'#0607119d'],[.17,'#06071100'],[.39,'#06071100'],[.55,'#060711'],[1,'#060711']]:[[0,'#060711ca'],[.23,'#06071100'],[.72,'#06071100'],[1,'#060711']]);
 alpha(1);g.fillStyle=backdrop;g.fillRect(0,0,w,h);
 if(!phone){
  const edge=gradient(g.createLinearGradient(0,0,w,0),[[0,'#060711'],[.24,'#060711f5'],[.39,'#060711cf'],[.555,'#06071100'],[.87,'#06071100'],[1,'#060711bb']]);
  g.fillStyle=edge;g.fillRect(0,0,w,h)
 }
 }
 if(g!==target){
  const bitmap=g.canvas;g.restore();g=target;g.save();fade=g.globalAlpha;
  g.drawImage(bitmap,0,0,w,h);cached={w,h,u}
 }
 // Range scan. Every ray terminates at a sample of the rolling ground.
 const beacon=pos(1.018,3.388,0),hit=[];
 const range=3.14+.36*sin(u*13+t*.56),sweep=.5+.49*sin(t*1.74+u*17);
 for(let i=0;i<=58;i++){
  const a=(i/58-.42)*1.62;
  hit.push(ground(range*cos(a),range*sin(a),.02))
 }
 g.save();g.globalCompositeOperation='lighter';
 const fan=gradient(g.createLinearGradient(...beacon,...hit[32]),[[0,'#ffeeac'],[.25,'#ff7c28'],[1,'#ed3717']]);
 poly([beacon,...hit],fan,null,0,.145);
 for(let i=0;i<hit.length;i+=2){
  const p=hit[i];
  line(beacon,p,fan,thin,.115+.35*exp(-.018*(i-sweep*58)**2));
  circle(...p,thin*1.8,light)
 }
 path(hit);pen(gold,thin*8,.18);pen(shell,thin*1.4,.84);
 const j=sweep*58|0,beam=hit[j].map((v,i)=>mix(v,hit[j+1][i],sweep*58-j));
 line(beacon,beam,light,thin*1.6,.91);
 star(...beam,size*.13,'#ff772e',1);
 star(...beacon,size*.10,'#ff6f25',.91);
 for(let i=0;i<117;i++){
  const v=noise(i*7),x=cx+size*((312+11*noise(i+45)-u*3-.06*t)%11-5.5),y=cy+size*(3*v-.86-.22*sin(t+i));
  alpha((.23+.38*noise(i+682))*clamp((phone?.53:.95)*10-y/h*10)*clamp((x/w-(phone?0:.46))*12));g.fillStyle=i%2?shell:gold;
  const q=thin*(.6+1.7*v);g.fillRect(x,y,q,q)
 }
 g.restore();

 g.restore()
}
