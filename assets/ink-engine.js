// Timed strokes on absorbent paper. Only the pigment arrival times are
// displaced by the paper grain. Coordinates in the original plates never move.
import { studies } from './brushwork.js';

// Lifted fingertips, head, arms, drape, the successive folds of the skirt.
// A second brush follows the music down to the books, then out over the water.
const dancer = [
  [0,.11,4.7, 53,13,58,10,61,13,63,20,60,30],
  [.012,.11,6.2, 49,22,51,18,55,21,56,27,53,33],
  [.055,.2,5.5, 56,34,48,34,41,36,31,34,26,34,22,37],
  [.09,.24,7.8, 61,26,57,38,53,43,46,51,42,57],
  [.12,.24,6.2, 24,37,18,42,24,49,15,56,14,62,20,66],
  [.15,.31,7, 50,48,46,58,39,66,36,80,35,88,29,96],
  [.19,.34,8.8, 53,50,51,66,46,84,44,90,51,92],
  [.21,.38,8.5, 55,52,56,70,55,85,63,85],
  [.25,.43,6.4, 58,55,66,59,72,55,80,45],
  [.27,.46,7.1, 53,56,61,66,70,67,79,56,81,50],
  [.29,.49,6.5, 48,66,54,78,63,81,72,73,75,60],
  [.32,.51,5.9, 81,46,81,59,75,72,67,82,55,87,40,84],
  [.28,.43,7.2, 22,65,18,69,15,75,10,86],
  [.37,.47,5.8, 13,75,24,77,31,76,29,82,14,83],
  [.43,.57,6.2, 9,90,22,88,31,87,32,76,35,68],
  // Broad ochre circle and green reflections on the backwaters.
  [.37,.59,10.8, 46,38,36,37,34,27,40,16,48,14,58,18,61,31],
  [.42,.58,9.1, 55,20,44,22,39,33,45,40,61,39],
  [.43,.61,6, 15,59,32,59,41,61,26,66],
  [.48,.67,8.8, 15,55,36,49,55,46,66,41,79,41],
  [.5,.69,6.2, 86,51,73,52,62,49,47,51,25,56],
  // Dry tips of the palm, banana leaves and the garden in the foreground.
  [.53,.68,5.6, 90,59,92,46,89,29,82,17,80,13],
  [.59,.74,5.7, 65,32,71,19,80,17,69,11,63,13],
  [.63,.77,4.9, 66,36,71,31,80,18,77,7,69,3],
  [.63,.76,4.9, 81,1,82,16,85,9,90,6,95,10],
  [.68,.79,6.2, 80,19,89,15,96,20,87,18,95,33],
  [.66,.81,8.3, 86,60,89,50,85,42,79,39,72,39],
  [.7,.81,7.9, 78,27,82,29,93,47,92,32],
  [.64,.78,5.3, 28,94,45,91,57,92,76,93,88,90],
  [.7,.85,8, 61,88,72,86,76,78,81,65,89,59],
  [.74,.88,8.8, 92,56,88,70,94,78,85,79,77,85],
  [.79,.91,7.1, 96,96,88,90,91,85,84,86,80,95,72,91]
];
const scores = [dancer,...studies];
const sources = new Map();
function plate(index) {
  const file = index===0 ? 'rhythm' : index<=6 ? 'objects' : 'chapters';
  if(!sources.has(file)) {
    const image=new Image();
    image.src=new URL(file+'.webp',import.meta.url).href;
    sources.set(file,image.decode().then(()=>image).catch(error=>{
      sources.delete(file);
      throw error;
    }));
  }
  return sources.get(file);
}
function random(seed) {
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
const clamp = n=>Math.max(0,Math.min(1,n));
const smooth = t=>t*t*(3-2*t);

// Cubic interpolant through the points a brush must visit. Subdivide
// in proportion to the distance to keep the speed steady across tangents.
function pathline(path,w,h) {
  const [start,end,size,...knots]=path;
  const points=[];
  for(let i=0;i<knots.length;i+=2) points.push([knots[i]*w/100,knots[i+1]*h/100]);
  const samples=[],r=size*h/100;
  let length=0;
  for(let i=1;i<points.length;i++){
    const [ax,ay]=points[i-2]||points[0], [bx,by]=points[i-1];
    const [cx,cy]=points[i], [dx,dy]=points[i+1]||points[i];
    const n=Math.max(4,Math.ceil(Math.hypot(cx-bx,cy-by)/(r*.21)));
    for(let k=0;k<n;k++){
      const f=k/n, f2=f*f, f3=f*f2;
      const a=f2-(f+f3)*.5,b=1-2.5*f2+1.5*f3,c=.5*f+2*f2-1.5*f3,d=(f3-f2)*.5;
      const x=a*ax+b*bx+c*cx+d*dx, y=a*ay+b*by+c*cy+d*dy;
      const last=samples[samples.length-1];
      if(last)length+=Math.hypot(last.x-x,last.y-y);
      samples.push({x,y,length});
    }
  }
  const [x,y]=points[points.length-1];
  const last=samples[samples.length-1];
  length+=Math.hypot(last.x-x,last.y-y);
  samples.push({x,y,length});
  for(const s of samples){
    const u=s.length/(length||1);
    s.r=r*(.55+.51*Math.sin(Math.PI*u)+.09*Math.sin(13*u));
    s.time=start+(end-start)*(.67*u+.33*smooth(u));
  }
  return samples;
}

// Rasterise overlapping strokes as the time each point first gets wet.
// The map is smaller than the artwork so its cost is bounded on large screens.
function wash(paths,w,h){
  const field=new Float32Array(w*h);
  for(let y=0,k=0;y<h;y++) for(let x=0;x<w;x++){
    field[k++]=.79+.09*x/w+.035*y/h+.016*Math.sin(13*x/w-5*y/h);
  }
  for(const path of paths){
    for(const {x,y,r,time} of pathline(path,w,h)){
      const top=Math.max(0,Math.ceil(y-r*1.7)),bottom=Math.min(h-1,y+r*1.7);
      const left=Math.max(0,Math.ceil(x-r*1.7)),right=Math.min(w-1,x+r*1.7);
      const scale=1/(r*r);
      for(let j=top;j<=bottom;j++){
        const dy=(y-j)*(y-j);
        for(let i=left,k=j*w+i;i<=right;i++,k++){
          if(field[k]<=time)continue;
          const d=((x-i)*(x-i)+dy)*scale;
          const wick=Math.max(0,d-.88);
          const t=time+.045*d+.16*wick*wick;
          if(t<field[k])field[k]=t;
        }
      }
    }
  }
  return field;
}
function lookup(field,w,x,y) {
  const i=x|0,j=y|0,k=i+w*j,fx=x-i,fy=y-j;
  return (field[k]*(1-fx)+field[k+1]*fx)*(1-fy)+(field[k+w]*(1-fx)+field[k+w+1]*fx)*fy;
}
function paper(rng) {
  const texture=new Float32Array(256*256);
  for(let k=0;k<texture.length;k++)texture[k]=rng()-.5;
  return (x,y)=>lookup(texture,256,x%254,y%254);
}

const steps=400,front=33,tail=35;
function prepare(image,w,h,index) {
  const rng=random(index+71287),noise=paper(rng);
  const mh=Math.min(h,214),mw=Math.round(w*mh/h);
  const field=wash(scores[index],mw,mh);
  const count=w*h,arrival=new Uint16Array(count),bins=new Uint32Array(steps+2);
  const order=new Uint32Array(count),under=new Uint8ClampedArray(count*4);
  const tooth=new Uint8Array(count);
  const tones=new Uint8Array(count);
  for(let p=0,i=0;p<count;p++,i+=4)tones[p]=(image[i]*3+image[i+1]*6+image[i+2])*.1;
  const span=Math.max(1,Math.round(h/660));
  const s=300/h;
  for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p++){
    const i=p*4;
    // Short paper fibres, bundles and long split bristles. The grain
    // remains fixed even when the reader drags time backwards.
    const u=x*s,v=y*s;
    const coarse=noise(u*.1,v*.1),fine=noise(u*.37,v*.37);
    const hair=noise(u*.043,30+Math.abs(v*.81-u*.294+coarse*.68));
    const jitter=rng()-.5;
    const dx=coarse*7+fine*3+jitter*1.6;
    const dy=noise(23+v*.14,u*.15)*6+hair*3+jitter*1.4;
    const key=lookup(field,mw,clamp((x+dx/s)/w)*(mw-1.01),clamp((y+dy/s)/h)*(mh-1.01));
    const value=clamp(.035+key*.923+fine*.035+hair*.051+jitter*.025);
    const bucket=Math.min(steps-tail,Math.floor(value*steps));
    arrival[p]=bucket;
    bins[bucket+1]++;
    tooth[p]=128+fine*78+hair*85+jitter*90;
    const shade=255-tones[p];
    let edge=0;
    if(x>=span&&x<w-span&&y>=span&&y<h-span){
      edge=Math.max(0,(tones[p-span]+tones[p+span]+tones[p-w*span]+tones[p+w*span])*.25-tones[p]);
    }
    const graphite=Math.min(215,shade*(.17+.11*jitter)+edge*1.32);
    under[i]=255-graphite*.84;
    under[i+1]=253-graphite*.99;
    under[i+2]=247-graphite*1.06;
    under[i+3]=255;
  }
  for(let i=1;i<bins.length;i++)bins[i]+=bins[i-1];
  const cursor=bins.slice();
  for(let p=0;p<count;p++)order[cursor[arrival[p]]++]=p;
  return {arrival,order,bins,under,tooth,tones};
}

