import {recipes} from './archive.js';
import {unpack} from '../make/recipe-code.js';
import {nameFor} from '../make/kit.js';

export function tile(href,src,name,detail=''){
  const link=document.createElement('a');
  const image=new Image();
  image.src=src;image.alt='';
  const note=document.createElement('small');
  note.textContent=detail;
  link.href=href;
  link.append(image,name,note);
  return link;
}
export function renderRecipes(grid,sharedOnly=false){
  for(const {kind,code,share} of recipes()){
    if(sharedOnly && !share)continue;
    const design=unpack(kind,code);
    if(!design)continue;
    grid.append(tile('/work/?kind='+kind+(sharedOnly?'&from=community':'&from=mine')+'#recipe~'+code,design.sketch,
      nameFor(kind)+'（第 '+design.version+' 稿）',share?'查看已分享的秘方 ↗':'查看秘方 ↗'));
  }
  return grid.childElementCount;
}
