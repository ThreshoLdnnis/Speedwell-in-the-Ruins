import {navigation} from '../shared/places.js';
import {boxLink,exhibits,exhibit,galleryLink} from '../shared/journey.js';
import {products} from '../make/kit.js';
import catalog from '../box/items.json' with {type:'json'};

document.body.prepend(navigation('gallery'));
const selected=exhibit(new URLSearchParams(location.search).get('show'));
const $=selector=>document.querySelector(selector);
if(selected){
  $('#showroom').href=$('#return').href=galleryLink(selected);
  $('#return').textContent='回到「'+selected.name+'」↗';
}
const offered=new Set();
for(const row of [...exhibits].sort((a,b)=>Number(b===selected)-Number(a===selected))){
  if(offered.has(row.item))continue;
  offered.add(row.item);
  const article=$('#offer').content.firstElementChild.cloneNode(true);
  article.querySelector('img').src='/box/objects/'+row.item+'.webp';
  article.querySelector('h3 img').src='/gallery/faces/b'+row.face+'.svg';
  article.querySelector('h3').append(row.material);
  article.querySelector('p').textContent=row.offer;
  const link=article.querySelector('a');
  link.href=boxLink(row,'shared');
  link.setAttribute('aria-label','把'+row.material+'放进百宝箱');
  const btn=article.querySelector('button');
  const key='speedwell.offer.'+row.item;
  function display(){
    let shared=false;
    try{shared=sessionStorage.getItem(key)==='1'}catch{}
    btn.textContent=shared?'撤回分享':'+ 我也想分享'+row.material;
    btn.setAttribute('aria-pressed',String(shared));
  }
  btn.onclick=()=>{
    try{
      if(btn.getAttribute('aria-pressed')==='true')sessionStorage.removeItem(key);
      else sessionStorage.setItem(key,'1');
      display();
      showMyOffers();
    }catch{btn.textContent='没能保存这次分享，请重试。'}
  };
  display();
  $('#offers').append(article);
}

function showMyOffers(){
  const node=$('#myOffers');
  const names=[];
  try{
    for(const id of offered){
      if(sessionStorage.getItem('speedwell.offer.'+id)==='1')names.push(catalog.find(it=>it.id===id).name);
    }
  }catch{}
  node.hidden=!names.length;
  node.textContent='我分享的旧物　'+names.join('、');
}
function offerSupplies(){
  const section=$('#supplies');
  if(!selected)return;
  let ids;
  try{ids=new Set(JSON.parse(sessionStorage.getItem('speedwell.bag.v1')||'[]').map(it=>it.id))}catch{return}
  if(!ids.has(selected.item)&&!(selected.item==='headphone'&&ids.has('stereo')))return;
  const needed=products[selected.kind].parts;
  if(!needed.length)return;
  section.hidden=false;
  section.querySelector('h2').textContent='做「'+selected.name+'」用得上';
  const list=section.querySelector('div');
  list.replaceChildren();
  for(const id of needed){
    const item=catalog.find(row=>row.id===id);
    const link=document.createElement('a');
    const picked=ids.has(id);
    const image=new Image();
    image.src=item.src;image.alt='';
    const status=document.createElement('span');
    status.textContent=picked?'已选，回百宝箱 ↗':'放进百宝箱 ↗';
    link.href='/box/?ref='+selected.code+(picked?'':'&stock='+id);
    link.append(image,item.name,status);
    list.append(link);
  }
}
showMyOffers();offerSupplies();
window.addEventListener('pageshow',e=>{if(e.persisted){showMyOffers();offerSupplies()}});
