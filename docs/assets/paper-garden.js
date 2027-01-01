// Each paper always grows the same plant. The subject chooses a family,
// the record fixes the leaf angle, shape and flowers, and the pot carries
// the same figure number that appears in the illustrated index.
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const palettes=[
  ['#173f37','#296751','#56904f','#8ea94f','#d6cb6c','#ec7859'],
  ['#204c43','#326d68','#61998a','#84b698','#d3d685','#eab93e'],
  ['#314436','#55743b','#8a9d40','#b9bd5b','#e4df97','#ca5233']
];
function flower(x,y,size,n,colour) {
  return `<g transform="translate(${x} ${y}) scale(${size})" stroke="#844725" stroke-width=".85">
    ${range(n,i=>`<path transform="rotate(${360*i/n})" fill="${colour}" d="M0 0Q-8-7-2-10L0-13 2-10Q7-7 0 0Z"/>`)}
    <circle r="3.3" fill="#fad362"/>
  </g>`;
}
function rosette(seed,area) {
  const [dark,shadow,green,tone,gold,bloom]=palettes[area];
  const offset=seed*41%360,turn=seed%3===0?144.8:137.508;
  const shape=['M0 0Q-19-9-12-33Q-10-41 0-52Q13-42 12-29Q17-7 0 0Z',
               'M0 0Q-22-15-11-33Q-6-40 0-58Q25-17 0 0Z',
               'M0 0C-20-7-20-39-5-44L0-48 4-44C21-43 21-10 0 0Z'][seed%3];
  const n=24+seed%5;
  const leaves=range(n,i=>{
    const f=i/(n-1),angle=(offset+i*turn)%360;
    const light=angle>210||angle<35;
    const l=(1.13-.96*f)*(1+.09*Math.cos(i*seed));
    const delay=Math.round(i*18);
    return `<g transform="rotate(${angle}) scale(${(.78+.14*(seed%4)).toFixed(2)} 1)">
      <g transform="scale(${l.toFixed(3)})">
      <g class="unfurl" style="--bud:${delay}ms">
        <path d="${shape}" fill="${light?tone:green}" stroke="${dark}" stroke-width="1.3"/>
        <path d="M0 0Q-13-6-11-27L-4-42Q-7-16 0 0" fill="${light?green:shadow}"/>
        <path d="M1-5Q2-26-1-43Q11-27 1-5" fill="${light?gold:tone}"/>
        <path d="M0-2Q-2-24 0-43M-7-16L-4-9M-9-22L-6-14" fill="none" stroke="${dark}" stroke-width=".65"/>
        <path d="M-8-35L-1-44L8-36Q3-38-1-40Z" fill="${i%4?gold:bloom}"/>
      </g></g></g>`;
  });
  const side=seed%2?1:-1;
  let branch='M90 82';
  const flowers=range(2+seed%3,i=>{
    const x=90+side*(35+13*i),y=17+8*i+Math.round(Math.sin(seed+i)*6);
    branch+=i?`L${x} ${y}`:`Q${90+side*12} 30 ${x} ${y}`;
    return flower(x,y,.72-(i%2)*.18,5+seed%3,bloom);
  });
  return `<g class="gardenBloom"><path d="${branch}" fill="none" stroke="${shadow}" stroke-width="2.1"/>${flowers}</g>
    <g transform="translate(90 58) scale(1 .74)">${leaves}</g>`;
}
function pot(fig,area) {
  const band=['#52632e','#24584b','#9b4220'][area];
  return `<ellipse cx="92" cy="135" rx="46" ry="3" fill="#a77e38" opacity=".25"/>
    <g stroke="#63301d" stroke-width="1.3" stroke-linejoin="round">
      <path fill="#d47839" d="M48 80Q45 111 65 132Q88 137 115 132Q133 111 132 80Z"/>
      <path fill="#a84d26" stroke="none" d="M48 88Q46 109 65 132L79 134Q62 115 63 91ZM119 90Q122 112 107 133L114 132Q130 115 131 89Z"/>
      <path fill="#f3b864" d="M46 77Q90 85 134 77L133 88Q90 97 47 88Z"/>
      <path fill="#fae1a0" d="M51 101Q90 108 129 101L126 113Q91 120 54 113Z"/>
      <path fill="none" d="M49 94Q90 101 131 94M61 126Q90 132 118 126M51 83Q91 89 129 83" stroke-width=".95"/>
      ${range(4,j=>`<g transform="translate(${60+20*j} ${107+(j===1||j===2?3:0)})"><path d="M-6 0Q0-7 6 0Q0 8-6 0" fill="${band}" stroke-width=".7"/><circle r="1" fill="#ffcb5a" stroke="none"/></g>`)}
      ${range(9,i=>`<path d="M${54+i} 115l8 10" stroke-width=".5" fill="none"/>`)}
      <path d="M90 89V101" fill="none"/>
      <g transform="translate(90 112) rotate(-6)">
        <path fill="#fff3d0" d="M-13-11L-3-14H5L13-11V11H-13Z"/>
        <circle cy="-10" r="1.6" fill="#572e19"/>
        <text y="6" text-anchor="middle" font-family="Georgia,serif" font-size="16" fill="#4e291a" stroke="none">${fig}</text>
      </g>
    </g>`;
}

export function plant(record,number) {
  const seed=Number(record.id.slice(1));
  return `<svg viewBox="0 0 180 142" class="paperPlant" aria-hidden="true">
    <ellipse cx="90" cy="79" rx="44" ry="8" fill="#69391e" stroke="#925126" stroke-width="3"/>
    ${rosette(seed,record.area)}
    ${pot(number,record.area)}
  </svg>`;
}

export const sprig=`<svg class="saveShoot" aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="#18543b" stroke-linejoin="round" stroke-width="1.4">
  <path d="M18 29Q20 19 16 14M18 23L24 14"/>
  <path fill="#739449" d="M17 18Q5 18 4 6Q16 7 17 18Z"/>
  <path fill="#458058" d="M19 21Q20 8 33 9Q30 21 19 21Z"/>
  <path d="M12 14L18 19M19 21L26 15" stroke="#f4df9a" stroke-width=".85"/>
  <path fill="#ca6e37" stroke="#71381e" d="M11 24H26L24 32H13ZM10 22H27V25H10Z"/>
</svg>`;