// A graded ink pass over graphite, then the saturated pool of pigment
// just behind the line and its paler, drying margin.
function renderer(ctx,image,w,h,prepared) {
  const base=image.data,rgba=new Uint32Array(base.buffer);
  const {arrival,order,bins,under,tooth,tones}=prepared;
  const pencil=new Uint32Array(under.buffer),result=ctx.createImageData(w,h);
  const data=result.data,output=new Uint32Array(data.buffer);
  const line=[],colour=[],pool=[],rim=[];
  for(let i=0;i<=front+tail;i++){
    const age=i-front;
    line.push(smooth(clamp((age+front)/24)));
    colour.push(smooth(clamp((age+6)/24)));
    pool.push(1-smooth(clamp((age-3)/(tail-3))));
    rim.push(Math.exp(-((age+7)**2)/27));
  }
  let previous=0;
  output.set(pencil);
  return fraction=>{
    const tick=Math.round(clamp(fraction)*steps);
    if(tick===steps)output.set(rgba);
    else if(tick===0)output.set(pencil);
    else{
      const first=bins[Math.max(0,Math.min(tick,previous)-tail)];
      const last=bins[Math.min(steps+1,Math.max(tick,previous)+front+1)];
      for(let n=first;n<last;n++){
        const p=order[n],i=p*4,d=tick-arrival[p]+front;
        if(d<=0){output[p]=pencil[p];continue}
        if(d>=tail+front){output[p]=rgba[p];continue}
        const strength=tooth[p]/255;
        const pigment=colour[d],wash=pool[d],dry=1-line[d],sepia=line[d]-pigment;
        const darkness=255-tones[p];
        const soot=darkness*(.7+strength*.62);
        const tide=rim[d]*(13+strength*35+darkness*.27)*clamp((darkness-5)/32);
        const wet=(.05+.13*strength)*wash;
        data[i]=under[i]*dry+(254-.82*soot)*sepia+(base[i]-wet*(255-base[i]))*pigment-tide*.78;
        data[i+1]=under[i+1]*dry+(250-.96*soot)*sepia+(base[i+1]-wet*(255-base[i+1]))*pigment-tide;
        data[i+2]=under[i+2]*dry+(238-soot)*sepia+(base[i+2]-wet*(255-base[i+2]))*pigment-tide*1.06;
      }
    }
    previous=tick;
    ctx.putImageData(result,0,0);
  };
}

