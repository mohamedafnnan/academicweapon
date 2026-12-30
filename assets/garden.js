// Botanical studies drawn in local coordinates, at the display's pixel density.
const {cos,sin,PI,sqrt}=Math;
const radians=PI/180;
const golden=(180*(3-Math.sqrt(5))).toFixed(1);
const clamp=x=>Math.min(1,Math.max(0,x));
function smooth(a,b,x){
  const u=clamp((x-a)/(b-a));
  return u*u*(3-2*u)
}
function seed(n){
  return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)
}
function path(g,d,fill,stroke,w=1){
  const p=typeof d==='string'?new Path2D(d):d;
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
  return p
}
function oval(g,x,y,rx,ry,fill,rot=0){
  g.beginPath();g.ellipse(x,y,rx,ry,rot,0,2*PI);
  g.fillStyle=fill;g.fill()
}
function wash(g,x1,y1,x2,y2,palette){
  const b=g.createLinearGradient(x1,y1,x2,y2);
  palette.forEach((c,i)=>b.addColorStop(i/(palette.length-1),c));
  return b
}
function texture(g,r,x,y,w,h,count){
  for(let i=0;i<count;i++){
    const size=r()*1.1+.12;
    g.fillStyle=r()<.52?'#fffcce42':'#17262421';
    g.fillRect(x+r()*w,y+r()*h,size,size*.74);
  }
}

// Prepaint the individual waxy leaves. The rim and keel stay crisp when
// the whole rosette is redrawn while dragging the angle control.
function leafStamp(level){
  const stamp=document.createElement('canvas');
  stamp.width=336;stamp.height=432;
  const g=stamp.getContext('2d'),r=seed(level+148);
  g.scale(3,3);g.translate(56,128);
  const shade=[
    ['#173931','#276352','#72a884','#60a393','#368477','#306962','#245245'],
    ['#25543f','#467955','#90ae60','#7eb378','#579267','#33705f','#24604b'],
    ['#336845','#8bad63','#c1ce84','#abc66a','#8cba70','#6a9e63','#44835c']
  ][level];
  const outline='M0 0C-13 -19 -48 -34 -46 -65C-44 -98 -8 -105 0 -120C7 -106 44 -99 46 -65C48 -29 14 -20 0 0Z';
  const leaf=path(g,outline,wash(g,-48,0,48,0,shade),'#163c32',1.2);
  g.save();g.clip(leaf);
  path(g,'M0 -119Q-11 -77 0 0L-60 -8V-120Z',wash(g,0,-119,0,-23,['#fff7be3e','#f9eaaa30','#05221b52']));
  path(g,'M0 -119Q10 -79 0 0L52 -14V-120Z',wash(g,0,-107,0,-8,['#f6ebaa2e','#1538332d','#051f23a0']));
  for(let i=0;i<80;i++){
    const a=r()<.5?-1:1;
    const start=a*(r()*46);
    const y=-42-r()*65;
    const end=start*(.32+r()*.56);
    path(g,`M${start} ${y} Q${start*1.17} ${y+21} ${end} ${y+35+r()*43}`,null,r()<.5?'#103e332d':'#f9f8bd40',.36+r()*.32)
  }
  path(g,'M0 -119C-2 -99 -2 -55 0 -11Q3 -62 0 -119Z','#fdf5a339');
  const highlight=g.createRadialGradient(-18,-80,1,-20,-79,52);
  highlight.addColorStop(0,'#fbffa946');highlight.addColorStop(1,'#f5ff9800');
  g.fillStyle=highlight;g.fillRect(-52,-120,104,120);
  const root=wash(g,0,-106,0,-7,['#d7e79d00','#08231962','#05211cee']);
  g.fillStyle=root;g.fillRect(-52,-120,104,120);
  texture(g,r,-48,-120,96,120,3600);
  g.restore();
  path(g,outline,null,wash(g,0,-113,0,-14,['#bc3f2b','#d67c49','#f4cf77','#5b8062','#365848']),1.9);
  path(g,'M-42 -57C-46 -93 -11 -101 0 -116C8 -104 35 -96 40 -78',null,'#ffdf96',1.2);
  path(g,'M-6 -112L0 -121L5 -113Q0 -117 -6 -112Z','#952f23');
  return stamp
}
function rosette(g,n,angle,stamps){
  g.save();g.translate(256,169);
  // A botanical scale showing the change of direction from leaf to leaf.
  for(let j=0;j<120;j++){
    const a=(j*3-90)*radians,t=j%5===0?8:3;
    path(g,`M${156*cos(a)} ${156*sin(a)}l${t*cos(a)} ${t*sin(a)}`,null,'#9270448c',t>4?1:.65)
  }
  const arc=new Path2D();
  arc.arc(0,0,156,-PI*.5,angle*radians-PI*.5);
  path(g,arc,null,'#b84126',1.35);
  for(const a of [0,angle*radians]){
    oval(g,156*sin(a),-156*cos(a),3.5,3.5,'#af3b20');
  }
  const rand=seed(9021);
  for(let i=0;i<n;i++){
    const f=(n-i)/n,rad=147*Math.pow(f,.58);
    const size=rad*(.84+.058*rand())+11;
    const turn=i*angle*radians;
    const growth=Math.min(1,n-i);
    g.save();
    g.rotate(turn);
    g.translate(0,-rad+size);
    g.scale((1.01-.29*f)*Math.sqrt(54/n)*size/120*growth,size/120*growth);
    g.shadowColor='#11251ecd';g.shadowBlur=7;g.shadowOffsetX=1.4;g.shadowOffsetY=3.7;
    g.drawImage(stamps[f<.19?2:f<.52?1:0],-56,-128,112,144);
    g.restore()
  }
  g.restore()
}

