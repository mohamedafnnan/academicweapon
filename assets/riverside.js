// The pen follows the edge of the water, picks up the current experiment,
// then turns back into the rope on a kettuvallam.
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const fixed=n=>Number(n.toFixed(2));
function coconut(x,y,scale,angle) {
  const leaf=(n)=>{
    let hairs='';
    for(let j=1;j<29;j++){
      const u=j/29, v=1-u;
      const a=fixed(82*u), b=fixed(-104*u*v+11*u*u);
      hairs+='<path d="M'+a+' '+b+'q2 4 '+fixed(7+4*u)+' '+fixed((21+7*Math.cos(j*2.4))*Math.sin(Math.PI*u)+4)+'q-4-4 -5-10Z"/>';
    }
    return '<g transform="rotate('+[5,31,57,-22,-55,5,40,62,-32][n]+') scale('+([1,.9,.78,.92,.68,1,.88,.74,.84][n])+')"><path d="M0 0Q41 -52 82 11Q42 -47 0 4Z"/>'+hairs+'</g>';
  };
  return '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+')"><path d="M-4 0Q15-66 -2-127Q20-62 5 0Z"/>'+
    times(14,i=>'<path d="M'+fixed(9*Math.sin(i*.23)-4)+' '+(-8.5*i)+'l9 -2" stroke-width=".75" stroke="#eedfb9"/>')+
    '<g transform="translate(0 -126)">'+times(5,leaf)+'<g transform="scale(-1 1)">'+times(4,i=>leaf(i+5))+'</g><circle r="6"/><circle cx="7" cy="5" r="5"/></g></g>';
}
export function landscape(svg) {
  // Fixed seeds keep the ripples and the crosshatching on the same paper.
  let seed=2577;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const silhouette=times(2,n=>'<g transform="'+(n?'translate(1600 0) scale(-1 1)':'')+'">'+
    '<path d="M-10 145L-10 87q50-34 109-6t102-13q70-29 112 17q30 19 93 8l99 37Z" fill="#d4af64" opacity=".28"/>'+
    '<path d="M-1 109Q120 88 196 104T348 115L502 134L0 148Z" fill="#8d8f5b" opacity=".35"/>'+
    times(23, i=>'<use href="#palmTree" transform="translate('+fixed(10+16*i+rand()*11)+' '+fixed(113+rand()*19)+') scale('+fixed(.12+rand()*.22)+')"/>')+
    times(34,i=>'<path d="M'+fixed(rand()*375)+' '+fixed(121+rand()*40)+'q24 -1 76 1q-57 2-76-1Z" fill="#676e40" opacity="'+(.15+.23*rand())+'"/>')+'</g>');
  svg.innerHTML=`<defs><g id="palmTree" fill="#3c6046">${coconut(0,0,1,3)}</g>
   <linearGradient id="bank"><stop stop-color="#173d31"/><stop offset=".36" stop-color="#556840"/><stop offset=".6" stop-color="#b64623"/><stop offset="1" stop-color="#713d1d"/></linearGradient>
   <linearGradient id="flare"><stop stop-color="#dc8d2f" stop-opacity="0"/><stop offset=".77" stop-color="#bd3516"/><stop offset="1" stop-color="#f19625"/></linearGradient>
   </defs>
   <g opacity=".85">${silhouette}</g>
   <g fill="#415939" opacity=".89">${coconut(52,125,.72,12)}${coconut(107,123,.47,-12)}${coconut(174,121,.27,13)}${coconut(1510,122,.61,-14)}${coconut(1581,130,.75,-8)}</g>
   <g stroke="#543b20" stroke-width="1.35" stroke-linejoin="round" class="riceBoat">
    <path fill="#78502b" d="M0 0Q28 12 132 0Q116 11 107 11H25Q12 11 0 0Z"/>
    <path fill="#e7b55f" d="M16 3Q17-21 34-24H91Q103-24 110 1Z"/>
    <path fill="#694323" d="M29 2V-8H101V2Z"/>
    ${times(9,i=>'<path d="M'+(32+i*8)+' 2v-10" stroke="#f3c372" stroke-width="3"/>')}
    ${times(18,i=>'<path d="M'+(31+i*4)+' -22l-5 12" stroke-width=".58"/>')}
    <path d="M40-23Q46-21 48-8M81-23Q90-19 91-8M11 15l122-1M35 19l90-1" fill="none"/>
   </g>
   <path d="M0 140C224 125 282 160 387 113S450 46 537 53H1063C1198 41 1159 169 1433 131T1610 135" stroke="url(#bank)" stroke-width="1.4" opacity=".34" fill="none"/>
   <path class="waterLine" fill="none" stroke="url(#bank)" stroke-linecap="round" stroke-width="2.3"/>
   <path class="waterPulse" fill="none" stroke="url(#flare)" stroke-width="4.2" stroke-dasharray="0.038 .962" pathLength="1"/>
   <g class="riverBirds" fill="#2d4331">${times(3,i=>'<path transform="translate('+(-33*i)+' '+[0,-11,5][i]+') scale('+(1-i*.14)+')" d="M0 0Q10-6 15 2Q20-7 29-4Q18-3 15 6Q8-2 0 0Z"/>')}</g>`;
}

