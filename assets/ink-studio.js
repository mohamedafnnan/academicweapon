import {paint} from './ink-engine.js';

const subjects=[
  ['backwaters','By the backwaters'],['reading','An open book'],
  ['mentoring','A shared notebook'],['vegetables','From the garden'],
  ['succulents','A spiral of leaves'],['music','The veena'],['dance','Ankle bells'],
  ['scope','An oscilloscope trace'],['harvest','Beneath the trellis'],
  ['lab','At the workbench'],['verandah','On the verandah']
];
const signs={
  left:'M22 12H2m9-9-9 9 9 9',right:'M2 12h20m-9-9 9 9-9 9',
  close:'M4 4l16 16M20 4 4 20',save:'M12 2v14m-6-6 6 6 6-6M3 15v6h18v-6',
  pause:'M8 4v16M16 4v16',play:'M6 3v18l14-9z',again:'M3 11A9 9 0 1 1 5 18M3 4v7h7',
  undo:'M3 8h11a6 6 0 0 1 0 12H9M8 3 3 8l5 5',clear:'M3 6h18M6 6l1 15h10l1-15m-9 0V3h6v3m-5 4v7m4-7v7'
};
const sign=k=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="'+signs[k]+'"/></svg>';
const tool=(k,title,icon=k)=>'<button data-id="'+k+'" aria-label="'+title+'" title="'+title+'">'+sign(icon)+'</button>';
const clamp=x=>Math.max(0,Math.min(1,x));
const pad=x=>String(x).padStart(2,'0');
function thumb(i) {
  const columns=i===0?1:i<=6?3:2;
  const cell=i===0?0:(i-1)%6;
  const image=i===0?'rhythm':i<=6?'objects':'chapters';
  const x=columns===1?0:100*(cell%columns)/(columns-1);
  const y=100*Math.floor(cell/columns);
  return 'background-image:url('+new URL(image+'.webp',import.meta.url)+');background-size:'+columns*100+'% '+(i?200:100)+'%;background-position:'+x+'% '+y+'%;--ratio:'+(columns===3?1:1.5)+';aspect-ratio:var(--ratio)';
}
const clampSize=()=>Math.min(1320,Math.max(780,Math.round(innerWidth*devicePixelRatio)));

