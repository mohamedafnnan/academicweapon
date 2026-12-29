// Original teaching diagrams. These are explanatory drawings, not study data.
// Only literal geometry and internal palette values enter the SVG.
const K='#212320', V='#c6381d', W='#f7f5ef', G='#d9d5ca', H='#8f8d85', P='#ecc5b1';
const {sin,cos,PI,exp,abs,min,max,sqrt}=Math;
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const val=n=>Math.round(n*10)/10;
const style=(stroke,width,fill)=>' stroke="'+stroke+'" stroke-width="'+width+'" fill="'+fill+'"';
const line=(d,ink=K,w=1.7,fill='none',dash='')=>'<path d="'+d+'"'+style(ink,w,fill)+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
const dot=(x,y,r=3,c=K,ring='none',w=1.8)=>'<circle cx="'+val(x)+'" cy="'+val(y)+'" r="'+r+'"'+style(ring,w,c)+'/>';
const ring=(x,y,r,c=K,w=1.5,fill='none')=>dot(x,y,r,fill,c,w);
const rect=(x,y,a,b,f=W,k=K,w=1.7,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+a+'" height="'+b+'" rx="'+r+'"'+style(k,w,f)+'/>';
const group=(t,s)=>'<g transform="'+t+'">'+s+'</g>';
const at=(x,y,s,d=1,a=0)=>group('translate('+val(x)+' '+val(y)+') rotate('+a+') scale('+d+')',s);
const cut=(x,y,r=7,c=K)=>at(x,y,line('M-'+r+' 0H'+r+'M0 -'+r+'V'+r,c,1.2));
const trace=(n,f,c=K,w=1.6)=>line('M'+seq(n+1,i=>f(i/n,i).map(val).join(' ')+' '),c,w);
const seam=(x,y,u,v,c=H)=>line('M'+[x,y,u,v].join(' '),c,1,'none','5 5');
const pointer=(x,y,l,a=0,c=V)=>at(x,y,line('M0 0H'+l,c,2)+line('M'+l+' 0l-10 4 3-4-3-4z',c,1,c),1,a);
const crop=(x,y,w,h,r=18,c=K)=>seq(4,i=>group('translate('+(x+(i%2?w:0))+' '+(y+(i>1?h:0))+') scale('+(i%2?-1:1)+' '+(i>1?-1:1)+')',line('M0 '+r+'V0H'+r,c,2.1)));
const axes=(w,h,q)=>seq(w+1,i=>line('M'+i*q+' 0v'+q*h,i%5?G:H,i%5?.8:1.1))+seq(h+1,i=>line('M0 '+i*q+'h'+q*w,i%5?G:H,i%5?.8:1.1));
const grille=(a,b,l,s=7,r=1.8,c=K)=>at(a,b,seq(l,i=>dot(i*s,0,r,c)));
const fan=(x,y,u,v,a,b,c,d,n,ink=K,w=1)=>seq(n,i=>line('M'+[val(x+(u-x)*i/(n-1)),val(y+(v-y)*i/(n-1)),val(a+(c-a)*i/(n-1)),val(b+(d-b)*i/(n-1))].join(' '),ink,w));
const waveform=(x,y,w,a,n,c=K)=>seq(n,i=>{
 const t=i/n,q=.48+.29*cos(20*t)+.18*sin(42*t),h=val(a*(.02+abs(sin(t*PI)*q*(.56+.44*cos(74*t)))));
 return line('M'+val(x+w*t)+' '+val(y-h)+'v'+2*h,c,1.8)
});
const figures={
 R039(){
  const peak=(x,v,w)=>exp(-(((x-v)/w)**2));
  function beat(t){const x=(t+.05)%1;return .15*peak(x,.23,.06)-.14*peak(x,.385,.018)+peak(x,.422,.016)-.32*peak(x,.46,.023)+.24*peak(x,.727,.09)}
  return at(40,40,axes(40,13,13)+crop(0,0,520,169,15)+trace(650,t=>[t*520,116-104*beat(t*3)],V,3.5)+
   seq(3,i=>seam(64+173*i,10,64+173*i,263)+dot(64+173*i,13,4,V))+
   seq(3,j=>seq(77,i=>{const y=210+32*j,t=i/76,h=val((beat(3*t+.03*j)-beat(3*t-.03*j))*20+beat(3*t)*10+sin(70*t)*sin(10*t)*6);
   return line('M'+val(t*520)+' '+y+'v'+h,j===2?V:K,2.8)+dot(t*520,y+h,1.8,j===2?V:K)}))+line('M0 192H520',K,1))
 },
 R037(){
  const wave=(x,y)=>exp(-2.4*(x*x+y*y))*cos(x*8+y*3);
  return seq(35,j=>{
   const v=j/17-1;
   const curve=seq(82,i=>{const u=i/40.5-1;return val(300+u*171-v*96)+' '+val(203+u*52+v*75-wave(u,v)*145)+' '});
   return line('M'+curve,j>12&&j<21?V:K,j>12&&j<21?1.85:1.1,W)
  })+seq(18,j=>trace(70,t=>{const u=j/8.5-1,v=2*t-1;return [300+u*171-v*96,203+u*52+v*75-wave(u,v)*145]},H,.65))+
  line('M33 226 375 330 567 180M33 226V80M375 330v-21M567 180v-21',K,1.7)+pointer(71,92,107,17)+pointer(71,92,43,-37)
 },
 R044(){
  const magnet=line('M-108 127V-12A108 108 0 0 1 108-12V127H41V-12A41 41 0 0 0-41-12V127Z',K,2.6,W)+
    line('M-108 62h67v65h-67z',K,1.8,K)+line('M41 62h67v65H41z',V,1.8,V)+
    line('M-97 50V-12A97 97 0 0 1 97-12V50M-89 50V-12A89 89 0 0 1 89-12V50',H,1.35)+
    seq(8,i=>line('M-94 '+(90+i*4)+'h39',W,.7))+
    line('M53 113H96M53 117H96M53 121H96',W,1)+
    seq(12,i=>line('M-'+(106-i*5)+' 128c0 '+(142-i*10)+' '+(212-i*10)+' '+(142-i*10)+' '+(212-i*10)+' 0',V,1.2));
  const spins=(aligned)=>seq(5,j=>seq(5,i=>at(i*30,j*31,dot(0,0,2.7,K)+pointer(0,0,19,aligned?-75+(i%3)*6:((i*77+j*149)%360),aligned?V:K))));
  return at(142,177,magnet,.91,-90)+at(394,104,spins(true))+seam(393,264,528,264)+pointer(398,283,123,0)+crop(369,63,177,197,14)+
    seq(4,i=>line('M'+(399+i*36)+' 46q-8-8 0-15t0-15',V,2))
 },
 R040(){
  const fanScan=seq(34,i=>{
   const r=61+i*6.1;
   return line('M'+val(-.7*r)+' '+val(.714*r)+'A'+r+' '+r+' 0 0 0 '+val(.7*r)+' '+val(.714*r),i<13?H:K,1)
  })+seq(20,i=>{const a=(i/19-.5)*1.55;return line('M'+[sin(a)*61,cos(a)*61,sin(a)*262,cos(a)*262].map(val).join(' '),i%3?H:K,.85)});
  return at(228,64,fanScan+line('M-32 -9L-47 39Q0 83 47 39L32 -9Q0 -34-32 -9Z',K,2.5,W)+
   line('M-47 39Q0 82 47 39L44 24Q0 62-44 24Z',K,1.6,V)+
   line('M-12 -16C-39 -43-96 -47-134 31M-5 -20Q-68 -81-139 28',K,2.2)+
   line('M-52 148c16-33 30-34 45-25s18 17 30 13q27-5 26 29t-42 21q-59-2-59-38Z',V,2,P)+
   seq(8,i=>grille(-32+i%2*4,142+i*5,9,7,1.3,V)))+
   seam(274,210,400,106,V)+seam(275,234,400,278,V)+at(398,108,axes(11,11,15)+crop(0,0,165,165,12)+
   line('M0 82H165M82 0V165',K,1.25)+trace(150,t=>[165*t,151-138/(1+exp(-14*(t-.5)))],V,3.7))
 },
 R038(){
  const block=(x,y,n,size,rot)=>group('translate('+x+' '+y+') skewY(-21) scale(1 .84)',rect(0,0,n*size,n*size,W,K,2.3)+
    seq(n,i=>seq(n,j=>{const w=cos(i*.87+j*.32+rot)*sin(.58*j-rot);return rect(i*size,j*size,size,size,w>.62?V:w<-.45?K:w>0?G:W,W,.8)})));
  return seq(3,i=>block(48+43*i,95+31*i,12,15,i*.6))+
   fan(320,113,320,265,428,113,428,248,6,H,.9)+
   line('M328 142Q394 144 420 85M328 181Q376 176 433 233M328 220Q385 220 408 166',V,1.7)+
   seq(3,j=>at([455,485,442][j],[81,176,268][j],seq(28,i=>dot(39*cos(i*2.4)*sqrt(i/28),28*sin(i*2.4)*sqrt(i/28),3.4,j===1?V:K))+crop(-48,-37,96,74,10,j===1?V:K)))
 }
};

// Neighbouring slices share simplified folds for anatomical continuity.
function slice(zone=false){
 const half=line('M0 -132C-35 -146-62 -115-78 -88S-114 -34-107 21C-100 82-66 139-31 140S1 122-3 85L0 -132Z',K,2.2,W)+
  line('M-11-121C-30-126-57-102-49-79S-16-63-24-34S-4-10-10 17M-72-87C-64-72-79-51-60-37S-37-49-32-57M-43-101Q-21-78-19-99T-13-117M-79-66Q-92-29-73-11T-50 9Q-40 34-68 42T-74 72M-99-13Q-82 17-72 11T-55 5M-88 35Q-97 7-75 23M-48 102Q-57 72-29 68T-12 46M-69 76Q-50 56-69 52M-69 95Q-54 112-50 96M-17 122Q-52 127-41 105T-22 106T-15 79M-16-25C-36-30-63-9-48 2M-58-25Q-53-9-34-13',K,2.2)+
  line('M-9 13Q-31-39-42-10T-37 25Q-11 18-34 52Q-43 91-14 52L-9 13Z',K,1.5,G)+line('M-17 17Q-29-7-32 4T-24 25L-17 17Z',K,2,K);
 return half+group('scale(-1 1)',half)+line('M0-112V-25M0 88V127',H,1.3)+(zone?line('M35-69Q50-86 60-70T71-43Q66-22 42-28T24-46T35-69Z',V,2.5,P)+seq(6,i=>grille(34+i%2*2,-61+i*5,6,5,1.45,V)):'')
}
figures.R021=()=>seq(3,i=>at(160+i*135,180,line('M-126 0C-126-238 126-235 126 0S-126 220-126 0Z',K,1.6,G)+slice(i!==0),.846,i*3-7))+
  crop(445,107,56,60,11,V)+line('M63 337H529M63 331v12M529 331v12',K,1.3)+seq(3,i=>dot(160+i*135,337,4.6,i===2?V:K));
figures.R022=()=>at(160,178,slice(true),1.06)+seam(202,104,385,70,V)+seam(225,150,381,277,V)+
  ring(445,173,114,K,2,W)+seq(3,i=>line('M'+(365+23*i)+' 246l111 -161',i===1?V:H,i===1?3:1,'none',i===1?'':'4 5'))+
  seq(23,i=>ring(409+31*cos(i*2.4)*sqrt(i/22),134+40*sin(i*2.4)*sqrt(i/22),3.8,K,1.5))+
  seq(22,i=>at(486+31*cos(i*2.4)*sqrt(i/21),206+38*sin(i*2.4)*sqrt(i/21),rect(-3,-3,6,6,V,V,1),1,45))+
  ring(431,182,9,V,1.8,W)+dot(431,182,4,K)+ring(470,176,9,K,1.8,W)+dot(470,176,4,V);

function face(mesh=true){
 const side=line('M0 -133Q-49 -135-78 -96T-91 9L-76 61Q-67 92-16 126L0 129',K,2.3)+
  line('M-91 -11Q-109 -29-107 2T-87 44L-79 42M-94 15Q-103-7-94 4M-70-15Q-51-31-26-17L-13-12M-65 0Q-45-18-21 0Q-44 12-65 0M-48 15Q-29 21-19 5M-12 4Q-7 24-19 33T-7 41L0 45M-38 72Q-20 61-9 64L0 67M-38 72Q-22 72-1 73M-36 72Q-14 86 0 83',K,2.1)+
  dot(-45,-2,5)+line('M-84-49Q-74-112-21-103M-88 3Q-70 35-72 46L-39 67M-53 76Q-30 101-10 102',H,1.1)+
  (mesh?line('M0-83L-50-85-76-54-68-15-87 16-61 39-35 72-49 87-12 111 0 88M-50-85L-13-16-68-15-61 39-17 34-13-16 0-83M-61 39L-49 87M-17 34L-35 72 0 88M-76-54L-13-16',V,1.05)+
   [[-50,-85],[-76,-54],[-13,-16],[-68,-15],[-61,39],[-17,34],[-35,72],[-49,87],[-12,111]].map(([x,y])=>dot(x,y,3.8,V)).join(''):'');
 return side+group('scale(-1 1)',side)
}
figures.R041=()=>at(183,183,face())+crop(51,35,261,294,21)+
 seq(11,i=>line('M'+[252,73+21*i,333,73+21*i,435,133+10*i].join(' '),i%3?H:V,1.1))+
 at(453,71,seq(28,i=>rect(0,i*8,10+Math.round(84*abs(sin(12.4*i)*cos(i*5.2))),4,i%5===2?V:K,'none'))+line('M-6-4V228',K,1.5));

figures.R031=()=>line('M52 322Q89 309 105 291L109 239Q68 208 61 156C39 59 112 19 186 38Q263 48 258 132L280 177Q289 193 258 192L258 207Q264 217 253 221Q262 230 252 235L251 251Q249 273 227 275L190 270Q181 298 216 322',K,2.6,W)+
 line('M115 214Q71 171 101 149T137 174L144 125Q129 105 155 87Q181 91 218 66M81 184Q75 98 125 83M105 158Q89 166 111 194T118 175M247 139Q234 122 201 133M246 147L208 151Q248 169 246 147M253 214L225 217L246 224M222 198Q235 183 253 196M187 269Q147 264 141 248',K,2)+
 seq(11,i=>line('M'+(67+i*3)+' '+(148-i*2)+'q-6 -'+(85-i*4)+' '+(78+i*2)+' -'+(101-i*3),H,1))+
 seq(4,i=>line('M200 '+(96+i*7)+'q17 6 41 -2M191 '+(148+i*5)+'l24 -3',H,1.2))+
 dot(239,151,4)+crop(180,112,97,65,12,V)+crop(202,195,80,46,12,V)+
 seam(278,145,420,145,V)+seam(284,217,420,217,V)+
 at(441,181,seq(9,i=>line('M-99 '+(-63+i*8)+'Q-29 -47 0 0T116 26M-99 '+(63-i*8)+'Q-29 47 0 0T116 -26',i===4?V:K,1.2))+
 ring(0,0,15,V,2,W)+dot(0,0,7,V))+waveform(335,72,204,42,54,V);

function binary(x,y,w,h,rows,c){
 return seq(rows,j=>seq(6,i=>rect(x+i*w/6,y+h*j/rows,w/6-4,h/rows-4,cos(i+j*2.66)>.23?c:G,'none')))
}
figures.R033=()=>at(124,102,face(false),.58)+crop(43,17,159,174,14)+
 waveform(46,243,167,58,49,V)+seq(3,i=>grille(56,296+i*11,19,8,2.6,i===1?V:K))+
 seq(3,i=>seq(7,j=>line('M224 '+(61+90*i+j*6)+'C293 '+(61+90*i+j*6)+' 290 '+(114+46*i+j*6)+' 353 '+(114+46*i+j*6),i===1?V:K,1.4)))+
 binary(354,79,87,207,15,K)+
 seq(12,i=>line('M443 '+(88+16*i)+'C486 '+(88+16*i)+' 477 180 531 180',i>3&&i<9?V:H,i>3&&i<9?2.2:.9))+
 ring(536,180,24,K,1.8,W)+dot(536,180,11,V);

figures.R032=()=>line('M36 59H232V221H133L74 269L84 221H36Z',K,2.5,W)+
 [[62,31,47],[31,78,33],[49,28,32,21],[67,72],[35,61,37]].map((p,j)=>{let x=56;return p.map(w=>{x+=w+7;return rect(x-w-7,87+24*j,w,8,j===2?V:K,'none')}).join('')}).join('')+
 seq(4,i=>seq(6,j=>line('M'+(i===0?234:206+i*70)+' '+(i===0?81+j*24:81+j*39)+'L'+(276+i*70)+' '+(81+j*39),H,1)))+
 seq(3,i=>seq(6,j=>seq(6,k=>line('M'+(276+i*70)+' '+(81+j*39)+'L'+(346+i*70)+' '+(81+k*39),j===2&&k===2?V:G,j===2&&k===2?3:1))))+
 seq(4,i=>seq(6,j=>dot(276+i*70,81+j*39,7,j===2?V:W,j===2?V:K,1.6)))+
 seq(6,j=>line('M487 '+(81+j*39)+'L548 179',j===2?V:K,j===2?2.6:1.2))+
 ring(548,179,22,V,2,W)+dot(548,179,10,V);

// The palm and joint map are a geometry study, not a particular sign.
figures.R047=()=>at(36,0,
 line('M132 337L137 292Q107 278 91 236L43 179Q28 151 55 150Q72 150 106 188L112 191L75 72Q67 46 83 41Q101 34 111 64L142 153L126 40Q124 13 145 15Q162 14 164 35L178 146L188 45Q189 22 207 24Q225 26 223 48L214 157L245 87Q255 64 272 73Q289 80 279 106L247 196Q246 258 212 287L213 337',K,2.6,W)+
 line('M112 191Q154 201 164 245M111 213Q108 231 129 243M132 173Q157 189 204 173M124 209Q162 175 222 200M177 245Q218 227 230 202M149 290Q171 295 202 283M147 303Q174 308 199 300',H,1.5)+
 seq(5,i=>{const p=[[[113,230],[87,204],[68,180],[51,162]],[[129,165],[114,117],[102,82],[91,56]],[[161,163],[155,108],[149,63],[145,31]],[[197,164],[201,118],[204,76],[207,40]],[[230,179],[243,147],[255,116],[266,86]]][i];return line('M171 278L'+p.map(a=>a.join(' ')).join(' '),V,1.9)+p.map(([x,y],j)=>dot(x,y,j===3?5:4,V)).join('')})+
 dot(171,278,6,V)+line('M129 165 161 163 197 164 230 179',V,1.8)+seam(268,86,377,86)+seam(231,179,377,179)+seam(171,278,377,278)+
 rect(376,57,129,246,G,K,2.6,15)+rect(385,67,111,226,W,K,1.3,10)+grille(431,76,6,4,1.3)+
 crop(397,96,86,99,9)+at(442,142,seq(5,i=>at(0,0,line('M0 34V-16L7-37',V,2)+dot(0,-16,3,V)+dot(7,-37,3,V),.9,42*i-85)))+
 waveform(395,239,97,38,32,K)+ring(440,276,7,K,1.4));

figures.R046=()=>at(73,35,rect(-7,0,171,292,K,K,1.9,22)+rect(0,0,171,292,W,K,2.5,22)+
 rect(10,34,151,222,W,K,1.1,2)+grille(70,16,9,5,1.6)+ring(85,274,10,K,1.6)+
 line('M22 51H149V102H54L31 117V102H22Z',K,1.7,W)+line('M149 126H23V177H113L137 192V177H149Z',V,1.8,P)+
 seq(2,i=>line('M35 '+(65+i*13)+'h'+(74+i*24)+'M47 '+(143+i*13)+'h'+(85-i*22),K,3.5))+
 waveform(20,222,133,26,36,V))+pointer(272,127,201)+pointer(473,238,201,180,K)+
 waveform(270,184,189,65,46,K)+
 seq(4,i=>line('M'+(497+i*14)+' '+(145-i*12)+'q'+(27+i*12)+' '+(36+i*12)+' 0 '+(72+i*24),V,2.3))+
 at(341,62,seq(5,i=>dot(15*i,0,3.6,i===2?V:K)))+grille(341,301,5,15,3.6);

figures.R035=()=>{
 // Use the same centreline and width profile for the rim and the branches.
 const point=(t,v)=>{
  const width=81*sin(PI*t)**1.42*v;
  return [243-187*t+22*sin(t*PI)+width*.82,257-234*t-15*sin(t*PI)-width*.57]
 };
 const vein=(a,b,c,d,w=1.8,ink=K)=>trace(20,t=>point(a+(c-a)*t,b+(d-b)*t),ink,w);
 const leaf=trace(124,t=>point(t<=.5?t*2:2-t*2,t<=.5?1:-1),K,2.8)+
  line('M290 335Q248 269 243 257',K,3.4)+vein(0,0,1,0,3.1)+
  seq(10,i=>seq(2,j=>{
   const t=.055+i*.082+j*.017,sign=j===0?1:-1;
   return vein(t,0,t+.116,sign*.97)+seq(3,l=>{
    const u=.2+l*.228;
    return vein(t+.116*u,sign*u,t+.116*u+.065,sign*(u+.066),1,H)
   })
  }))+line('M196 98Q202 81 222 90T226 113Q237 135 225 138T199 126Q184 122 196 98Z',V,1.8,P)+
 seq(5,i=>grille(201+i%2*3,98+i*6,4,6,1.55,V));
 return leaf+ring(212,111,34,V,2.2)+seam(224,80,411,68,V)+seam(214,145,412,285,V)+
 ring(440,176,114,K,2,W)+ring(440,176,108,H,1.1)+
 at(440,176,seq(7,j=>seq(6,i=>{
 const x=(i-2.5)*30+(j%2?8:-7),y=(j-3)*26;
 if(x*x+y*y>85**2)return '';
 const hot=(x-4)**2+(y+5)**2<46**2;
 return at(x,y,line('M0 -17L15 -8V8L0 17L-15 8V-8Z',hot?V:K,1,hot?P:W)+dot(1,1,hot?4:2.6,hot?V:H))
 }))+cut(0,-110,7)+cut(0,110,7))
};

function beacon(x,y){
 return at(x,y,line('M-4 6V-35H4V6M-13 6H13L19 11H-19Z',K,1.6,W)+rect(-10,-34,20,14,K,K,1.6,2)+
 line('M0 -34V-47',K,1.8)+dot(0,-47,4,V)+seq(2,i=>line('M-'+(10+i*6)+' -'+(56+i*5)+'q-10 10 0 '+(18+i*10)+'M'+(10+i*6)+' -'+(56+i*5)+'q10 10 0 '+(18+i*10),V,1.7)))
}
figures.R034=()=>{
 const profile='M27 126L78 98 128 111 171 144 208 143 260 205 314 216 343 242 400 259 442 292 574 294';
 return line(profile+'V331H27Z',K,1.9,G)+
 seq(8,i=>line('M27 '+(188+16*i)+'C160 '+(99+20*i)+' 234 '+(318+i)+' 353 '+(298+4*i)+'S490 '+(310+2*i)+' 574 '+(299+4*i),H,1.5))+
 line('M54 137C201 161 156 322 422 287L398 261L342 243L312 219L259 206L207 145L171 147L120 119Z',V,1.8,P)+
 seq(10,i=>line('M'+(113+i*7)+' '+(145+i)+'q'+(64-i*1.5)+' 13 '+(98-i*2.4)+' '+(86-i*4.6),V,1.15))+
 line(profile,K,2.6)+beacon(86,93)+beacon(197,139)+beacon(303,210)+beacon(409,262)+
 line('M86 46L197 92 303 163 409 215 528 132M303 163L528 132M197 92L528 132',V,1.3,'none','6 5')+
 at(530,132,ring(0,0,35,K,2,W)+line('M-20 0H-13L-5 -16L3 17L9 0H20',V,2.7))+
 line('M465 294V238L506 208L546 238V294M452 248L506 208L559 248',K,2.3,W)+rect(478,249,16,16,K)+rect(512,253,17,41,W,K,1.9)
};

function vehicle(ink=K){
 return rect(-77,-32,154,64,G,ink,2.4,19)+rect(-68,-30,131,60,W,ink,1.1,12)+
 line('M28 -28Q41 0 28 28L11 22V-22ZM-50 -27Q-57 0-50 27L-32 22V-22Z',ink,1.7,ink)+
 rect(-30,-21,38,42,W,ink,1.4,7)+rect(-28,-30,40,4,ink,ink)+rect(-28,26,40,4,ink,ink)+
 line('M42 -28L57-23 62 -17V17L57 23 42 28M-61-23V23',ink,1.4)+
 seq(2,j=>rect(20,j?30:-37,8,7,ink,ink,1,2)+rect(64,j?12:-21,9,9,P,ink,1.2,3))
}
figures.R042=()=>line('M20 62H580M20 70H580M20 292H580M20 300H580',K,1.7)+line('M20 181H580',H,2,'none','29 16')+
 at(140,236,vehicle())+at(459,124,vehicle(V))+
 at(143,196,seq(5,j=>line('M0 0L'+(180+j*25)+' -122M0 0L'+(225+j*27)+' -62',V,1.15))+
  seq(4,j=>line('M'+(88+50*j)+' -'+(65+16*j)+'q'+(16+2*j)+' 29 '+(17+3*j)+' '+(65+16*j),V,1.7))+dot(0,0,5,V))+
 line('M235 237C344 237 414 211 487 213L548 213',K,2.1,'none','6 6')+pointer(528,213,23,0,K)+crop(365,78,185,99,12,V);

figures.R043=()=>at(132,178,vehicle(),1.21)+at(225,178,
 seq(9,i=>line('M0 0L'+[val(265*cos((i-4)*.142)),val(265*sin((i-4)*.142))].join(' '),H,1.2))+
 seq(7,i=>{const r=37*(i+1);return line('M'+[r*.84,-r*.54].map(val).join(' ')+'A'+r+' '+r+' 0 0 1 '+[r*.84,r*.54].map(val).join(' '),i>4?V:K,1.55)})+dot(0,0,7,V))+
 group('translate(481 178) rotate(13)',rect(-19,-113,38,226,W,K,2.3)+seq(11,i=>line('M-19 '+(-96+i*19)+'l38-16v9l-38 16Z',K,1,K)))+
 line('M38 50H216M38 305H216',H,1.2)+seq(29,i=>{const h=[4,8,0,33,2,4,3,25,1][i%9];return line('M'+(38+i*6)+' 305v-'+h,i%9===3?V:K,2.4)})+
 seq(22,i=>dot(38+8*i,50,2.4,i%3?K:V));

figures.R045=()=>at(71,87,
 line('M47 20Q76-65 221-62T399 26L359 73L329 56Q281-21 214-13T85 70Z',K,2.5,G)+
 line('M64 2Q174-74 322-31M93 14Q178-41 296-21',H,1.7)+
 rect(76,-30,64,83,G,K,2,14)+
 line('M12 39L87-4Q103-14 124-8L392 31Q421 38 421 67V143Q411 159 390 163L315 207 20 179Z',K,2.9,G)+
 line('M18 34L287 66Q319 71 319 96L319 189Q317 222 288 218L204 204Q182 201 177 185Q160 144 140 183Q131 197 108 192L19 177Q-8 172-7 145L-7 60Q-6 33 18 34Z',K,2.4,W)+
 line('M22 50L286 83Q302 85 302 103V181Q301 205 280 202L206 189Q193 185 187 171Q156 124 127 172Q121 180 108 177L22 163Q8 161 8 143V69Q8 51 22 50Z',K,1.8,G)+
 seq(11,i=>line('M'+(29+i*19)+' '+(145+i*2.4)+'l38 -72',H,1))+
 seq(4,i=>ring(41+78*i,100+i*10,11,K,2,W)+dot(41+78*i,100+i*10,5.5,K))+
 line('M316 93L393 52L416 53M325 174L406 137',K,1.7)+
 group('translate(329 108) skewY(-27)',rect(0,0,114,35,K,K,1.9,10)+rect(15,4,76,26,W,K,1,7)+
  grille(31,17,8,6,1.5)+dot(101,17,7,V))+
 line('M205 40l18-9 92 14-18 9Z',K,1,K)+
 seq(3,i=>line('M'+(11+i*37)+' 199l23 3M'+(172+i*37)+' 222l23 3',V,4.2))+
 ring(278,178,10,V,1.5,W)+dot(278,178,4,V)+
 line('M288 179L388 219H485V131',V,1.2)+at(477,121,cut(0,0,9,V)));

function wheel(x,y,r,k){
 return at(x,y,ring(0,0,38,k,2.6,k)+seq(28,i=>at(0,0,line('M-3-30l5-6',W,1.4),1,360*i/28))+
  ring(0,0,27,W,1.5,W)+ring(0,0,22,k,1.7,W)+seq(6,i=>at(0,0,dot(0,17,2.4,k),1,i*60))+
  ring(0,0,12,k,2,G)+dot(0,0,5,k),r/38)
}
function leg(x,y,sign,a,b,dx,dy,k){
 const knee=[x+a*sign,y+b],end=[x+dx*sign,y+dy];
 const path='M'+x+' '+y+'L'+knee.join(' ')+' '+end.join(' ');
 return line(path,k,24)+line(path,G,19)+line(path,k,1.2)+
 wheel(...end,33,k)+ring(...knee,17,k,2,W)+ring(...knee,11,k,1.1,G)+dot(...knee,5,k)+
 ring(x,y,19,k,2,W)+ring(x,y,13,k,1.5,G)+dot(x,y,6,k)
}
figures.R036=()=>line('M23 308L101 303 179 312 268 294 331 297 398 259 466 238 534 241 576 222',K,2.3)+
 seq(29,i=>{const y=i<15?319:310-(i-15)*5.5;return line('M'+(29+18*i)+' '+y+'l-11 14',H,1.15)})+
 leg(228,116,-1,78,50,24,159,H)+leg(401,112,1,80,48,36,102,H)+
 line('M142 111L212 65H409Q437 68 444 88L450 135 394 177H166L131 151Z',K,2.6,G)+
 line('M140 110L363 111L427 73M376 161L446 113M383 156L381 114',K,1.5)+
 line('M137 107H365L389 131 389 170H155L132 152Z',K,2.3,W)+
 rect(203,113,127,43,G,K,1.9,8)+seq(12,i=>line('M'+(218+i*9)+' 123l-5 21',K,2.9))+
 line('M259 87L273 55H359L378 82 359 93Z',K,2,W)+
 rect(287,28,57,37,W,K,2.3,7)+rect(287,34,57,17,K,K,1,5)+grille(302,42,4,8,2,V)+
 cut(181,85,5)+line('M178 86L191 22M184 86L194 51',K,2.2)+dot(191,22,3,V)+
 leg(171,137,-1,91,36,43,136,K)+leg(359,137,1,97,21,21,98,K)+
 line('M423 107L565 74 561 164Z',V,1.2,P)+fan(423,107,423,107,561,79,561,161,7,V,1.05)+
 ring(423,107,13,K,2.5,K)+dot(423,107,6,V)+
 line('M151 133A40 40 0 0 0 141 107M373 97A47 47 0 0 1 405 131',V,2.3);

export function plate(id){
 const draw=Object.hasOwn(figures,id)?figures[id]:null;
 return '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(draw?draw():'')+'</svg>'
}
