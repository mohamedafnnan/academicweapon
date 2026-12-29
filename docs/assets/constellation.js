const projectBase=new URL('../',import.meta.url).pathname;
// Software point renderer for the three forms. Each point keeps a stable
// identity as the user scrolls. Surface light and the depth prepass are
// evaluated on the rotated model so a turn changes the actual silhouette.
const {sin,cos,min,max,abs,sqrt,round,floor,exp,PI}=Math;
const N=76000,models=[],promises=[];
export const clamp=x=>min(1,max(0,x));
export const mix=(a,b,v)=>a+(b-a)*v;
export function smooth(a,b,t){t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
const names=['heart','brain','face'];
export function loadClouds(){
 return names.map((key,i)=>promises[i]??=fetch(projectBase+'assets/'+key+'.bin').then(r=>{
  if(!r.ok)throw Error(key);return r.arrayBuffer()
 }).then(bytes=>{
  const a=new Int16Array(bytes);
  if(a.length!==N*6)throw Error('Incomplete geometry');
  const data=new Float32Array(N*7);
  for(let j=0,k=0;j<a.length;j+=6,k+=7){
   data[k]=a[j]/32767*22;data[k+1]=a[j+1]/32767*22;data[k+2]=a[j+2]/32767*22;
   const d=Math.hypot(a[j+3],a[j+4],a[j+5])||1;
   data[k+3]=a[j+3]/d;data[k+4]=a[j+4]/d;data[k+5]=a[j+5]/d;
   data[k+6]=d/16384
  }
  models[i]=data
 }).catch(()=>{promises[i]=null}))
}
export function constellation(){
 const buffer=document.createElement('canvas'),ctx=buffer.getContext('2d',{alpha:false});
 const pat=new Float32Array(N*4),out=new Float32Array(N*4);
 let seed=5821;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let j=0;j<N*4;j++)pat[j]=rand();
 let side=0,bytes,depth,bins,table=new Uint32Array(1024);
 function allocate(s){
  if(side===s)return;
  side=buffer.width=buffer.height=s;
  bytes=ctx.createImageData(s,s);
  bins=new Float32Array(s*s);
  depth=new Float32Array(s*s)
 }
 const colors=[[[255,33,54],[255,125,52],[255,243,184]],[[20,105,242],[60,255,239],[221,255,255]],[[121,49,255],[247,136,255],[252,239,255]]];
 function ramp(i,d,v){
  const A=colors[i],B=colors[d];
  for(let j=0;j<1024;j++){
   const z=j/320;
   let color=0xff000000;
   for(let k=0;k<3;k++){
    const a=mix(A[0][k],B[0][k],v),b=mix(A[1][k],B[1][k],v),c=mix(A[2][k],B[2][k],v);
    const h=z<1?a*z:z<2?mix(a,b,z-1):mix(b,c,clamp(z-2));
    color|=round(h)<<(8*k)
   }
   table[j]=color
  }
 }
 function pose(i,scroll,time,pointer){
  const v=clamp(scroll-i+.5);
  let yaw=[.32,.34,1.24][i]+[1.3,2.35,-1.41][i]*v-.4*(i===0);
  yaw+=.07*sin(time*.65)+pointer*.25;
  const tilt=[-.12,.22,-.055][i]+.074*cos(time*.56)+.35*(v-.5);
  const roll=[.135,-.13,.04][i]+.1*(.5-v);
  const ca=cos(yaw),sa=sin(yaw),cb=cos(tilt),sb=sin(tilt),cc=cos(roll),sc=sin(roll);
  const beat=(time*1.05+scroll*.48)%1;
  const phase=exp(-((beat-.247)**2)/.0029)-.39*exp(-((beat-.409)**2)/.008);
  const factor=i===0?.95+.072*phase:i===1?1.02:.96;
  return [ca*cc,-sa*sb*cc-cb*sc,-sa*cb*cc+sb*sc,ca*sc,-sa*sb*sc+cb*cc,-sa*cb*sc-sb*cc,sa,ca*sb,ca*cb,factor]
 }
 return function points(g,x,y,size,s,time,ptr,swirl,quality){
  const id=min(2,max(0,floor(s))),dest=min(2,id+1);
  if(!models[id])return false;
  const a=models[id],b=models[dest]||a;
  const u=b===a?0:smooth(.24,.76,s-id),v=u*(1-u)*4;
  const t=pose(id,s,time,ptr),f=pose(dest,s,time,ptr);
  const scan=13-26*clamp((s-.55)/.9)+1.45*sin(time*1.5);
  allocate(size<465?552:quality?846:684);
  ramp(id,dest,u);
  depth.fill(-100);bins.fill(0);
  const ratio=side/29;
  const dissolve=max(smooth(-.31,-.86,s),smooth(2.14,2.58,s));
  const tornado=(v+.98*dissolve);
  const spin=swirl*2.6+time*.09;
  const CX=cos(spin),SX=sin(spin);
  for(let j=0,k=0;j<N*7;j+=7,k+=4){
   const seed=pat[k],r=pat[k+1],z0=pat[k+2],jitter=pat[k+3];
   const ax=a[j],ay=a[j+1],az=a[j+2],nx=a[j+3],ny=a[j+4],nz=a[j+5];
   let X=(t[0]*ax+t[1]*ay+t[2]*az)*t[9],Y=(t[3]*ax+t[4]*ay+t[5]*az)*t[9],Z=(t[6]*ax+t[7]*ay+t[8]*az)*t[9];
   let A=t[0]*nx+t[1]*ny+t[2]*nz,B=t[3]*nx+t[4]*ny+t[5]*nz,C=t[6]*nx+t[7]*ny+t[8]*nz,l=a[j+6];
   if(u>0){
    const ax=b[j],ay=b[j+1],az=b[j+2],nx=b[j+3],ny=b[j+4],nz=b[j+5],p=clamp(u+(seed-.5)*v*.86);
    X+=p*((f[0]*ax+f[1]*ay+f[2]*az)*f[9]-X);
    Y+=p*((f[3]*ax+f[4]*ay+f[5]*az)*f[9]-Y);
    Z+=p*((f[6]*ax+f[7]*ay+f[8]*az)*f[9]-Z);
    A+=p*((f[0]*nx+f[1]*ny+f[2]*nz)-A);B+=p*((f[3]*nx+f[4]*ny+f[5]*nz)-B);
    C+=p*((f[6]*nx+f[7]*ny+f[8]*nz)-C);l+=p*(b[j+6]-l)
   }
   if(tornado>0||r>.953){
    const m=(tornado*(.25+jitter**3*1.5)+max(0,r-.953)*5.75)*16;
    X+=m*((z0-.5)*CX-(seed-.5)*SX);Y+=m*((z0-.5)*SX+(seed-.5)*CX);Z+=m*(r-.5)
   }
   if(id===2&&X>1){const tail=(X-1)*r*r*r*.9;X+=tail*2;Y+=tail*(z0-.5)}
   const persp=ratio*49/(49-Z);
   const px=side*.5+X*persp,py=side*.5-Y*persp;
   if(px<3||px>=side-3||py<3||py>=side-3){out[k]=-1;continue}
   const loc=(px|0)+(py|0)*side;
   const il=max(0,-.58*A+.64*B+.49*C);
   const sweep=max(0,1-abs(Y-scan)/.5)*(id===1?1-u:u);
   const reflect=max(0,1-abs(C));
   const light=(.22+il*.73+reflect**3*.78+max(0,-A)*.16+sweep*1.06+v*.48)*l;
   const intensity=(C<-.15?.16:1)*(.5+jitter*1.1)*light*(.84+Z*.024)+.11*v;
   out[k]=px;out[k+1]=py;out[k+2]=Z;out[k+3]=intensity;
   if(C>-.12&&l<1.8&&Z>depth[loc])depth[loc]=Z
  }
  // Subpixel splats keep small highlights coherent while the camera turns.
  for(let k=0;k<N*4;k+=4){
   const px=out[k];if(px<0)continue;
   const py=out[k+1],z=out[k+2],dx=px-(px|0),dy=py-(py|0);
   const p=(px|0)+(py|0)*side;
   let f=out[k+3];
   if(z+.77<max(depth[p],depth[p+1],depth[p-1],depth[p+side],depth[p-side]))f*=.13+v*.52;
   const r=f*(1-dx),q=f*dx;
   bins[p]+=r*(1-dy);bins[p+1]+=q*(1-dy);bins[p+side]+=r*dy;bins[p+1+side]+=q*dy;
   if(f>.63){const h=f*.145;bins[p-1]+=h;bins[p+1]+=h;bins[p-side]+=h;bins[p+side]+=h}
  }
  const pixels=new Uint32Array(bytes.data.buffer),bright=side>730?720:side>600?596:485;
  for(let i=0;i<pixels.length;i++)pixels[i]=table[min(1023,(bins[i]*bright)|0)];
  ctx.putImageData(bytes,0,0);
  g.save();g.translate(x,y);g.globalCompositeOperation='lighter';
  g.drawImage(buffer,-size/2,-size/2,size,size);
  g.restore();
  return true
 }
}
