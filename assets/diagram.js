// Orthographic projection of the detector, drawn from back to front.
export function diagram(holder){
 const c=document.createElement('canvas'),g=c.getContext('2d');
 if(!g)throw Error('Canvas unavailable');
 c.setAttribute('aria-hidden','true');c.dataset.renderer='canvas';holder.append(c);
 let angle=0,spacing=0,yaw=0,spread=0,frame=0;
 function draw(){
  cancelAnimationFrame(frame);
  const w=c.width,h=c.height,u=Math.min(w/10,h/6.2);
  angle+=(yaw-angle)*.2;spacing+=(spread-spacing)*.16;
  const theta=angle*Math.PI/180+.5,k=Math.sin(theta),l=Math.cos(theta);
  g.resetTransform();g.clearRect(0,0,w,h);g.translate(w/2,h/2);g.scale(u,u);g.rotate(-.22);
  const dark='#10202b',ink='#273d47',steel='#b4cdd2',gold='#f09a5c';
  function circle(r,color,border,width=.05){
   g.beginPath();g.arc(0,0,r,0,Math.PI*2);
   if(color){g.fillStyle=color;g.fill()}
   if(border){g.strokeStyle=border;g.lineWidth=width;g.stroke()}
  }
  function plane(i,offset,paint){
   const x=[-1.06,-.22,.32,.95][i]+(i-1.5)*spacing*.011+offset;
   g.save();g.transform(-k,.32*l,0,1,x*l,.32*x*k);paint();g.restore()
  }
  for(const i of k>=0?[0,1,2,3]:[3,2,1,0]){
   if(!i){
    for(let n=-30;n<=30;n++)plane(i,n*(k<0?-1:1)/52,()=>{
     circle(1.36,ink,n===30?gold:n%6?dark:steel,n===30?.13:.035);
     if(n===30){circle(1.12,dark,steel);circle(.68,ink)}
    })
   }else if(i===1)plane(i,0,()=>{
    g.fillStyle='#086757';g.fillRect(-1,-1,2,2);
    g.fillStyle=dark;g.fillRect(-.64,-.64,1.28,1.28);
    g.fillStyle=gold;
    for(let j=-4;j<=4;j++)for(const x of [-.91,.7])g.fillRect(x,.18*j-.03,.21,.06);
    g.fillStyle=steel;g.fillRect(-.49,-.49,.98,.98);g.fillStyle='#88fff1';g.fillRect(-.4,-.4,.8,.8)
   });
   else if(i===2){
    for(let n=-4;n<=4;n++)plane(i,n*.055,()=>circle(1.14,null,n%2?gold:ink,.12));
    plane(i,.21,()=>{circle(.88,null,dark,.46);circle(.7,null,steel)})
   }else plane(i,0,()=>{
    const glass=g.createRadialGradient(-.36,-.56,.02,0,0,1.08);
    ['#cbffff','#327f9d','#052139','#127e8e'].forEach((v,j)=>glass.addColorStop([0,.19,.74,1][j],v));
    circle(1.1,glass,steel,.36);circle(1.01,null,ink,.12);
    for(let n=0;n<12;n++){g.rotate(Math.PI/6);g.save();g.translate(1.15,0);circle(.045,gold);g.restore()}
   })
  }
  if(Math.abs(yaw-angle)+Math.abs(spread-spacing)>.02)frame=requestAnimationFrame(draw)
 }
 const ro=new ResizeObserver(()=>{c.width=holder.clientWidth*1.6;c.height=holder.clientHeight*1.6;draw()});
 ro.observe(holder);
 return {set(a,s){yaw=a;spread=s;draw()},stop(){ro.disconnect();cancelAnimationFrame(frame);c.remove()}}
}