export function openBook(nib,after) {
  const el=document.createElement('dialog');
  el.id='ink-book';
  el.setAttribute('aria-labelledby','ink-name');
  el.innerHTML=`
    <div class="ink-binding">
      <div class="ink-head">
        <div class="ink-sign">${nib} Paint along</div>
        <div class="ink-heading" aria-live="polite">
          <span data-id="count"></span><h2 data-id="title" id="ink-name"></h2>
        </div>
        <div class="ink-actions"><button data-id="film" aria-label="Play 30s film" title="Play 30-second film" aria-haspopup="dialog">${sign('play')}<span>30s film</span></button>${tool('save','Save a PNG')}${tool('close','Close sketchbook')}</div>
      </div>
      <div class="ink-table">
        ${tool('left','Previous illustration')}
        <div class="ink-stage" data-id="stage"></div>
        ${tool('right','Next illustration')}
        <div data-id="status" role="status"></div>
      </div>
      <div class="ink-panel">
        <div class="ink-controls">
          <div data-id="watch" class="ink-tray">
            ${tool('play','Pause painting','pause')}
            <input type="range" min="0" max="1000" value="0" data-id="time" aria-label="Painting progress">
          </div>
          <div data-id="hand" class="ink-tray" hidden>
            <label for="ink-width">Size</label>
            <input type="range" min="1" max="14" value="7" id="ink-width" data-id="width" aria-label="Brush size">
            ${tool('undo','Undo last stroke')}${tool('clear','Clear painting')}
          </div>
          <button data-id="mode">${nib} Paint by hand</button>
        </div>
        <div data-id="list" aria-label="Illustrations" role="group"></div>
      </div>
    </div>`;
  document.body.append(el);
  const ui=Object.fromEntries([...el.querySelectorAll('[data-id]')].map(e=>[e.dataset.id,e]));
  const pages=subjects.map(([key,title],i)=>{
    const b=document.createElement('button');
    b.setAttribute('aria-label',title);
    b.title=title;
    b.innerHTML='<i style="'+thumb(i)+'"></i>';
    b.onclick=()=>choose(i);
    ui.list.append(b);
    return b;
  });

  let index=0,opener=null,art=null,serial=0,manual=false,clock=0,progress=0,start=0;
  // Keep strokes while turning the pages. A new visit starts with clean paper.
  const paintings=new Map();
  const duration=()=>index===0?6800:index>6?4800:3700;
  const url=key=>{
    const u=new URL(location.href);
    if(key)u.searchParams.set('ink',key);
    else u.searchParams.delete('ink');
    return u;
  };
  const icon=(s,title)=>{
    ui.play.innerHTML=sign(s);
    ui.play.setAttribute('aria-label',title);
    ui.play.title=title;
  };
  function pause(){
    cancelAnimationFrame(clock);
    clock=0;
    if(progress>=1)icon('again','Replay painting');
    else icon('play','Play painting');
  }
  function draw(f){
    progress=clamp(f);
    art.frame(progress);
    ui.time.value=Math.round(progress*1000);
    const pos=Math.round(progress*100)+'%';
    ui.time.setAttribute('aria-valuetext',pos);
    ui.time.style.setProperty('--at',pos);
  }
  function frame(now){
    if(!art||!el.open||manual)return;
    draw((now-start)/duration());
    if(progress>=1)pause();
    else clock=requestAnimationFrame(frame);
  }
  function play(){
    if(!art||manual)return;
    if(progress>=1)draw(0);
    start=performance.now()-progress*duration();
    icon('pause','Pause painting');
    clock=requestAnimationFrame(frame);
  }
  function mode(){
    pause();
    ui.watch.hidden=manual;
    ui.hand.hidden=!manual;
    ui.mode.innerHTML=manual?sign('play')+' Watch':nib+' Paint by hand';
    ui.status.textContent='';
    if(manual){
      if(!paintings.has(index))paintings.set(index,[]);
      ui.status.textContent='Drag across the sketch to add colour.';
      const strokes=paintings.get(index);
      const update=()=>{
        ui.clear.disabled=ui.undo.disabled=!strokes.length;
        if(strokes.length)ui.status.textContent='';
      };
      const brush=paintByHand(art,strokes,ui,update);
      ui.clear.onclick=()=>{strokes.length=0;brush.redraw()};
      ui.undo.onclick=()=>{strokes.pop();brush.redraw()};
      art.detach=brush.detach;
    }else{
      art.detach?.();
      art.detach=null;
      ui.clear.onclick=ui.undo.onclick=null;
      draw(0);
      play();
    }
  }
  function busy(value){
    ui.stage.setAttribute('aria-busy',String(value));
    for(const e of [ui.mode,ui.time,ui.width,ui.play,ui.save,ui.clear,ui.undo])e.disabled=value;
  }
  async function choose(i){
    const ticket=++serial;
    pause();
    art?.detach?.();
    ui.clear.onclick=ui.undo.onclick=null;
    art=null;
    index=(i+subjects.length)%subjects.length;
    const [key,title]=subjects[index];
    history.replaceState(history.state,'',url(key));
    ui.title.textContent=title;
    ui.count.textContent=pad(index+1)+' / '+subjects.length;
    pages.forEach((button,k)=>button.setAttribute('aria-current',String(index===k)));
    ui.status.textContent='';
    busy(true);
    const sketch=document.createElement('i');
    sketch.style.cssText=thumb(index);
    ui.stage.replaceChildren(sketch);
    try{
      const width=Math.min(index===0?1320:index<=6?660:1050,clampSize());
      const picture=await paint(index,width);
      if(ticket!==serial||!el.open)return;
      art=picture;
      const canvas=art.canvas;
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label',title);
      canvas.style.filter='brightness('+(index===0?1.068:1.047)+')';
      ui.stage.replaceChildren(canvas);
      busy(false);
      mode();
    }catch{
      if(ticket===serial)ui.status.textContent='Painting unavailable. Try another illustration.';
    }
  }
  ui.play.onclick=()=>clock?pause():play();
  ui.time.oninput=()=>{draw(Number(ui.time.value)/1000);pause()};
  ui.time.onpointerdown=pause;
  ui.mode.onclick=()=>{manual=!manual;mode()};
  ui.left.onclick=()=>choose(index-1);
  ui.right.onclick=()=>choose(index+1);
  ui.save.onclick=()=>printPage(art.canvas,subjects[index][0]);
  let reel;
  ui.film.onclick=()=>{
    pause();
    reel=showFilm();
  };
  el.addEventListener('keydown',e=>{
    if(e.target.matches('input,canvas')||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      choose(index+(e.key==='ArrowLeft'?-1:1));
    }
  });
  const hide=()=>{
    if(!el.open)return;
    ++serial;pause();
    reel?.close();
    art?.detach?.();art=null;
    ui.undo.onclick=ui.clear.onclick=null;
    paintings.clear();
    ui.stage.replaceChildren();
    el.close();
    opener?.focus({preventScroll:true});
    after();
  };
  function close(){
    if(history.state?.inkBook){history.back();return}
    history.replaceState(history.state,'',url(null));
    hide();
  }
  function show(from,key){
    if(el.open)return;
    manual=false;
    opener=from;
    if(from&&typeof key==='number')history.pushState({...history.state,inkBook:true},'',url(subjects[key][0]));
    el.showModal();
    ui.close.focus({preventScroll:true});
    choose(typeof key==='number'?key:Math.max(0,subjects.findIndex(item=>item[0]===key)));
  }
  el.addEventListener('cancel',e=>{e.preventDefault();close()});
  ui.close.onclick=close;
  window.addEventListener('popstate',()=>{
    const key=new URL(location.href).searchParams.get('ink');
    if(key)show(opener,key);
    else hide();
  });
  return {show,get open(){return el.open}};
}