// A loose fan of split bristles. Their ends take different paths as the
// brush turns, springing together as the pressure eases at the lift.
function bristles(ctx,paths,w,h,index,source) {
  const rng=random(2211+index);
  const swatches=paths.map(path=>{
    const points=pathline(path,w,h);
    const [start,end,size]=path;
    const middle=points[points.length>>1];
    const k=4*(Math.floor(middle.y)*w+Math.floor(middle.x));
    const pigment=source[k]>source[k+1]*1.38?'#943011':
      source[k+1]>source[k]?'#1c4634':'#593716';
    const hairs=Array.from({length:18},(_,i)=>({
      shift:(i-8.5)/12+(rng()-.5)*.05,speed:rng()*.018,
      weight:(i%6===0?.065:.009)+rng()*.018,opacity:.32+rng()*.48
    }));
    const drops=Array.from({length:28},()=>{
      const p=points[Math.floor(rng()*points.length)];
      const angle=rng()*6.2832, reach=p.r*(.77+rng()*.82);
      return {time:p.time+.016,x:p.x+reach*Math.cos(angle),y:p.y+reach*Math.sin(angle),
        radius:h*(.0009+.005*Math.pow(rng(),5)),angle};
    });
    for(let i=0;i<points.length;i++){
      const p=points[i],a=points[Math.max(i-1,0)],b=points[Math.min(i+1,points.length-1)];
      const theta=Math.atan2(b.y-a.y,b.x-a.x);
      p.nx=-Math.sin(theta)*p.r;
      p.ny=Math.cos(theta)*p.r;
    }
    return {points,hairs,drops,start,end,width:size*h/100,pigment};
  });
  return f=>{
    if(f<=0||f>=1)return;
    ctx.save();
    const fade=clamp(f*26)*clamp((1-f)*16);
    for(const {points,hairs,drops,start,end,width,pigment} of swatches){
      if(f<start||f>end+.18)continue;
      ctx.fillStyle=ctx.strokeStyle=pigment;
      for(const hair of hairs){
        const t=f-hair.speed;
        if(t<start||t>end+.037)continue;
        ctx.lineWidth=Math.max(.4,hair.weight*width);
        ctx.globalAlpha=fade*hair.opacity*.55*clamp((end+.037-t)*33);
        ctx.beginPath();
        for(const p of points){
          if(p.time>t)break;
          const age=(t-p.time)/.037;
          if(age>1)continue;
          const spread=hair.shift*(.38+.72*Math.sin(Math.PI*age));
          ctx.lineTo(p.x+p.nx*spread,p.y+p.ny*spread);
        }
        ctx.stroke();
      }
      for(const drop of drops){
        const age=(f-drop.time)/.145;
        if(age<=0||age>=1)continue;
        const r=drop.radius*(.33+Math.sqrt(age));
        ctx.globalAlpha=fade*(1-age)*.86;
        ctx.beginPath();
        ctx.ellipse(drop.x,drop.y,r*1.35,r,drop.angle,0,Math.PI*2);
        ctx.fill();
      }
    }
    ctx.restore();
  };
}

