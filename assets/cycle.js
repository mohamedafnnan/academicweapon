// Carnatic rhythm and pitch illustrations. All sounds are synthesized on demand.
const tau = Math.PI * 2;
const notes = ['Sa', 'Ri', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni'];
const pitches = [0, 2, 4, 5, 7, 9, 11].map(step => 240 * 2 ** (step / 12));
const actions = ['Clap', 'Little finger', 'Ring finger', 'Middle finger', 'Clap', 'Wave', 'Clap', 'Wave'];
const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
const round = n => Number(n.toFixed(2));
const point = (beat, radius) => [round(radius * Math.sin(beat * tau/8)), round(-radius * Math.cos(beat * tau/8))];
const arc = (from, to, r) => 'M'+point(from,r)+' A'+r+' '+r+' 0 0 1 '+point(to,r);
const svg = (box, content, cls='') => `<svg class="${cls}" aria-hidden="true" viewBox="${box}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
const play = svg('0 0 20 20', '<path fill="currentColor" d="M4 2 18 10 4 18Z"/>');
const pause = svg('0 0 20 20', '<path fill="currentColor" d="M4 2H8V18H4ZM12 2H16V18H12Z"/>');
const reset = svg('0 0 24 24','<path stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M4 10a8 8 0 1 1 1 7 M4 4v6h6"/>');
let serial = 0;

// Printed lotus floating on a ring of little rice-grain dots.
function lotus(ink, wash) {
  return `<g stroke="${ink}" fill="none" stroke-width="1">
    ${repeat(16, i => `<g transform="rotate(${i*22.5})">
      <path fill="${i%2 ? wash : ink}" d="M0-61Q-21-72 0-99Q21-72 0-61Z"/>
      <path stroke="${i%2 ? ink : wash}" d="M0-64Q-12-74 0-93Q12-74 0-64ZM0-65V-86 M-3-79L0-73 3-79"/>
      <g transform="rotate(11.25)">
        <path fill="${ink}" d="M0-70Q-13-86 0-105Q13-86 0-70"/>
        <path stroke="${wash}" d="M0-76Q-6-90 0-99Q6-90 0-76"/>
        <circle cy="-109" r="1.6" fill="${ink}"/>
      </g></g>`)}
    <circle r="64" stroke-width="3.5" fill="${wash}"/>
    <circle r="59" stroke-dasharray="1 4" stroke-width="2.4" stroke-linecap="round"/>
    <circle r="55" stroke-width=".8"/>
  </g>`;
}

function bells(id) {
  const form = `<path fill="#9d351d" stroke="#632b1b" stroke-width="1.2" d="M-6-15Q-9-28 0-29Q9-28 6-15H3Q6-26 0-26Q-5-26-3-15Z"/>
    <circle r="19" fill="url(#${id})" stroke="#592d0c" stroke-width="1.25"/>
    <path stroke="#74430f" stroke-width=".7" fill="none" d="M-19-2Q0-6 19-2 M-19 2Q0-2 19 2 M-3 18Q-20 9 -14-8 M-6 17Q-19 8-14-5 M15-5Q20 10 5 17"/>
    <path stroke="#5b2609" stroke-width="2.6" d="M-19 0Q0-4 19 0 M0 4Q-3 12 0 19"/>
    <circle cy="6" r="3.7" fill="#341b0a"/>
    <path stroke="#fff0ac" stroke-width="1.4" fill="none" d="M-18-1Q-3-4 13-2M-13-7Q-9-14-1-15M-9 3Q-10 9-6 11"/>
    <ellipse cx="-8" cy="-10" rx="3" ry="2" fill="#fff5ce" transform="rotate(-20 -8 -10)"/>`;
  return `<defs>
      <radialGradient id="${id}" cx="33%" cy="26%" r="75%">
        <stop stop-color="#fff6bd"/><stop offset=".28" stop-color="#f9c358"/><stop offset=".66" stop-color="#cf8215"/><stop offset=".93" stop-color="#905018"/><stop offset="1" stop-color="#e99f28"/>
      </radialGradient>
    </defs>
    <g transform="translate(0 -3)">
      <path d="M-31-12Q-24-34-3-28Q14-27 32-23 M-2-28C-11-42-28-34-3-28C10-44 19-27-2-28Z" fill="none" stroke="#a33218" stroke-width="4" stroke-linecap="round"/>
      <path d="M-31-12Q-24-34-3-28Q14-27 32-23" stroke-dasharray="1 3" stroke="#f49d41" stroke-width="2" fill="none"/>
      <g transform="translate(-17 0) rotate(18) scale(.92)">${form}</g>
      <g transform="translate(15 -6) rotate(-13) scale(.82)">${form}</g>
    </g>`;
}
function wheel(id) {
  const bars = [[-.5,3.5,'#155544'],[3.5,5.5,'#aa4322'],[5.5,7.5,'#b07422']];
  const art = svg('-175 -175 350 350',`
    <g fill="none" stroke="#bd8c46">
      <circle r="113" stroke-width=".9"/><circle r="155"/>
      <circle r="134" stroke-dasharray="1 4" stroke-width="3" stroke-linecap="round"/>
      ${bars.map(([a,b,c])=>`<path stroke="${c}" stroke-width="4" stroke-linecap="round" d="${arc(a+.065,b-.065,161)}"/>
        <path stroke="${c}" d="${arc(a+.12,b-.12,166)}"/>
        <path transform="rotate(${a*45})" fill="${c}" stroke="none" d="M0-170 5-161 0-152-5-161Z"/>`).join('')}
      ${repeat(8,i=>`<g transform="rotate(${i*45+22.5})" stroke="#9b5d20">
        <path fill="#e7b24d" d="M0-149Q-12-132 0-119Q12-132 0-149Z"/>
        <path fill="#783a14" d="M0-141Q-4-133 0-128Q4-133 0-141Z"/>
        <path fill="#1b5d45" d="M-6-128Q-9-144-26-143Q-18-130-6-128M6-128Q9-144 26-143Q18-130 6-128"/>
        <path d="M-18-125Q0-111 18-125M-11-145Q0-162 11-145"/>
      </g>`)}
    </g>
    <g fill="#bf4424">
      ${repeat(16,i=>`<circle transform="rotate(${i*22.5})" cy="-105" r="2.5"/>`)}
    </g>
    ${lotus('#135242','#fff4ce')}
    <g class="cy-bells">${bells(id)}</g>
    <g class="cy-hand" fill="#ae3e20"><path d="M-5-102L0-114 5-102 0-94Z"/></g>
    `, 'cy-mandala');
  return `<div class="cy-wheel" role="group" aria-label="Eight beats of Ādi tāla">
    ${art}
    <div class="cy-gesture" aria-hidden="true">Clap</div>
    ${actions.map((name,i)=>{
      const [x,y]=point(i,134);
      return `<button class="cy-beat" type="button" style="left:${50+x/3.5}%;top:${50+y/3.5}%" aria-label="Accent beat ${i+1}, ${name}" title="Beat ${i+1} · ${name}">${i+1}</button>`;
    }).join('')}
  </div>
  <div class="cy-tip">Tap a beat to add or remove its accent.</div>
  <div class="cy-controls">
    <button type="button" class="cy-play">${play} Play</button>
    <label class="cy-tempo"><span class="cy-hidden">Tempo in beats per minute</span>
      <input type="range" min="48" max="160" step="1" value="88">
      <span class="cy-speed">88 bpm</span>
    </label>
    <button type="button" class="cy-reset" aria-label="Reset tempo and accents" title="Reset tempo and accents">${reset}</button>
  </div>`;
}

// Pluckable strings above a carved, scalloped soundboard.
function instrument(id) {
  const tone = svg('0 0 514 76',`
    <path stroke="#b69862" stroke-dasharray="1 5" stroke-width="1.8" d="M2 38H512"/>
    <path class="cy-wave" fill="none" stroke="#b54123" stroke-width="2.6" stroke-linecap="round"/>
  `, 'cy-scope');
  const wood = svg('0 0 560 268',`
    <defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#713217"/><stop offset=".08" stop-color="#cf6b2e"/>
        <stop offset=".22" stop-color="#873312"/><stop offset=".58" stop-color="#62260f"/>
        <stop offset=".85" stop-color="#aa481b"/><stop offset=".95" stop-color="#cc6d32"/><stop offset="1" stop-color="#4d200a"/>
      </linearGradient>
    </defs>
    <g stroke-linejoin="round">
    <path d="M10 44Q65 6 137 24Q209 42 280 3Q351 42 423 24Q495 6 550 44L550 224Q495 262 423 244Q351 226 280 265Q209 226 137 244Q65 262 10 224Z" fill="url(#${id})" stroke="#552508" stroke-width="3"/>
    <path d="M19 50Q65 15 137 32Q209 50 280 13Q351 50 423 32Q495 15 541 50V218Q495 253 423 236Q351 218 280 255Q209 218 137 236Q65 253 19 218Z" fill="none" stroke="#fdca65" stroke-width="2"/>
    <rect x="25" y="47" width="510" height="174" rx="17" fill="#114338" stroke="#4b210a" stroke-width="4"/>
    <rect x="31" y="53" width="498" height="162" rx="12" fill="none" stroke="#f9c564" stroke-width="1.5"/>
    <rect x="36" y="58" width="488" height="152" rx="10" fill="none" stroke="#f1bd61" stroke-dasharray="1 5" stroke-width="2" stroke-linecap="round"/>
    <g transform="translate(280 134) scale(.63)">${lotus('#dfa951','#104338')}
    ${repeat(12,i=>`<path transform="rotate(${i*30})" fill="#e77d39" d="M0-50Q16-32 0-9Q-16-32 0-50Z"/>`)}
    <circle r="8" fill="#e7ad53"/></g>
    ${[0,180].map(a=>`<g transform="rotate(${a} 280 134)" stroke="#c89643" stroke-width="1.4">
      <path d="M43 134Q130 18 201 128Q128 249 43 134Z M54 134Q131 39 192 128Q123 228 54 134Z" fill="none"/>
      ${repeat(12,i=>`<path d="M${70+i*10} 134q-9 -17 0 -${15+Math.round(21*Math.sin(i*.28))}q12 18 0 ${15+Math.round(21*Math.sin(i*.28))}q-9 17 0 ${15+Math.round(21*Math.sin(i*.28))}q12 -18 0 -${15+Math.round(21*Math.sin(i*.28))}" fill="none"/>`)}
      <path d="M50 134H200" stroke="#e9c464"/>
    </g>`).join('')}
    </g>`,'cy-wood');
  return `<div class="cy-tuning">${tone}<output class="cy-pitch"></output></div>
    <div class="cy-board" role="group" aria-label="Seven plucked strings">
      ${wood}
      <div class="cy-strings">
        ${notes.map((n,i)=>`<button type="button" class="cy-key" aria-label="${n}, ${Math.round(pitches[i])} hertz">
          ${svg('0 0 44 240',`<path d="M22 12V228" stroke="#311707" stroke-width="6" opacity=".5"/>
          <path class="cy-string" d="M22 12V228" stroke="#ffe59b" stroke-width="3" fill="none"/>
          ${[12,228].map(y=>`<g transform="translate(22 ${y})"><circle r="10" stroke="#532609" stroke-width="2" fill="#d99c3d"/><circle r="6" stroke="#ffdd81" fill="#90511f"/><path d="M-4 0H4" stroke="#4e210b" stroke-width="2"/></g>`).join('')}`)}
          <span>${n}</span></button>`).join('')}
      </div>
    </div>
    <div class="cy-tip">Pluck a string to start a phrase of up to 16 notes.</div>
    <div class="cy-controls">
      <button type="button" class="cy-play">${play} Play scale</button>
      <div class="cy-phrase" aria-hidden="true"></div>
      <button type="button" class="cy-reset" aria-label="Clear phrase" title="Clear phrase" disabled>${reset}</button>
    </div>`;
}

// Short inharmonic partials model brass. The longer string tones decay
// faster in the high harmonics, so each note softens as it rings.
function soundBank() {
  let context;
  const cache = new Map();
  function generate(audio, key) {
    const bell = key < 0;
    const rate = audio.sampleRate;
    const sample = audio.createBuffer(1, Math.floor(rate*(bell ? .44 : 1.42)), rate);
    const channel = sample.getChannelData(0);
    const partials = bell ? [764,1191,1435,1955,2560,3120,4570] : [1,2,3.005,4.008,5.02,7.04];
    partials.forEach((partial, i)=>{
      const hz = bell ? partial * (key === -2 ? .84 : 1) : pitches[key]*partial;
      const delay = bell ? i%3*.008 : 0;
      const gain = (bell ? .105 : .20) / (1+.47*i);
      const decay = bell ? 13+i*2 : 3.9+.9*i;
      for(let j=Math.ceil(delay*rate); j<channel.length; j++){
        const t=j/rate-delay;
        const body= Math.sin(hz*t*tau) + (bell ? .48*Math.sin((hz*1.012)*t*tau) : .22*Math.sin((hz+1.6)*t*tau));
        channel[j]+=gain * Math.min(1,t*420) * Math.exp(-t*decay) * body;
      }
    });
    return sample;
  }
  return {
    play(key,volume=1) {
      if(!window.AudioContext)return false;
      context ??= new AudioContext();
      if(context.state==='suspended')context.resume();
      if(!cache.has(key))cache.set(key,generate(context,key));
      const source=context.createBufferSource(), level=context.createGain();
      source.buffer=cache.get(key);
      level.gain.value=volume;
      source.connect(level).connect(context.destination);
      source.start();
      return true;
    },
    close() { context?.close(); cache.clear(); }
  };
}

export function mountCycle(element, kind){
  const dance=kind==='dance', id='swara-'+(++serial);
  const wrap=document.createElement('div');
  wrap.className='cy-study '+(dance?'cy-dance':'cy-music');
  wrap.innerHTML=dance?wheel(id):instrument(id);
  element.replaceChildren(wrap);
  const find=s=>wrap.querySelector('.cy-'+s);
  const controls=[...wrap.querySelectorAll(dance?'.cy-beat':'.cy-key')];
  const sound=soundBank();
  let running=false, timer, frame, sequence=[], cursor=0, next=0;
  const button=find('play'), clear=find('reset'), tip=find('tip');
  const hint=tip.textContent;
  let accents;
  function label(){
    const text=dance ? (running?'Pause':'Play') : (running?'Stop':sequence.length?'Play phrase':'Play scale');
    button.innerHTML=(running?pause:play)+text;
  }
  function stop(){
    running=false;
    clearTimeout(timer);
    label();
  }
  function playTone(key,volume){
    try {
      if(sound.play(key,volume))return;
    } catch { /* The control is still useful without audio. */ }
    tip.textContent='Sound is unavailable in this browser. Follow the illustration instead.';
  }
  function strike(i){
    controls.forEach((b,j)=>b.classList.toggle('cy-on',i===j));
    find('gesture').textContent=actions[i];
    const hand=find('hand');
    hand.style.transform='rotate('+45*i+'deg)';
    find('bells').animate?.([{transform:'rotate(-9deg)'},{transform:'rotate(6deg)'},{transform:'rotate(0)'}],{duration:240});
    playTone(accents[i]?-2:-1,accents[i] ? 1.35 : .51);
  }
  function wave(i,elapsed){
    const cycles=pitches[i]/60;
    const amplitude=elapsed==null ? 18 : 16+14*Math.exp(-elapsed*.0027);
    const phase=elapsed==null ? 0 : elapsed*.012;
    const line=repeat(241, j=>{
      const x=j/240, angle=x*tau*cycles-phase;
      const y=38+amplitude*Math.sin(Math.PI*x)*(Math.sin(angle)+.20*Math.sin(2*angle));
      return (j?'L':'M')+round(x*510+2)+' '+round(y);
    });
    find('wave').setAttribute('d',line);
    const caption=notes[i]+' · '+Math.round(pitches[i])+' Hz';
    if(find('pitch').textContent!==caption)find('pitch').textContent=caption;
  }
  function pluck(i){
    const string=controls[i].querySelector('.cy-string');
    const start=performance.now();
    playTone(i);
    controls.forEach((b,j)=>{
      b.classList.toggle('cy-on',i===j);
      b.querySelector('.cy-string').setAttribute('d','M22 12V228');
    });
    cancelAnimationFrame(frame);
    function vibrate(now){
      const t=Math.max(0,now-start);
      const swing=22*Math.exp(-t*.005)*Math.cos(t*.085);
      string.setAttribute('d','M22 12Q'+round(22+swing)+' 120 22 228');
      wave(i,Math.min(1300,t));
      if(t<1300)frame=requestAnimationFrame(vibrate);
    }
    vibrate(start);
  }
  function phrase(){
    find('phrase').innerHTML=repeat(16,i=>`<i style="--cy-note:${sequence[i]??-1}"${i<sequence.length?' title="'+notes[sequence[i]]+'"':''}></i>`);
    clear.disabled=!sequence.length;
    tip.textContent=sequence.length ? sequence.map(i=>notes[i]).join(' ') : hint;
    label();
  }
  // Schedule against a fixed clock so synthesis and rendering do not slow the beat.
  function advance(action, interval){
    const now=performance.now();
    next+=interval;
    if(next<=now)next=now+interval;
    timer=setTimeout(action,next-now);
  }
  function beat(){
    strike(cursor);
    cursor=(cursor+1)%8;
    advance(beat,60000/Number(wrap.querySelector('input').value));
  }
  function melody(){
    const score=sequence.length?sequence:[0,1,2,3,4,5,6,5,4,3,2,1,0];
    if(cursor>=score.length){ stop();return; }
    pluck(score[cursor]);
    if(sequence.length)Array.from(find('phrase').children).forEach((p,j)=>p.classList.toggle('cy-sounding',j===cursor));
    cursor++;
    advance(melody,395);
  }
  function refreshAccents(){
    controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(accents[i])));
  }
  function resetStudy(){
    stop();
    cursor=0;
    tip.textContent=hint;
    if(dance){
      accents=[true,false,false,false,true,false,true,false];
      wrap.querySelector('input').value=88;
      find('speed').textContent='88 bpm';
      find('gesture').textContent=actions[0];
      find('hand').style.transform='';
      controls.forEach(b=>b.classList.remove('cy-on'));
      refreshAccents();
    }else{
      sequence=[];
      cancelAnimationFrame(frame);
      controls.forEach(b=>{
        b.classList.remove('cy-on');
        b.querySelector('.cy-string').setAttribute('d','M22 12V228');
      });
      wave(0,null);
      phrase();
    }
  }
  if(dance){
    wrap.querySelector('input').oninput=e=>find('speed').textContent=e.target.value+' bpm';
  }
  controls.forEach((b,i)=>{
    b.onclick=()=>{
      if(dance){
        accents[i]=!accents[i];
        refreshAccents();
        if(!running){strike(i);cursor=(i+1)%8;}
      }else{
        stop();
        if(sequence.length===16)sequence.shift();
        sequence.push(i);
        phrase();
        pluck(i);
      }
    };
  });
  button.onclick=()=>{
    if(running){stop();return;}
    running=true;
    next=performance.now();
    label();
    if(dance)beat();
    else {cursor=0;melody();}
  };
  clear.onclick=resetStudy;
  resetStudy();
  function visibility(){ if(document.hidden)stop(); }
  document.addEventListener('visibilitychange',visibility);
  return ()=>{
    document.removeEventListener('visibilitychange',visibility);
    stop();
    cancelAnimationFrame(frame);
    sound.close();
    wrap.remove();
  };
}