// Length and branch angle vary between lobes. Each main vein runs from
// the petiole to the tip of one lobe, with tooth-sized veins on either side.
function vineLeaf(g,x,y,size,a,id){
  const r=seed(id),shape=new Path2D(),veins=[];
  g.save();g.translate(x,y);g.rotate(a);g.scale(size,size);
  shape.moveTo(0,0);
  for(let j=-3;j<=3;j++){
    const heading=j*.78, length=88-12*Math.abs(j)+r()*9;
    const point=(u,v)=>[u*length*sin(heading)+v*cos(heading),-u*length*cos(heading)+v*sin(heading)];
    for(let k=-10;k<=10;k++){
      const t=Math.abs(k)/10;
      const along=1-.74*t+(k%2 ? .045 : 0);
      const spread=.35*length*(1-along)*along*2.2+(k%2?1:0)+r()*2.3;
      shape.lineTo(...point(along,Math.sign(k)*spread))
    }
    veins.push([point,wash(g,...point(0,0),...point(1,0),['#d7cc62','#e9d775','#f2e6a8'])])
  }
  shape.closePath();
  const tint=id%3;
  path(g,shape,wash(g,-60,-55,28,34,[
    ['#a8ba55','#3c773b','#19492e'],
    ['#a9c647','#326332','#183c27'],
    ['#6a9e53','#266b49','#184334']
  ][tint]),'#163e2e',1.45);
  g.clip(shape);
  for(const [point,ink] of veins){
    const keel=new Path2D();
    keel.moveTo(0,0);keel.quadraticCurveTo(...point(.6,-1.2),...point(1,0));
    path(g,keel,null,'#16391e70',3.6);
    path(g,keel,null,ink,1.2);
    for(let k=0;k<23;k++){
      const u=.05+k*.036,v=(r()*2+14)*Math.sin(u*PI);
      for(const s of [-1,1]){
        const lateral=new Path2D();
        lateral.moveTo(...point(u,0));lateral.quadraticCurveTo(...point(u+.095,v*.66*s),...point(u+.145,v*s));
        path(g,lateral,null,k%5?'#f2db8247':'#d7df7ea7',k%5 ? .45 : .95)
      }
    }
  }
  texture(g,r,-90,-100,180,174,2600);
  g.restore()
}
function shoot(g,d,w=3){
  path(g,d,null,'#23472c',w);
  g.save();g.translate(-.4,-.53);path(g,d,null,'#adb040',w*.48);g.restore()
}
function flower(g,x,y,s,a){
  if(s<=0)return;
  g.save();g.translate(x,y);g.scale(s,s);g.rotate(a);
  const r=seed(289);
  for(let i=0;i<5;i++){
    g.rotate(PI*.4);
    path(g,'M0 2Q-10 -7 -13 -17Q-17 -24 -11 -30Q-7 -32 -4 -30Q0 -36 6 -32Q19 -30 14 -18Q11 -7 0 2Z',wash(g,-5,-29,3,1,['#fff265','#ffbf0a','#dd7013']),'#b2690c',.9);
    for(let j=-5;j<=5;j++)path(g,`M0 2Q${j*1.9} -11 ${j*2.2} ${-29+r()*10}`,null,'#ae471267',.54)
  }
  oval(g,0,0,7,7,'#b5650c');
  for(let i=0;i<24;i++)oval(g,r()*10-5,r()*9-4.5,r()+.9,1.4,i%2?'#ffe054':'#f99810');
  g.restore()
}
function tendril(g,x,y,a,k){
  g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);
  const d=new Path2D('M0 0Q18 -31 42 -16Q58 -6 73 -20');
  for(let i=0;i<118;i++){
    const t=-.65+i*.129, radius=15-i*.115;
    d.lineTo(62+cos(t)*radius,-10+sin(t)*radius)
  }
  path(g,d,null,'#4c662d',1.52);
  g.restore()
}
function fruitStamp(ripe){
  const c=document.createElement('canvas');c.width=330;c.height=666;
  const g=c.getContext('2d'),r=seed(49259);
  g.scale(3,3);g.translate(55,4);
  const point=(t,u)=>{
    const w=42*Math.pow(Math.max(0,Math.sin(PI*t)),.55)*(1.24-.6*t);
    return [w*u+5*sin(2*PI*t),210*t];
  };
  const palette=ripe?['#af461d','#ffc321','#df6c13','#973410']:['#42772c','#c7d84c','#69a447','#17502e'];
  const body=new Path2D();body.moveTo(0,0);
  for(let j=0;j<=64;j++)body.lineTo(...point(j/64,1));
  for(let j=64;j>=0;j--)body.lineTo(...point(j/64,-1));
  path(g,body,wash(g,-42,0,42,0,palette),'#35411f',1.8);
  // Raised irregular ridges across the fruit, from the edge towards the light.
  for(const lane of [-6,6,-5,5,-4,4,-3,3,-2,2,-1,1,0]){
    const u=Math.sin(lane*PI/13);
    for(let t=.015;t<.999;){
      const scale=Math.pow(sin(PI*t),.39);
      const [x,y]=point(t,u+.02*sin(17*t)+.02*r());
      const w=(2.5+3.8*sqrt(1-u*u)+r()*2)*scale, h=(7+r()*8)*scale;
      const l=clamp(.96-(u+.34)*(u+.34)*.47-.17*r());
      const light=ripe?`hsl(${28+14*l} 97% ${36+34*l}%)`:`hsl(${113-46*l} 69% ${24+48*l}%)`;
      const dark=ripe?'#97340c':'#17411f';
      g.save();g.translate(x,y);g.rotate(.35*(r()-.5));g.scale(w,h);
      path(g,'M0 -1Q.68 -1.12 .74 -.35Q1.38 .04 .8 .46Q.52 1.2 -.2 .88Q-.88 .87 -.79 .32Q-1.38 -.09 -.85 -.52Q-.73 -1.06 0 -1Z',wash(g,-.48,-.55,.43,.59,[light,palette[2],dark]),dark,.091);
      oval(g,-.38,-.51,.22,.21,'#f7ed9678');
      g.restore();t+=h*.84/210
    }
  }
  g.save();g.clip(body);texture(g,r,-48,0,96,210,15500);g.restore();
  return c
}
function vine(g,u,fruit){
  const age=smooth(0,.76,u),bloom=smooth(.1,.32,u),setting=smooth(.3,.89,u);
  const leafScale=.66+age*.34;
  shoot(g,'M69 298C54 212 176 194 175 139S220 86 267 75S353 28 406 42',6);
  shoot(g,'M172 154Q151 122 119 134M246 81Q227 40 203 53M282 69Q316 45 323 84M360 40Q362 95 415 127M117 213Q129 245 140 255',3);
  tendril(g,181,124,-1.49,.93);
  tendril(g,368,47,.68,1.17);
  tendril(g,118,213,1.22,1.25);
  tendril(g,325,91,.72,.88);
  vineLeaf(g,118,133,.82*leafScale,-1.36,302);
  vineLeaf(g,205,55,.69*leafScale,-1.18,431);
  vineLeaf(g,413,125,.77*leafScale,2.67,282);
  vineLeaf(g,323,79,.75*leafScale,1.92,621);
  vineLeaf(g,139,254,.9*leafScale,1.45,217);
  vineLeaf(g,174,143,.85*leafScale,.98,33);
  vineLeaf(g,102,232,.78*leafScale,-1.98,26);
  vineLeaf(g,397,43,.44*leafScale,1.09,123);
  shoot(g,'M306 60Q265 71 280 96M174 157Q193 175 205 188M396 114Q379 120 380 152M117 215Q94 203 101 174',2.4);
  flower(g,203,190,.83*bloom,-.15);
  flower(g,101,174,.47+.25*bloom,.37);
  flower(g,380,151,.55*bloom,.75);
  if(u<.09){
    path(g,'M280 96Q257 106 286 124Q296 104 280 96Z','#81a42b','#355825');
    path(g,'M280 96Q279 111 286 124',null,'#eee572');
  }else{
    const k=.1+.92*setting;
    g.save();g.translate(280,95);g.rotate(-.035);g.scale(k,k);
    g.drawImage(fruit[0],-55,-4,110,222);
    if(u>.78){
      g.globalAlpha=smooth(.78,.99,u);g.drawImage(fruit[1],-55,-4,110,222)
    }
    g.restore();
    flower(g,280+7*k,95+210*k,smooth(.09,.21,u)*(1-smooth(.3,.46,u)),-.35)
  }
}
const stages=[
  [0,'Bud','Tendrils curl around a support as the vine climbs.'],
  [.12,'Bloom','A small swelling just behind a female flower is the ovary.'],
  [.33,'Fruit set','After pollination, the ovary grows and the petals wither.'],
  [.54,'Green fruit','Bitter gourds are usually picked while still green.'],
  [.84,'Ripening','Left on the vine, the green rind turns yellow to orange.']
];