export async function paint(index,width) {
  const image=await plate(index);
  const cols=index===0?1:index<=6?3:2,cell=index?(index-1)%6:0;
  const sw=image.width/cols,sh=image.height/(index?2:1);
  const w=Math.round(width),h=Math.round(w*sh/sw);
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  if(!ctx)throw Error('Canvas unavailable');
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(image,(cell%cols)*sw,Math.floor(cell/cols)*sh,sw,sh,0,0,w,h);
  const source=ctx.getImageData(0,0,w,h);
  const prepared=await schedule(source.data,w,h,index);
  const draw=renderer(ctx,source,w,h,prepared);
  const detail=bristles(ctx,scores[index],w,h,index,source.data);
  return {canvas,frame(t){draw(t);detail(t)},source};
}

// Use the same deterministic timing map for the player and movie export.
// Keep the costly scan off the main thread when module workers are available.
if(typeof document==='undefined'){
  self.onmessage=({data:{id,args}})=>{
    const prepared=prepare(...args);
    self.postMessage({id,prepared},Object.values(prepared).map(a=>a.buffer));
  };
}
let worker,serial=0,idle;
const jobs=new Map();
function schedule(...args) {
  if(!window.Worker||worker===false)return prepare(...args);
  clearTimeout(idle);
  if(!worker){
    try {
      worker=new Worker(new URL('./ink-engine.js',import.meta.url),{type:'module'});
    }catch{
      worker=false;
      return prepare(...args);
    }
    worker.onmessage=({data:{id,prepared}})=>{
      jobs.get(id).resolve(prepared);
      jobs.delete(id);
      if(!jobs.size)idle=setTimeout(()=>{worker.terminate();worker=null},8000);
    };
    worker.onerror=e=>{
      e.preventDefault();
      worker.terminate();
      worker=false;
      for(const job of jobs.values())job.resolve(prepare(...job.args));
      jobs.clear();
    };
  }
  return new Promise(resolve=>{
    const id=++serial;
    jobs.set(id,{args,resolve});
    worker.postMessage({args,id});
  });
}
