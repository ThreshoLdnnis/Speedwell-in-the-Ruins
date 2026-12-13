import qr from './vendor/qr.min.js';
import {shareURL} from '../make/recipe-code.js';
export {snapshot,shareURL,unpack} from '../make/recipe-code.js';
export function qrGrid(value){return qr.create(value,{errorCorrectionLevel:'M'}).modules}
export function openShare(design,pick){
 const dialog=document.querySelector('#shareView');
 const link=shareURL(design.kind,pick);
 if(!link)return false;
 const matrix=qrGrid(link);
 const canvas=dialog.querySelector('canvas');
 const step=9,margin=4;
 canvas.width=canvas.height=(matrix.size+2*margin)*step;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.fillStyle='#102650';
 for(let row=0;row<matrix.size;row++)for(let col=0;col<matrix.size;col++){
   if(matrix.get(row,col))ctx.fillRect((col+margin)*step,(row+margin)*step,step,step);
 }
 const label=design.name+(design.version?' v'+design.version:'');
 dialog.querySelector('h2').textContent=label;
 dialog.querySelector('a').href=link;
 dialog.querySelector('.detail').textContent=design.changes.join('，')||design.intro;
 const copy=dialog.querySelector('#copy');
 const field=dialog.querySelector('input');
 field.value=link;field.hidden=true;copy.textContent='复制链接';
 copy.onclick=async()=>{
   try{await navigator.clipboard.writeText(link);copy.textContent='已复制'}
   catch{field.hidden=false;field.focus();field.select();copy.textContent='选中后复制'}
 };
 dialog.querySelector('.dismiss').onclick=()=>dialog.close();
 dialog.showModal();return true;
}
