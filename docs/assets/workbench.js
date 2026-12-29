const projectBase=new URL('../',import.meta.url).pathname;
import {collection} from './catalog.js';
import {plate} from './plates.js';
import {recorder} from './recorder.js';
import {plotter} from './print.js';
const $=s=>document.querySelector(s);
plotter();
recorder();
const records=await collection;
let i=18;
const slots=[...document.querySelectorAll('[data-record-tab]')];
function select(n){
 i=(n+records.length)%records.length;
 const r=records[i],leaf=$('#leaf'),art=$('#drawing');
 for(const el of [leaf,$('#readSelected')]){
  el.href=projectBase+'publications/'+r.slug+'/';el.dataset.reader=i
 }
 art.innerHTML=plate(r.id);
 $('#figNumber').textContent='Fig. '+String(19-i).padStart(2,'0')+'    '+r.year;
 $('.movement[data-part="4"] p').textContent=r.intro;
 leaf.querySelector('strong').textContent=r.chapter;
 const dial=$('#paperDial');
 dial.value=records.length-i;
 dial.setAttribute('aria-valuetext',dial.value+' of '+records.length+', '+r.chapter);
 leaf.title=r.title;
 for(const a of slots)a.setAttribute('aria-pressed',String(+a.dataset.recordTab===i));
 if($('#papersStage').offsetWidth)art.animate([{opacity:0,transform:'translateX(14px)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'});
}
const dial=$('#paperDial');
dial.oninput=()=>select(records.length-Number(dial.value));
new ResizeObserver(()=>{
 const narrow=!!dial.offsetWidth;
 for(const button of slots)button.inert=narrow
}).observe($('#proofSet'));
$('#older').onclick=()=>select(i+1);
$('#newer').onclick=()=>select(i-1);
for(const a of slots)a.onclick=()=>select(+a.dataset.recordTab);
$('#proofSet').addEventListener('keydown',e=>{
 if(e.target===dial)return;
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();select(i+(e.key==='ArrowLeft'?1:-1));
 if(e.target.hasAttribute('data-record-tab'))slots[18-i].focus({preventScroll:true})
});
let last=-1;
document.addEventListener('leaf-turn',e=>{if(last!==e.detail){last=e.detail;select(last)}});
select(i)
