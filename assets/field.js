const projectBase=new URL('../',import.meta.url).pathname;
// An instrument for a field of 76,000 particles. No third-party graphics library.
const vs=`#version 300 es
precision highp float;
layout(location=0)in vec3 pa;
layout(location=1)in vec3 na;
layout(location=2)in vec3 pb;
layout(location=3)in vec3 nb;
uniform vec2 dims;
uniform vec4 view;
uniform vec4 pose;
uniform vec4 tap;
uniform vec3 tint;
uniform vec3 shadow;
uniform float scatter;uniform float pre;uniform float scale;
uniform float phase;
out vec3 ink;
float rnd(float a){
 uint x=uint(gl_VertexID)+uint(a);
 x=((x>>16u)^x)*0x45d9f3bu;
 x=((x>>16u)^x)*0x45d9f3bu;
 return float((x>>16u)^x)/4294967295.;
}
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){
 float seed=rnd(329482.),k=rnd(276309.),j=rnd(921156.),l=rnd(739724.);
 float time=view.z, t=smoothstep(.32*seed,.68+.32*seed,view.w), m=4.*t*(1.-t);
 vec3 p=mix(pa,pb,t)*22.;
 vec3 n=mix(na,nb,t)*2.;
 float level=length(n);
 n=normalize(n);
 p.yz=turn(pose.y)*p.yz;
 n.yz=turn(pose.y)*n.yz;
 p.xz=turn(pose.x)*p.xz;
 n.xz=turn(pose.x)*n.xz;
 p.xy=turn(pose.w)*p.xy;
 n.xy=turn(pose.w)*n.xy;
 p.x+=pose.z;
 float side=smoothstep(-2.,8.,p.x);
 float fleck=smoothstep(.43,1.,k);
 float dust=smoothstep(.942,1.,l);
 float tail=phase*pow(side,1.2)*fleck;
 if(phase>.8&&l>.73){float power=smoothstep(-.5,5.,p.x);tail+=power*power*(l-.73)*2.25;}
 p+=scatter*vec3(9.*sin(j*38.+time*.55),7.*cos(l*50.+time*.55),9.*sin(seed*32.+time*.4))*k;
 p+=m*vec3(sin(3.*seed+7.*j),cos(5.*k+time),sin(13.*k))*vec3(8.,6.,8.);
 p.y+=tail*(sin(.7*p.x+time+k*4.)+2.6*(seed-.5));
 p.x+=tail*(11.+8.*j);
 p+=dust*(vec3(k,seed,j)-.5)*11.;
 p+=n*(.016+.19*fleck)*sin(4.*seed+time+.37*p.y);
 float band=pow(.5+.5*cos(p.y*43.),4.);
 float persp=42./(42.-p.z);
 vec2 loc=p.xy*persp;
 vec2 dir=loc-tap.xy;
 float d=length(dir);
 float wave=exp(-abs(d-tap.z*14.)*1.3)*max(0.,1.-tap.z*.58);
 loc+=dir/(.2+d)*(.82*wave+tap.w*(.22+k*.35)*exp(-d*d*.16));
 vec3 sun=normalize(vec3(-.49,.74,.51));
 float light=max(dot(n,sun),0.);
 float edge=pow(1.-abs(n.z),2.);
 float depth=smoothstep(-1.5,5.1,p.z);
 float face=smoothstep(-.23,.19,n.z);
 float lit=(.16+light*.92+.76*edge+.23*depth)*(.105+.895*face);
 lit+=(1.-phase)*.31*face;lit*=level*(.62+.38*depth);
 float spark=pow(j,9.)*(.44+.47*sin(time*1.7+seed*50.));
 float scan=exp(-pow(abs(p.y-10.*sin(.42*time))*.97,2.));
 float value=(lit+.10*spark+.55*tail+.26*dust+.45*wave+.15*scan*face)*(.38+seed*.94);
 vec3 shade=mix(shadow,tint,smoothstep(.02,.88,lit + seed*.23));
 shade=mix(shade,vec3(1.),smoothstep(.44,1.08,lit)*.82+spark*.14);
 ink=(2.18-phase*.77)*(.78+band*.62)*shade*value*(1.-m*.4);
 gl_Position=vec4(2.*(view.xy+loc*scale)/dims-1.,.5-p.z/35.+pre*(.06+.14*m+.45*dust+.46*tail),1.);
 gl_PointSize=clamp((1.05+1.14*pow(j,4.)+1.1*spark+.5*wave)*persp*scale/26.5,1.06,7.)+pre*(1.-dust-fleck*.5)*scale*.124;
}`;
const fs=`#version 300 es
precision highp float;
in vec3 ink;
out vec4 colour;
void main(){
 vec2 pt=gl_PointCoord-.5;
 float w=max(0.,1.-4.*dot(pt,pt));
 colour=vec4(ink*w,1.);
}`;
const resources=['face','brain','rover'];
const poses=[[1.175,-.155,-.58,.096],[1.26,.42,0,-.08],[.87,.22,0,.015]];
const rgb=[[.74,1.,.08],[.04,.9,1.],[1.,.42,.045]];
const low=[[.18,.48,.056],[.05,.32,.71],[.56,.1,.012]];
const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
function program(gl){
 const p=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(p,s);gl.deleteShader(s);
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 gl.useProgram(p);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 return Object.fromEntries(['scatter','pre','view','dims','pose','tap','tint','shadow','scale','phase'].map(key=>[key,gl.getUniformLocation(p,key)]))
}
import {software} from './soft-field.js';
export function field(canvas,stopMotion,onFail,force2D=false){
 const gl=!force2D&&canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});
 const draw=gl?null:software(canvas);let spread=0;
 const un=gl&&program(gl),buffers=[];
 let pointCount=0,token=0,rot=0,tilt=0,target=0,pitch=0,down=false,over=false,src=0,dst=0,clock=1.9,anim=1;
 let ox=0,oy=0,mx=0,my=0,hit=3,dist=0,prev=0,req=0,dirty=true,visible=true,ready=false,paused=stopMotion,zoom=1;
 const bound=(x,a,b)=>Math.max(a,Math.min(b,x));
 function load(i){
  if(!buffers[i])buffers[i]=fetch(projectBase+'assets/'+resources[i]+'.bin').then(r=>{if(!r.ok)throw Error('Missing surface');return r.arrayBuffer()}).then(bytes=>{
   if(!gl)return new Int16Array(bytes);
   const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,bytes,gl.STATIC_DRAW);
   pointCount=bytes.byteLength/12;
   return b;
  });
  return buffers[i]
 }
 function bind(buffer,offset){
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(let i=0;i<2;i++){gl.vertexAttribPointer(i+offset,3,gl.SHORT,true,12,i*6);gl.enableVertexAttribArray(i+offset)}
 }
 function run(){
  dirty=true;
  if(ready&&visible&&!document.hidden&&!req)req=requestAnimationFrame(render)
 }
 let sizing,points;
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const dpr=Math.min(2,Math.max(1,Math.sqrt(2250000/Math.max(1,w*h))));
  canvas.width=w*dpr;canvas.height=h*dpr;
  if(gl)gl.viewport(0,0,canvas.width,canvas.height);
  zoom=Math.min(h/21.8,w/21.8);
  sizing=[canvas.width*.5,canvas.height*.497,zoom*dpr];
  if(gl)gl.uniform2f(un.dims,canvas.width,canvas.height);
  run()
 }
 function render(now){
  req=0;if(!visible||document.hidden||!ready)return;
  const ms=now-prev;
  if(!dirty&&ms<31){req=requestAnimationFrame(render);return}
  const dt=Math.min(.06,ms*.001);prev=now;dirty=false;
  const ease=paused?1:1-Math.exp(-dt*9);
  rot=mix(rot,target,ease);tilt=mix(tilt,pitch,ease);
  if(!paused)clock+=dt;
  anim=paused?1:Math.min(1,anim+dt*.82);
  hit=paused?3:hit+dt;
  const v=anim*anim*(3-2*anim);
  const a=blend(poses[src],poses[dst],v);
  a[0]+=rot+.064*Math.sin(clock*.57);
  a[1]+=tilt+.027*Math.sin(clock*.66);
  a[2]*=Math.max(0,Math.cos(rot));
  if(draw)draw(...points,src,dst,v,a,clock,sizing[2],spread,mx,my,hit,over&&!paused);
  else{
  gl.uniform4fv(un.pose,a);gl.uniform4f(un.tap,mx,my,hit,over&&!paused?1:0);
  gl.uniform4f(un.view,sizing[0],sizing[1],clock,anim);
  gl.uniform1f(un.phase,mix(src===0?1:.2,dst===0?1:.2,v));
  gl.uniform1f(un.scale,sizing[2]);gl.uniform3fv(un.tint,blend(rgb[src],rgb[dst],v));
  gl.uniform3fv(un.shadow,blend(low[src],low[dst],v));
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.colorMask(false,false,false,false);
  gl.uniform1f(un.pre,1);gl.drawArrays(gl.POINTS,0,pointCount);
  gl.depthMask(false);gl.colorMask(true,true,true,true);gl.uniform1f(un.pre,0);gl.drawArrays(gl.POINTS,0,pointCount);gl.depthMask(true);
  }
  canvas.classList.add('started');
  if(!paused)req=requestAnimationFrame(render)
 }
 async function scene(i){
  const id=++token;
  const [before,after]=await Promise.all([load(dst),load(i)]);
  if(id!==token||!canvas.isConnected)return;
  src=dst;dst=i;if(gl){bind(before,0);bind(after,2)}else points=[before,after];anim=ready?0:1;
  ready=true;target=pitch=0;run()
 }
 function point(e){const r=canvas.getBoundingClientRect();mx=(e.clientX-r.x-r.width*.5)/zoom;my=-(e.clientY-r.y-r.height*.503)/zoom}
 canvas.onpointerdown=e=>{down=true;ox=e.clientX;oy=e.clientY;dist=0;canvas.setPointerCapture(e.pointerId);point(e)};
 canvas.onpointermove=e=>{
  over=true;point(e);
  if(down){
   const dx=e.clientX-ox,dy=e.clientY-oy;
   target-=dx*.026/zoom*22;pitch=bound(pitch+dy*.02,-.94,.94);
   dist+=Math.abs(dx)+Math.abs(dy);ox=e.clientX;oy=e.clientY;
  }
  run()
 };
 canvas.onpointerup=()=>{down=false;if(dist<6)hit=0;run()};
 canvas.onpointercancel=()=>{down=false;over=false};canvas.onpointerleave=()=>{over=false};
 canvas.ondblclick=()=>{target=pitch=0;run()};
 canvas.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','Enter',' '].includes(e.key)){
   e.preventDefault();target+=e.key==='ArrowLeft'?.24:e.key==='ArrowRight'?-.24:0;
   pitch=bound(pitch+(e.key==='ArrowUp'?-.15:e.key==='ArrowDown'?.15:0),-.94,.94);
   if(e.key==='Home')target=pitch=0;
   if(e.key==='Enter'||e.key===' '){mx=my=hit=0}
   run()
  }
 };
 canvas.addEventListener('webglcontextlost',()=>{ready=false;token++;cancelAnimationFrame(req);onFail()});
 new ResizeObserver(resize).observe(canvas);resize();
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()}).observe(canvas);
 document.addEventListener('visibilitychange',run);
 scene(0).catch(onFail);
 return {scatter:v=>{spread=v;if(gl)gl.uniform1f(un.scatter,v);run()},select:i=>scene(i).catch(onFail),pause:v=>{paused=v;run()},reset:()=>{target=pitch=0;run()}}
}
