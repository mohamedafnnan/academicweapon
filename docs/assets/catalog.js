const projectBase=new URL('../',import.meta.url).pathname;
import {reader} from './reader.js';
import {plate} from './plates.js';
export const collection=fetch(projectBase+'assets/journey.json').then(r=>r.json()).then(data=>{
 reader(data);return data
});
const article=document.querySelector('[data-paper]');
if(article){
 const image=document.createElement('figure');
 image.className='citationFigure';
 image.innerHTML=plate(article.dataset.paper);
 article.querySelector('.twocol>div').prepend(image);
}
for(const el of document.querySelectorAll('[data-figure]'))el.innerHTML=plate(el.dataset.figure);
