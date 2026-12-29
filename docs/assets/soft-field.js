// Orthographic camera with a small perspective correction. Use the same
// coordinates, orientation and timing as the shader, with a sparser sample.
export function software(canvas){
 const g=canvas.getContext('2d',{alpha:false});
 if(!g)throw Error('No 2D context');
 canvas.dataset.renderer='canvas';
 const {sin,cos,sqrt,exp,max,min}=Math;
 const colors=['#adff38','#37ebff','#ff8240'];
 return function draw(a,b,src,dst,v,pose,clock,scale,spread,mx,my,hit,hover){
  const w=canvas.width,h=canvas.height;
  g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,w,h);
  g.globalCompositeOperation='lighter';g.fillStyle=colors[dst];
  const [yaw,pitch,offset,roll]=pose,c=cos(yaw),s=sin(yaw),p=cos(pitch),q=sin(pitch),l=cos(roll),r=sin(roll);
  const step=w*h<470000?36:24,base=max(1.2,scale*.055),scatter=spread*10+v*(1-v)*7;
  for(let i=0;i<b.length;i+=step){
   const phase=(i*17%1231)/1231,amt=(1+.003*sin(phase*30+clock))*22/32767;
   const x=(a[i]+(b[i]-a[i])*v)*amt+(phase-.5)*scatter;
   const y=(a[i+1]+(b[i+1]-a[i+1])*v)*amt+((i*43%2311)/2311-.5)*scatter;
   const z=(a[i+2]+(b[i+2]-a[i+2])*v)*amt+((i*19%719)/719-.5)*scatter;
   const tx=x*c-(q*y+p*z)*s,ty=p*y-q*z,tz=x*s+(q*y+p*z)*c;
   const nz=(b[i+3]*s+(b[i+4]*q+b[i+5]*p)*c)/16384;
   const projection=42/(42-tz);
   let u=(tx*l-ty*r+offset)*projection,o=(tx*r+ty*l)*projection;
   if(hit<1.7||hover){
    const dx=u-mx,dy=o-my,d=sqrt(dx*dx+dy*dy),k=(exp(-Math.abs(d-14*hit))*max(0,1-.58*hit)+(hover?.42*exp(-.15*d*d):0))/(.2+d);
    u+=dx*k;o+=dy*k
   }
   const rad=base*(.62+phase*phase)*projection;
   g.globalAlpha=min(1,(nz>0?.32:.065)*(.7+phase)*max(.3,1+tz*.075));
   g.fillRect(w*.5+scale*u,h*.503-scale*o,rad,rad)
  }
  g.globalAlpha=1
 }
}