function circle(x,y,r){
 return `<circle cx="${x}" cy="${y}" r="${r+3}" fill="#faf2df" stroke="#a27736" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fbf3e3" stroke="#153e32" stroke-width="1.15"/><circle cx="${x}" cy="${y}" r="${r-3}" fill="none" stroke="#93602c" stroke-dasharray=".8 2.1" stroke-width=".65"/>`;
}
export const accents=[
 `<g class="wicks" fill="#fff380"><path d="M34 141Q32 138 37 129Q37 134 38 139Q37 143 34 141Z"/><path d="M65 140Q63 134 68 129Q68 136 70 140Z"/></g>
  <g fill="none" stroke="#ffe393" stroke-width=".85" class="tuned">${times(4,i=>'<path d="M'+(70+i*2)+' 72Q101 132 '+(139+i*1.7)+' 212"/>')}</g>
  <g class="resonance" fill="none" stroke="#a74a18" stroke-width="1.3">${times(3,()=>'<ellipse rx="27" ry="13"/>')}</g>
  <g class="ringLight" fill="#fff3a3" stroke="#9e490d"><path d="M0 -8Q1 0 8 0Q0 1 0 8Q-1 0-8 0Q0-1 0-8Z"/></g>
  <g class="staff" fill="none" stroke="#945120" stroke-width=".68">
   ${times(3,i=>'<path transform="translate(0 '+(i*3)+')" d="M81 74C42 35 114 -9 160 15S235 30 256 10"/>')}
  </g><g fill="#7b4218" class="swaras">${times(5,()=>'<path d="M0 0v-12q6 2 6 6q-3-3-5-3v9a3.4 2.5 -23 1 1-1-2Z"/>')}</g>`,
 `<path d="M236 142C222 213 192 277 108 264" stroke="#ffe7b6" stroke-width="2.9" fill="none"/>
  <path class="leader" d="M236 142C222 213 192 277 108 264" stroke-dasharray="2 3"/>
  <circle cx="236" cy="142" r="10" stroke="#a93f19" fill="none" stroke-dasharray="4 2"/>
  <g transform="translate(69 245)">
   ${circle(0,0,58)}
   <g id="magnified">
    <path d="M1-24q-4-19 10-21q7-1 5 6q-3 4-6 1" fill="none" stroke="#546129" stroke-width="1.8"/>
    <path d="M0-28C-18-24-16 17 0 36C18 20 20-26 0-28" fill="#99ab46" stroke="#384926" stroke-width="1.15"/>
    ${times(7,i=>'<path stroke="'+(i%2?'#415327':'#d9ce63')+'" stroke-dasharray="2 3.2" stroke-width="3.3" fill="none" d="M0-26Q'+((i-3)*9)+' 0 0 32"/>')}
   </g>
   <g class="jaws" stroke="#173d32" stroke-width="1.1">
    ${times(2,()=>'<g><path d="M-34 -6H-13V6H-34Z" fill="#c88628"/><path d="M-21 6L-9 17H-2V9Q-8 0-2-10V-18H-10L-21-6Z" fill="#496056"/><path d="M-1-10Q-7 0-1 10" fill="none" stroke="#cf541f" stroke-width="2.7"/><circle cx="-15" r="3.5" fill="#efc155"/><path d="M-17 0h4"/></g>')}
   </g>
   <text y="48" x="0" text-anchor="middle" class="numbered"></text>
  </g>`,
 `<g stroke="#f2b34a" fill="none" class="meterFlow"><path pathLength="1" stroke-width="2" stroke-dasharray=".12 .88" d="M255 244Q273 264 299 250Q320 231 253 233"/></g>
 <path class="leader" d="M253 205C314 204 309 285 382 261" stroke-dasharray="2 3"/>
 <g transform="translate(408 241)">${circle(0,0,58)}
  <path d="M-39-13A43 43 0 0 1 39-13" stroke="#8a5025" fill="none"/>
  <g transform="translate(0 5)">
   ${times(21,i=>'<path transform="rotate('+(-66+i*6.6)+')" d="M0 -42V-'+(i%4?38:34)+'" stroke="#425638" stroke-width="'+(i%4?.8:1.4)+'"/>')}
   <path class="pointerArm" d="M-1.6 4L0-40L1.6 4Z" fill="#bd3816"/>
   <circle r="4" fill="#8e5c25" stroke="#17382d"/>
  </g>
  <text x="-44" y="1" class="numbered">0</text><text x="38" y="1" class="numbered">5</text>
  <text x="0" y="24" text-anchor="middle" class="numbered volts"></text>
  <text x="0" y="38" text-anchor="middle" style="font-size:14px">volts</text>
 </g>
 <g transform="translate(226 202) skewX(25) rotate(-6)">
  <rect x="-10" y="-4.8" width="21" height="9" fill="#d0c99d"/><text x=".4" text-anchor="middle" y="3" class="numbered lcd" style="font-size:7.8px"></text>
 </g>`,
 `<g transform="translate(145 81) skewY(-1)">
   <rect width="92" height="70" rx="3" fill="#0c281d"/>
   <path d="${times(9,i=>'M'+(10*i+6)+' 0v70')+times(7,i=>'M0 '+(i*10+5)+'h92')}" stroke="#537052" stroke-width=".5" fill="none"/>
   <path id="greenBlur" stroke-width="4" stroke="#a2e653" fill="none" opacity=".17"/>
   <path id="greenLine" stroke-width="1.25" stroke="#ccff91" fill="none"/>
   <circle class="phosphor" cy="34" r="2" fill="#fcffcc"/>
 </g><circle cx="426" cy="205" r="5" fill="#ffb456" class="led"/>
 <path d="M126 252Q202 264 244 269" id="paperTrace" fill="none" stroke="#9a4521" stroke-width=".87"/>
 <path d="M299 268C384 277 394 292 456 279S510 306 461 314" fill="none" stroke="#9c3517" stroke-width="1.7"/>`
];