// Moving the brush loads the original pigments through a ragged, pressure-
// sensitive footprint. Vector strokes can be replayed for undo at any size.
function paintByHand(art,strokes,ui,update){
  const {canvas,source}=art,ctx=canvas.getContext('2d');
  const {width:w,height:h}=canvas;
  const events=new AbortController();
  const cursor=document.createElement('i');
  cursor.className='ink-tip';
  ui.stage.append(cursor);
  let active=null,x=.5,y=.5,frame=0;
  const paint=document.createElement('canvas');
  paint.width=w;paint.height=h;
  paint.getContext('2d').putImageData(source,0,0);
  const colour=ctx.createPattern(paint,'no-repeat');
  const listen=(type,fn)=>canvas.addEventListener(type,fn,{signal:events.signal});
  canvas.tabIndex=0;
  canvas.classList.add('ink-hand');
  canvas.setAttribute('aria-description','Move the brush using the arrow keys. Press space to dab or hold Shift while moving to paint.');
  // The nib is made of a broad belly and a fringe of individual hairs.
  function pull(a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],angle=Math.atan2(dy,dx);
    const nx=-Math.sin(angle),ny=Math.cos(angle);
    const [ax,ay,r]=a,[bx,by,s]=b;
    ctx.fillStyle=ctx.strokeStyle=colour;
    ctx.lineCap='round';
    ctx.beginPath();
    ctx.moveTo(ax+nx*r*.79,ay+ny*r*.79);
    ctx.lineTo(bx+nx*s*.79,by+ny*s*.79);
    ctx.lineTo(bx-nx*s*.79,by-ny*s*.79);
    ctx.lineTo(ax-nx*r*.79,ay-ny*r*.79);
    ctx.closePath();ctx.fill();ctx.beginPath();
    ctx.moveTo(bx+s*.79,by);
    ctx.arc(bx,by,s*.79,0,Math.PI*2);
    ctx.fill();
    for(let k=-15;k<=15;k++){
      const d=k/15*(.97+.062*Math.sin(k*60));
      ctx.lineWidth=Math.max(.8,s*(.024+.04*Math.cos(k*35)**2));
      ctx.globalAlpha=.34+.61*Math.cos(k*73)**2;
      ctx.beginPath();
      ctx.moveTo(ax+d*nx*r,ay+d*ny*r);
      const drift=Math.cos(k*41)*s*.13;
      ctx.lineTo(bx+d*nx*s+drift*ny,by+d*ny*s-drift*nx);
      ctx.stroke();
    }
    // Water beads break away from the outer edge of the stroke.
    ctx.beginPath();
    for(let k=0;k<64;k++){
      const t=k*2.39996,q=s*(.78+.34*Math.cos(k*231.72)**6);
      const px=bx+q*Math.cos(t),py=by+q*Math.sin(t);
      const radius=s*(.017+.095*Math.cos(k*123.8)**6);
      ctx.moveTo(px+radius,py);
      ctx.arc(px,py,radius,0,Math.PI*2);
    }
    ctx.globalAlpha=.78;
    ctx.fill();
    ctx.globalAlpha=1;
  }
  function redraw(){
    art.frame(0);
    for(const stroke of strokes){
      stroke.forEach((pt,i)=>pull(stroke[i-1]||pt,pt));
    }
    update();
  }
  function radius(){return h*Number(ui.width.value)/100}
  function place(){
    const box=canvas.getBoundingClientRect(),holder=ui.stage.getBoundingClientRect();
    cursor.style.cssText='left:'+(box.left-holder.left+box.width*x)+'px;top:'+(box.top-holder.top+box.height*y)+'px;width:'+2*box.height*radius()/h+'px';
  }
  function add(first,pressure=1){
    if(first)strokes.push([]);
    const line=strokes[strokes.length-1];
    const last=line[line.length-1];
    const distance=last?Math.hypot(last[0]-x*w,last[1]-y*h):0;
    const speed=clamp(distance/(radius()*1.5));
    const tip=radius()*pressure*(1-.32*speed+.063*Math.sin(32*x+48*y));
    const pt=[Math.round(w*x),Math.round(y*h),last?last[2]*.48+tip*.52:tip];
    pull(line[line.length-1]||pt,pt);
    line.push(pt);
    update();
  }
  function move(e,first=false){
    if(!e.isPrimary)return;
    const box=canvas.getBoundingClientRect();
    x=clamp((e.clientX-box.left)/box.width);
    y=clamp((e.clientY-box.top)/box.height);
    if(active===e.pointerId)add(first,e.pointerType==='pen'?.28+1.3*e.pressure:1);
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;place()});
  }
  listen('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    active=e.pointerId;
    canvas.setPointerCapture(active);
    move(e,true);
  });
  listen('pointermove',e=>move(e));
  listen('lostpointercapture',()=>{active=null});
  listen('focus',place);
  listen('keydown',e=>{
    const n={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],' ':[0,0]}[e.key];
    if(!n)return;
    e.preventDefault();
    x=clamp(x+n[0]*.035*h/w);
    y=clamp(y+n[1]*.035);
    place();
    if(e.shiftKey||e.key===' ')add(true);
  });
  ui.width.oninput=place;
  redraw();
  return {redraw,detach(){
    events.abort();
    cancelAnimationFrame(frame);
    cursor.remove();
    ui.width.oninput=null;
    canvas.classList.remove('ink-hand');
    canvas.removeAttribute('tabindex');
    canvas.removeAttribute('aria-description');
  }};
}

