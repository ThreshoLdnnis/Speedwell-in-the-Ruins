// The picker owns the preview. Only the confirmation button calls onChoose.
import {examples} from './examples.js';
import {designers} from '../make/kit.js';
import {button,element,img} from '../make/board.js';

const signature=id=>designers[id][0]+'，'+designers[id][1];
function designerName(id){
 const name=element('strong',designers[id][0]);
 name.lang='en';
 return name;
}
export const introductions={
 guang:'擅长把灯泡或小射灯藏进旧物里。耳罩能把光拢在书页上，漏盆上的小孔则让墙上落满光点。',
 sen:'喜欢拿厨房里闲置的瓶罐养花。用法压壶的滤网托住幼苗，隔着玻璃就能看到新长的根。',
 fang:'做音响时，喜欢保留旧物的手感。滑板改成收音机后，轮子成了旋钮，转一转就能换台。',
 weave:'改旧衣时，最舍不得拆掉口袋和纽扣。把格子衬衫的袖口扣在果酱瓶上，就多了个能换外套的笔筒。',
 fold:'擅长顺着纸上的图案安排折痕。用地铁图折纸鹤，会把两条彩色的线路留在翅膀上。',
 drift:'喜欢琢磨旧零件上现成的孔和凹槽。光盘中间的孔刚好能穿过钟轴，整张光盘就成了表盘。'
};

export function openPicker(onChoose,first){
 const dialog=document.querySelector('#staffView');
 const list=dialog.querySelector('#studioList');
 const confirm=dialog.querySelector('#confirmStaff');
 const hint=dialog.querySelector('#staffHint');
 const worksHint='点一位，看看 他们 擅长什么';
 let candidate=null;
 function show(card){
   const opening=card.dataset.about!=='true';
   candidate=card.dataset.id;
   for(const b of list.children){
     const about=b===card&&opening;
     b.dataset.about=String(about);
     b.setAttribute('aria-pressed',String(b===card));
     b.querySelector('.staff-works').setAttribute('aria-hidden',String(about));
     b.querySelector('.staff-intro').setAttribute('aria-hidden',String(!about));
   }
   const nick=designers[candidate][0];
   confirm.disabled=false;
   confirm.textContent='确认选择 '+nick+'';
   hint.textContent=opening?'再点一次，看代表作':worksHint;
   if(list.scrollHeight>list.clientHeight){
     card.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
   }
 }
 list.replaceChildren();
 confirm.textContent='确认选择';
 confirm.disabled=true;
 hint.textContent=worksHint;
 for(const [id,description] of Object.entries(introductions)){
   const card=button('',()=>show(card),'staff');
   card.dataset.id=id;
   card.dataset.about='false';
   card.setAttribute('aria-label',signature(id));
   card.setAttribute('aria-pressed','false');
   card.setAttribute('aria-describedby','introduction-'+id);
   const identity=element('span',null,'staff-identity'),label=element('span',null,'mark');
   label.append(designerName(id),element('span',designers[id][1]));
   identity.append(img('/designers/icons/'+id+'.svg#active'),label);
   const viewport=element('span',null,'staff-window');
   const strip=element('span',null,'staff-strip');
   const works=element('span',null,'staff-works');
   const intro=element('span',null,'staff-intro');
   intro.id='introduction-'+id;
   intro.setAttribute('aria-hidden','true');
   const sentence=element('span');
   sentence.append(designerName(id),' ',description);
   intro.append(sentence);
   examples[id].forEach(([file,y,alt,x],i)=>{
     const piece=element('i',null,'piece');
     piece.setAttribute('role','img');
     piece.setAttribute('aria-label',alt);
     piece.style.backgroundImage='url(/designers/examples/'+file+'.webp)';
     piece.style.backgroundPosition=(x??i*50)+'% '+y+'%';
     works.append(piece);
   });
   strip.append(works,intro);viewport.append(strip);card.append(identity,viewport);
   list.append(card);
 }
 confirm.onclick=()=>{
   if(!candidate)return;
   const chosen=candidate;
   candidate=null;
   dialog.close();
   onChoose(chosen);
 };
 dialog.showModal();
 list.scrollTop=0;
 if(first){
   const card=Array.from(list.children).find(b=>b.dataset.id===first);
   if(card){card.focus();show(card)}
 }
}
