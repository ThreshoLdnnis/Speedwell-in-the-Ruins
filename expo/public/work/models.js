import {describe,kinds} from './catalog.js';
const grid=document.querySelector('.grid');
for(const kind of kinds){
  const piece=describe(kind);
  const link=document.createElement('a');
  link.href='./?kind='+kind+'&from=cabinet';
  const image=new Image();
  image.src='images/'+kind+'-thumb.webp';
  image.alt='';
  const detail=document.createElement('small');
  detail.textContent=piece.item+' → '+piece.to;
  link.append(image,piece.name,detail);
  grid.append(link);
}
