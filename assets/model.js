import * as T from './vendor/three.module.js';
export function draw(holder,gl,lost){
 const canvas=gl.canvas;
 if(!gl)throw Error('No WebGL2');
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.45));renderer.toneMapping=T.ACESFilmicToneMapping;
 const scene=new T.Scene(),root=new T.Group(),cam=new T.OrthographicCamera(-5,5,3.1,-3.1,.1,100);
 scene.add(root);cam.position.set(5.2,3.8,10);cam.lookAt(0,0,0);
 scene.add(new T.HemisphereLight(0xf5ffff,0x97b2b4,1.55));
 function lamp(color,intensity,x,y,z){let l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)}
 lamp(0xfff0d9,3.2,-4,8,4);lamp(0x8fe8ff,4.7,4,2,-4);lamp(0xff9750,1.9,2,-4,3);
 const metal=(color,m=.48,r=.32)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r}),
 ink=metal(0x22343e),dark=metal(0x101820),steel=metal(0xc0ced0,.66),gold=metal(0xdd7534,.42),paper=metal(0xf0e8d5,.18),jade=metal(0x096958,.25),cyan=new T.MeshBasicMaterial({color:0x8efcdf}),red=new T.MeshBasicMaterial({color:0xff7539});
 function mesh(g,m,x,y,z,parent=root){let o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
 const box=(x,y,z,w,h,d,m,p)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
 function cyl(x,y,z,r,h,m,p,axis='x'){let o=mesh(new T.CylinderGeometry(r,r,h,56),m,x,y,z,p);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o}
 function ring(x,y,z,r,t,m,p){let o=mesh(new T.TorusGeometry(r,t,10,64),m,x,y,z,p);o.rotation.y=Math.PI/2;return o}
 const groups=[];
 function part(){let g=new T.Group();root.add(g);groups.push(g);return g}
 {
  // Cutaway of a conceptual optical detector. Each group can be separated.
  let g=part();cyl(0,0,0,1.36,1.01,ink,g);for(let j=-4;j<=4;j++)ring(j*.11,0,0,1.36,.035,steel,g);
  cyl(-.56,0,0,1.43,.12,gold,g);cyl(.524,0,0,1.27,.08,dark,g);ring(.59,0,0,1.07,.037,steel,g);
  g=part();box(0,0,0,.126,1.97,1.97,jade,g);box(.08,0,0,.09,1.23,1.23,ink,g);
  for(let j=-4;j<=4;j++){box(.08,j*.18,.78,.04,.054,.23,gold,g);box(.08,j*.18,-.78,.04,.054,.23,gold,g)}
  box(.149,0,0,.04,.96,.96,steel,g);box(.18,0,0,.04,.8,.8,cyan,g);
  g=part();for(let j=-2;j<=2;j++)ring(.097*j,0,0,1.14,.064,gold,g);
  ring(0,0,0,.85,.23,dark,g);ring(.19,0,0,.72,.041,steel,g);
  g=part();ring(0,0,0,1.1,.179,steel,g);ring(.12,0,0,1.03,.076,dark,g);
  let lens=mesh(new T.SphereGeometry(1,64,40),new T.MeshPhysicalMaterial({color:0x156c86,metalness:.2,roughness:.16,clearcoat:1}),0,0,0,g);lens.scale.x=.36;
  for(let j=0;j<12;j++)cyl(.176,1.125*Math.cos(j*Math.PI/6),1.125*Math.sin(j*Math.PI/6),.037,.045,gold,g);
  root.rotation.z=.22;
 }
 holder.append(canvas);canvas.setAttribute('aria-hidden','true');
 let stopped=false,frame=0;
 function render(){if(!stopped)renderer.render(scene,cam)}
 const resize=new ResizeObserver(()=>{renderer.setSize(holder.clientWidth,holder.clientHeight,false);render()});resize.observe(holder);
 let yaw=0,spread=0,target=0,amount=0;
 function slide(){
  yaw+=(target-yaw)*.23;spread+=(amount-spread)*.18;
  root.rotation.y=yaw*Math.PI/180;
  groups.forEach((g,i)=>g.position.x=([-1.06,-.22,.32,.95][i]+(i-1.5)*spread*.011));
  render();
  if(!stopped&&Math.abs(yaw-target)+Math.abs(spread-amount)>.02)frame=requestAnimationFrame(slide)
 }
 function set(angle,gap){target=angle;amount=gap;cancelAnimationFrame(frame);frame=requestAnimationFrame(slide)}
 function stop(){if(stopped)return;stopped=true;resize.disconnect();cancelAnimationFrame(frame);const assets=new Set();scene.traverse(o=>{if(o.geometry)assets.add(o.geometry);if(o.material)assets.add(o.material)});assets.forEach(a=>a.dispose());renderer.dispose();canvas.remove()}
 canvas.addEventListener('webglcontextlost',()=>{stop();lost()},{once:true});
 return {set,stop,version:T.REVISION};
}
