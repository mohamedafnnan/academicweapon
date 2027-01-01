// Each marginal note follows an actual detail of the teaching drawing.
// The two coordinates identify the pen's target in the plate's 600 × 360 space.
import {collection} from './catalog.js';

const notes={
 R036:['a hinged leg',80,173,  'What changes when a robot can walk and roll?'],
 R047:['fingertip',181,31],
 R033:['voice',112,243],
 R046:['the reply',210,184],
 R031:['eye region',230,127],
 R034:['slope sensor',303,178],
 R035:['leaf veins',145,125,  'Can a photograph help identify a diseased leaf?'],
 R041:['facial landmarks',233,98],
 R042:['adjacent lane',451,126],
 R032:['word sequence',121,118],
 R043:['obstacle',483,154],
 R038:['image samples',226,117],
 R045:['headset',299,46],
 R021:['successive slices',300,54],
 R022:['tumour margin',199,100],
 R040:['probe',221,78],
 R044:['magnetic field',268,181,  'What cools when the magnetic field switches off?'],
 R037:['wavelet',299,103],
 R039:['one heartbeat',277,54]
};
const descriptions={
 R036:'A hinged leg joins a wheel to the body of a walking robot.',
 R047:'A hand with dots at each joint, from the wrist to the fingertips, beside a phone.',
 R033:'Features from a face, a voice waveform and a third signal converge on one output.',
 R046:'A phone shows an incoming message and a reply. Arrows point in both directions.',
 R031:'Boxes around the eyes and mouth show regions used to analyse facial expressions.',
 R034:'Four sensors along a hillside relay signals to a receiver above a house at the foot of the slope.',
 R035:'A magnified patch beside the leaf veins shows a group of discoloured cells.',
 R041:'A mesh connects facial landmarks. Lines link points on the face to a column of numbers.',
 R042:'A car scans the adjacent lane. A second car is visible ahead in that lane.',
 R032:'Words in a speech bubble connect to successive layers of a neural network.',
 R043:'An obstacle lies in the path of a vehicle.',
 R038:'Samples from image grids separate into three clusters.',
 R045:'A virtual reality headset with a head strap and four sensors across the visor.',
 R021:'A sequence of cross sections shows the brain in successive slices.',
 R022:'A highlighted contour traces a tumour margin on a brain scan.',
 R040:'A probe sends a fan of ultrasound beams into tissue. A graph enlarges one edge.',
 R044:'Magnetic field lines curve between the poles of a horseshoe magnet beside a grid of aligned arrows.',
 R037:'The peaks and troughs of a wavelet rise from a three-dimensional grid.',
 R039:'Three heartbeats on an ECG trace. Guides align their peaks with the marks below.'
};
const studies={
 R036:['mentoring/#harvesting',1,'Test a harvesting robot'],
 R034:['mentoring/#landslide',1,'Design a landslide warning'],
 R035:['reading/#leaf',0,'Read about leaf identification'],
 R046:['mentoring/#communication',1,'Design a communication aid'],
 R039:['reading/#heart',0,'Read about heartbeats'],
 R033:['reading/#voice',0,'Read about images and voice'],
 R032:['music/',4,'Try seven pitches']
};
const svgNS='http://www.w3.org/2000/svg';
function node(tag,attributes){
 const el=document.createElementNS(svgNS,tag);
 for(const [key,value] of Object.entries(attributes))el.setAttribute(key,value);
 return el;
}

function annotate(svg,id){
 const [label,x,y]=notes[id];
 const left=x<300;
 const anchor=left?Math.min(x+140,320):Math.max(x-140,280);
 const knee=left?anchor-8:anchor+8;
 const edge=left?x-18:x+18;
 const pen=node('g',{class:'marginPen',fill:'none',stroke:'#a33d20','stroke-width':1.9});
 // A curved stem bends towards the point instead of crossing the caption.
 const curve=id==='R033'?'C4 -61 14 0 14 117 Q14 231 104 243':
             id==='R046'?'C260 -30 252 8 254 91 Q264 185 218 184':
             'Q'+edge+' -39 '+x+' '+(y-8);
 const leader=node('path',{d:'M'+knee+' -30 '+curve});
 pen.append(leader,node('circle',{cx:x,cy:y,r:7,fill:'#fcf6ea'}),node('circle',{cx:x,cy:y,r:2.6,fill:'#a33d20',stroke:'none'}));
 const text=node('text',{x:anchor,y:-22,'text-anchor':left?'start':'end',stroke:'none',fill:'#a33d20',transform:'rotate(-4 '+anchor+' -22)'});
 text.textContent=label;
 pen.append(text);
 svg.setAttribute('viewBox','0 -92 600 452');
 svg.setAttribute('height','452');
 if(!svg.closest('.printEntry')){
   svg.parentElement.removeAttribute('aria-hidden');
   svg.removeAttribute('aria-hidden');
   svg.setAttribute('role','img');
   svg.setAttribute('aria-label',descriptions[id]);
 }
 svg.append(pen);
}