async function printPage(canvas,key){
  const print=document.createElement('canvas');
  const pad=Math.round(canvas.height*.07);
  print.width=canvas.width+pad*2;
  print.height=canvas.height+pad*2;
  const sheet=print.getContext('2d');
  sheet.fillStyle='#fcf6ea';
  sheet.fillRect(0,0,print.width,print.height);
  const paper=new Image();
  paper.src=new URL('paper.png',import.meta.url);
  await paper.decode().catch(()=>{});
  if(paper.naturalWidth){
    sheet.fillStyle=sheet.createPattern(paper,'repeat');
    sheet.fillRect(0,0,print.width,print.height);
  }
  sheet.globalCompositeOperation='multiply';
  sheet.filter=canvas.style.filter;
  sheet.drawImage(canvas,pad,pad);
  print.toBlob(blob=>{
    if(!blob)return;
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob);
    link.download='Sreevidya-'+key+'.png';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  });
}

// Fetch the film only when someone asks to watch it.
function showFilm(){
  const cinema=document.createElement('dialog');
  cinema.id='ink-cinema';
  cinema.setAttribute('aria-label','Sreevidya in ink');
  cinema.innerHTML='<div><h2>Sreevidya in ink</h2>'+tool('close','Close film')+'</div>'+
    '<video controls playsinline aria-label="An instrumental score accompanies all eleven illustrations as they fill with ink."></video>';
  const video=cinema.querySelector('video');
  const mutedAudio=document.querySelector('#audio[aria-pressed="true"]');
  mutedAudio?.click();
  document.body.append(cinema);
  cinema.querySelector('button').onclick=()=>cinema.close();
  cinema.onclose=()=>{
    video.pause();
    video.removeAttribute('src');
    video.load();
    cinema.remove();
    mutedAudio?.click();
  };
  cinema.showModal();
  video.src=new URL('in-ink.mp4',import.meta.url);
  video.play().catch(()=>{ /* Native controls remain available. */ });
  return cinema;
}