export function mountGarden(element,kind){
  const leaves=kind==='succulents';
  const panel=document.createElement('div');
  panel.className='garden-plate';
  const label=leaves?'A model succulent showing how successive leaves spiral from the centre.':'A bitter gourd vine with tendrils, flowers and fruit.';
  panel.innerHTML=`<canvas role="img" aria-label="${label}" width="1024" height="676"></canvas>
    <div class="garden-knobs">${leaves?
    `<label class="garden-scale">Leaf angle<input type="range" min="90" max="180" step=".1" value="${golden}"><span class="garden-value" aria-hidden="true">137.5°</span></label>
    <label class="garden-scale">Leaves<input type="range" min="16" max="80" value="54"><span class="garden-value" aria-hidden="true">54</span></label>
    <div class="garden-note"><button type="button" data-angle="120">Try three rows</button><button type="button" data-angle="${golden}">Use golden angle</button></div>`:
    `<label class="garden-scale garden-fruit">Growth<input type="range" min="0" max="100" value="74"></label>
    <div class="garden-steps" aria-hidden="true"><span>Bud</span><span>Bloom</span><span>Green fruit</span><span>Ripe</span></div>
    <div class="garden-stage" role="status"></div>`}</div>`;
  element.replaceChildren(panel);
  const canvas=panel.querySelector('canvas'),g=canvas.getContext('2d');
  const inputs=Array.from(panel.querySelectorAll('input')),outputs=panel.querySelectorAll('.garden-value');
  const stamps=leaves?[0,1,2].map(leafStamp):[false,true].map(fruitStamp);
  let tick=0,prior='';
  function paint(openness=1){
    tick=0;
    g.setTransform(2,0,0,2,0,0);
    g.lineCap='round';g.lineJoin='round';g.clearRect(0,0,512,338);
    if(leaves)rosette(g,16+(inputs[1].value-16)*openness,+inputs[0].value,stamps);
    else vine(g,inputs[0].value/100*openness,stamps);
  }
  function update(){
    for(const input of inputs)input.style.setProperty('--position',100*(input.value-input.min)/(input.max-input.min)+'%');
    if(leaves){
      const angle=+inputs[0].value;
      outputs[0].textContent=angle+'°';
      outputs[1].textContent=inputs[1].value;
      inputs[0].setAttribute('aria-valuetext',angle+' degrees')
    }else{
      const [,name,text]=stages.reduce((stage,next)=>next[0]<=inputs[0].value/100?next:stage);
      inputs[0].setAttribute('aria-valuetext',name+', '+inputs[0].value+' percent along the growth sequence');
      if(name!==prior){
        prior=name;
        panel.querySelector('.garden-stage').innerHTML='<strong>'+name+'</strong> · '+text
      }
    }
    if(!tick)tick=requestAnimationFrame(()=>paint())
  }
  for(const input of inputs)input.addEventListener('input',update);
  for(const button of panel.querySelectorAll('[data-angle]')){
    button.onclick=()=>{inputs[0].value=button.dataset.angle;update()}
  }
  // Grow the specimen on first encounter. Pointer and key changes take
  // priority, including a drag that begins before the first paint.
  let start=null,opening=0;
  function stop(){if(opening){cancelAnimationFrame(opening);opening=0;update()}}
  function enter(now){
    if(start===null) start=now;
    const progress=smooth(0,820,now-start);
    paint(progress);
    opening=progress<1?requestAnimationFrame(enter):0
  }
  update();
  panel.addEventListener('input',stop);
  panel.addEventListener('pointerdown',stop);
  panel.addEventListener('keydown',stop);
  opening=requestAnimationFrame(enter);
  return ()=>{cancelAnimationFrame(opening);cancelAnimationFrame(tick);panel.remove()}
}