// Line weight and drawing order matter. Do not replace dashed projection
// lines or animate every point in a large sampling grid independently.
function draw(svg,delay=0){
 if(!svg.animate)return;
 const marks=Array.from(svg.querySelectorAll('path:not([stroke-dasharray]),circle[fill="none"]'))
   .filter(p=>!p.closest('.marginPen')&&p.getAttribute('stroke')!=='none'&&
     (p.localName==='path'?p.getAttribute('d').length>16:Number(p.getAttribute('r'))>7));
 const stride=Math.max(1,Math.ceil(marks.length/40));
 svg.animate([{opacity:.46},{opacity:1}],{duration:570,delay,fill:'backwards'});
 for(let i=0;i<marks.length;i+=stride){
   const mark=marks[i];
   // Unit arc length keeps long contours slow and the hatch marks brisk.
   mark.setAttribute('pathLength','1');
   const broad=(mark.getAttribute('d')?.length||0)>95;
   mark.animate([
     {strokeDasharray:'1 1',strokeDashoffset:1,strokeOpacity:.2},
     {strokeDasharray:'1 1',strokeDashoffset:0,strokeOpacity:1}
   ],{duration:broad?870:530,delay:delay+475*i/marks.length,easing:'cubic-bezier(.22,.65,.45,1)',fill:'backwards'});
 }
 const pen=svg.querySelector('.marginPen');
 if(pen){
   for(const mark of pen.children){
     const isLine=mark.localName==='path';
     if(isLine)mark.setAttribute('pathLength','1');
     mark.animate(isLine?
       [{strokeDasharray:'1 1',strokeDashoffset:-1},{strokeDasharray:'1 1',strokeDashoffset:0}]:
       [{opacity:0},{opacity:1}],{duration:420,delay:delay+(mark.localName==='text'?990:560),fill:'backwards'});
   }
 }
}

function gallery(records){
 const shelf=document.querySelector('.printShelf');
 if(!shelf)return;
 const plates=Array.from(shelf.querySelectorAll('.printEntry'));
 const out=records.length;
 const observer=new IntersectionObserver(entries=>{
   let stagger=0;
   for(const e of entries)if(e.isIntersecting){
     observer.unobserve(e.target);
     draw(e.target,stagger++*85);
   }
 },{threshold:.12});
 for(const link of plates){
   const index=Number(link.dataset.reader),record=records[index];
   const svg=link.querySelector('.cut svg');
   const caption=link.lastElementChild;
   const entry=notes[record.id];
   if(!svg||!entry)continue;
   const ref=caption.querySelector('span');
   ref.textContent='Fig. '+String(out-index).padStart(2,'0')+'   ·   '+record.year;
   caption.prepend(ref);
   if(entry[3]){
     link.classList.add('largePrint');
     const question=document.createElement('p');
     question.textContent=entry[3];
     caption.append(question);
     annotate(svg,record.id);
   }
   observer.observe(svg);
 }
 shelf.classList.add('inkIndex');
}

// Contextual links lead to an existing, related activity on her desk.
function route(record,figure){
 const match=studies[record.id];
 figure.querySelector('.studyRoute')?.remove();
 if(!match)return;
 const [slug,i,label]=match;
 const link=document.createElement('a');
 link.href=new URL('../interests/'+slug,import.meta.url);
 link.className='studyRoute';
 const object=document.createElement('i');
 object.setAttribute('aria-hidden','true');
 object.style.backgroundPosition=(i%3)*50+'% '+Math.floor(i/3)*100+'%';
 const arrow=node('svg',{width:18,height:18,viewBox:'0 0 24 24','aria-hidden':'true',fill:'none',stroke:'currentColor','stroke-width':1.6,'stroke-linecap':'round','stroke-linejoin':'round'});
 arrow.append(node('path',{d:'M4 12h16m-7-7 7 7-7 7'}));
 link.append(object,label,arrow);
 figure.append(link);
}

function reader(records){
 const plate=document.getElementById('readerPlate');
 if(!plate)return;
 function render(){
   const svg=plate.querySelector('svg');
   if(!svg||svg.querySelector('.marginPen'))return;
   const current=document.getElementById('readerFull').pathname.split('/').filter(Boolean).pop();
   const record=records.find(p=>p.slug===current);
   if(!record||!notes[record.id])return;
   annotate(svg,record.id);
   route(record,plate.parentNode);
   draw(svg);
 }
 new MutationObserver(render).observe(plate,{childList:true});
 render();
}

const records=await collection;
gallery(records);
reader(records);
const article=document.querySelector('[data-paper]');
const figure=article?.querySelector('.citationFigure svg');
if(figure&&notes[article.dataset.paper]){
 annotate(figure,article.dataset.paper);
 draw(figure);
}
