import {workspace} from './workspace.js';
import {posts} from '/community/ideas.js';
import {button,element as el,img} from '/make/board.js';
import {goods,names,drawings,offers,start,choose,shortlist,plans,prompts,matches} from './scenes.js';

const $=selector=>document.querySelector(selector);
const log=$('#history'), field=$('textarea'), dialog=$('dialog'), detail=$('#detail');
const preview=new URLSearchParams(location.search).get('scene');
const jumps={ideas:2,lamps:3,model:4};
const jump=Object.hasOwn(jumps,preview)?jumps[preview]:0;
const key='speedwell.study.nora.1.'+jump;
const board=workspace();
const list=el('section',null,'scene');
$('#workspace').append(list);
document.body.dataset.view='c';
document.body.classList.add('story');
$('#bag span').textContent='百宝箱 · '+Object.keys(goods).length;
$('#a').onclick=()=>location.assign('?v=a');
$('#b').onclick=()=>location.assign('?v=b');
$('#c').setAttribute('aria-pressed','true');
$('#c').onclick=()=>location.assign('?v=c');
$('#who').src='/designers/icons/guang.svg#active';
$('#role').append(el('b','Nora'),el('span','灯具设计师'));
$('.bottom small').textContent='本地预设对话';
const back=button('返回灯具方案',()=>send('换款台灯'),'plans-back');
$('.board-bar').append(back);
let s=JSON.parse(sessionStorage.getItem(key)||'null');
if(!s){
 s=start();
 for(const q of ['能拆，想留着旋钮','睡前在床头看书','做台灯','看耳语灯的 3D'].slice(0,jump))choose(s,q);
}
const save=()=>sessionStorage.setItem(key,JSON.stringify(s));
const material=id=>img('/box/objects/'+id+'.webp',goods[id]||offers[id][0]);
function objects(ids){
 const row=el('div',null,'supply-row');
 for(const id of ids){
   const figure=el('figure');figure.append(material(id),el('figcaption',goods[id]));row.append(figure);
 }
 return row;
}
function open(title){
 detail.replaceChildren(el('h2',title));
 if(!dialog.open)dialog.showModal();
}
function bag(){
 open('我带来的物品');
 detail.append(objects(Object.keys(goods)));
 if(s.saved.length)detail.append(el('p','社区备选 · '+s.saved.map(k=>offers[k][0]).join('、')));
}
$('#bag').onclick=bag;
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
function offerRows(items){
 const group=el('div',null,'offers');
 for(const id of items){
   const [name,from,how]=offers[id];
   const post=posts.find(p=>p.id===from);
   const row=el('div',null,'offer');
   const label=el('div'),source=el('span');
   source.append(img(post.face,''),post.author+' · 共享 1 件');
   label.append(el('strong',name),source,el('small',how));
   const add=button('',()=>{
    if(s.saved.includes(id))s.saved=s.saved.filter(k=>k!==id);
    else s.saved.push(id);
    save();syncOffers();
   });
   add.dataset.offer=id;
   row.append(id==='paper'?img('shade.svg',name):material(id),label,add);
   group.append(row);
 }
 return group;
}
function syncOffers(){
 for(const b of document.querySelectorAll('[data-offer]')){
   const saved=s.saved.includes(b.dataset.offer);
   b.setAttribute('aria-pressed',String(saved));b.textContent=saved?'已选 ✓':'加入备选';
 }
}
function community(plan){
 open('社区共享示例');
 const items=plan==='lamps'?Object.keys(offers):matches(plan);
 detail.append(offerRows(items),el('p','仅记录本次设计的备选材料，不会联系或预订。'));
 syncOffers();
}
function sampleLine(text,user,ref){
 const row=el('div',null,user?'line user':'line'),body=el('div',null,'say');
 if(ref){
   const label=button(ref.label,()=>{
     if(s.step!=='murmur')send('看耳语灯的 3D');
     board.select(ref.id);
   },'message-ref');
   body.append(label);
 }
 body.append(el('p',text));row.append(body);return row;
}
function transcript(){
 log.replaceChildren();
 for(const [i,m] of s.messages.entries()){
  const row=sampleLine(m.text,m.user,m.ref);
  if(!i){
    const photos=button('',bag,'objects');
    photos.append(...Object.keys(goods).map(material));row.append(photos);
  }
  log.append(row);
 }
 requestAnimationFrame(()=>{log.scrollTop=log.scrollHeight});
}
function section(head,aside=''){
 const wrap=el('div',null,'scene-group'),title=el('div',null,'scene-title');
 title.append(el('strong',head),el('span',aside));wrap.append(title);return wrap;
}
function supplies(){
 const group=section('带来的物品','1 件旧物 · 4 件材料');
 const set=el('div',null,'kit');
 set.append(objects(['headphone']),objects(['base','box','stone','bluetooth']));
 group.append(set);
 const memo=el('div',null,'memo');
 memo.append(el('span',s.keep?'想留下的细节':'你提到的细节'),el('strong',s.keep==='shape'?'一眼就能认出的头梁和双耳罩':'右边那颗磨掉漆的音量旋钮'));
 group.append(memo);return group;
}
const notes={
 lamp:'水磨石压住头梁，旧旋钮调灯光。',
 plant:'耳罩做小外盆，铺上带来的小石子。',
 speaker:'用上木盒和蓝牙板，旋钮继续调音量。',
 murmur:'耳罩朝下，光落在书页上。旋钮留在水磨石底座上。',
 fold:'两只耳罩之间加折纸灯罩，保留整副耳机的轮廓。'
};
const uses={lamp:'水磨石底座',plant:'小石子',speaker:'木盒、蓝牙板',murmur:'水磨石底座',fold:'两侧耳罩、头梁'};
function cards(ids,selectable=true){
 const wrap=el('div',null,'concepts');
 for(const id of ids){
   const card=selectable?button('',()=>send(names[id]),'concept'):el('div',null,'concept');
   const title=el('div',null,'concept-name');
   title.append(el('strong',names[id]),el('span',selectable?'↗':''));
   card.append(img(drawings[id],names[id]),title,el('p',notes[id]),el('small','用上你的'+uses[id]));
   if(id==='murmur'&&selectable)title.lastChild.textContent='看 3D ↗';
   wrap.append(card);
 }
 return wrap;
}
function directions(){
 const group=section('三个方向','点一张草图继续聊');
 group.append(cards(shortlist(s)));return group;
}
function lamps(plan){
 const group=section(plan==='lamps'?'两款台灯':names[plan],plan==='lamps'?'效果参考':'效果参考 · 尚未打样');
 const multiple=plan==='lamps';
 group.append(cards(multiple?plans(s):[plan],multiple));
 const supply=section('社区共享示例','按缺少的部件匹配');
 supply.append(offerRows(multiple?Object.keys(offers):matches(plan)));
 const note=el('p',multiple?'两款都要灯片。耳语灯还需卡扣，风琴灯还需折纸灯罩。':'调光模块、电源与固定件仍需另配，尺寸和散热要核对。','notice');
 supply.append(note);return [group,supply];
}
function paint(){
 const stage=s.step,viewer=stage==='murmur';
 $('#workspace').classList.toggle('on-board',viewer);
 $('#viewport').hidden=!viewer;$('#filters').hidden=!viewer;$('#align').hidden=!viewer;back.hidden=!viewer;
 list.hidden=viewer;list.replaceChildren();
 const phase=['memory','place','intact'].includes(stage)?2:viewer?4:3;
 $('sw-stem').setAttribute('step',phase);
 $('#board-title').textContent=viewer?'耳语灯':phase===2?'这副耳机的故事':stage==='ideas'?'改造方向':stage==='lamps'?'台灯方案':names[stage];
 if(viewer){board.show('lamp');$('#board-title').textContent='耳语灯'}
 else{
   $('#context').click();
   const content=el('div',null,'scene-content');
   content.dataset.scene=stage;
   if(phase===2)content.append(supplies());
   else if(stage==='ideas')content.append(directions(),objects(Object.keys(goods)));
   else if(stage==='lamps'||stage==='fold')content.append(...lamps(stage));
   else{
     const group=section(names[stage],'设计草图');
     group.append(cards([stage],false));content.append(group,objects(stage==='plant'?['headphone','stone']:['headphone','box','bluetooth']));
   }
   list.append(content);list.scrollTop=0;syncOffers();
 }
 $('#ideas').replaceChildren(...prompts(s).map(q=>button(q,()=>{
   if(field.value.trim()){field.value=(field.value+'，'+q).slice(0,300);edit();field.focus()}
   else send(q);
 })));
 field.value=s.draft;edit();transcript();
}
function send(value){
 const text=value.trim();if(!text)return;
 if(/社区|共享|需要什么材料/.test(text)&&['lamps','fold','murmur'].includes(s.step)){
   community(s.step);return;
 }
 choose(s,text,s.step==='murmur'?board.reference():null);
 s.draft='';paint();
}
function edit(){
 field.style.height='auto';field.style.height=field.scrollHeight+'px';
 s.draft=field.value;$('#send').disabled=!s.draft.trim();save();
}
$('#again').onclick=()=>{
 open('重新聊这副耳机？');
 detail.append(el('p','回到最初的故事，清空这次的回复和材料备选。'),button('重新开始',()=>{s=start();paint();dialog.close()}));
};
field.oninput=edit;
field.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();send(field.value)}};
$('form').onsubmit=e=>{e.preventDefault();send(field.value)};
log.onscroll=()=>log.classList.toggle('scrolled',log.scrollTop>1);
paint();
