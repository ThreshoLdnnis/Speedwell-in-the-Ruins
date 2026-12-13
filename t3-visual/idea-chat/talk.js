import {workspace} from './workspace.js';
import {constraint, interest, products} from '/make/kit.js';
import {button,element,img} from '/make/board.js';
const $=selector=>document.querySelector(selector);
const log=$('#history'),field=$('textarea'),dialog=$('dialog'),detail=$('#detail');
const key='speedwell.study.chat1';
const basket={headphone:'旧耳机',base:'水磨石底座',moss:'苔藓',box:'木盒'};
const materials={lamp:'base',moss:'moss',speaker:'box'};
const designs={
  lamp:{top:'头梁做灯臂',side:'耳罩做灯头',agent:'guang',role:'灯具设计师',
    description:'用水磨石托住头梁，耳罩里另配一颗灯。\n原来的音量旋钮可以接上调光模块。'},
  moss:{top:'留下头梁',side:'耳罩里种苔藓',agent:'sen',role:'植物设计师',
    description:'取出耳罩里的电子件，放进两只小内盆。\n留着弧形头梁，两片苔藓就连在一起了。'},
  speaker:{top:'头梁做提手',side:'留下小喇叭',agent:'fang',role:'音响设计师',
    description:'用木盒做箱体，先检查原来的喇叭能不能响。\n用头梁做提手，两只耳罩做音箱面框。'}
};
const first='这副耳机坏了，能做点什么？';
const greeting='你带的水磨石正好能做底座。\n把头梁做成灯臂，怎么样？';
const reading='把灯头压低些，让光落在书上。\n耳机上有什么想保留的地方吗？';
const questions={
 start:['想放在床头看书','不想接电','看看其他做法'],
 read:['保留音量旋钮','想留住外形','换个做法'],
 lamp:['想放在床头看书','保留音量旋钮','换个做法'],
 knob:['光暖一点','想留住外形','换个做法'],
 moss:['想留住外形','看看小音箱','还是做灯吧'],
 speaker:['喇叭坏了','保留音量旋钮','还是做灯吧'],
 options:['试试耳语灯','想养苔藓','做个小音箱'],
 intact:['可以拆开','只用外壳','再想想']
};
function sample(short=false){
  const messages=[{text:first,user:true},{text:greeting,kind:'lamp',sketch:true}];
  if(!short)messages.push({text:'好呀，我想放在床头，睡前看看书。',user:true},{text:reading,kind:'lamp'});
  return {messages,kind:'lamp',step:short?'start':'read',draft:''};
}
let state=JSON.parse(sessionStorage.getItem(key)||'null')||sample();
function save(){sessionStorage.setItem(key,JSON.stringify(state))}
function prepare(title){
 detail.replaceChildren(element('h2',title));
 if(!dialog.open)dialog.showModal();
}
function showDrawing(kind){
 const design=designs[kind];
 prepare(products[kind].name);
 detail.append(img(kind+'.svg',products[kind].name),element('p',design.description));
 for(const other of Object.keys(designs)){
   if(other!==kind)detail.append(button(products[other].name,()=>showDrawing(other)));
 }
 detail.append(button(kind===state.kind?'继续聊':'聊聊这一稿',()=>{
   dialog.close();
   if(kind!==state.kind)send('想看看'+products[kind].name);
   field.focus();
 }));
}
function showMaterials(){
 prepare('带来的四件物品');
 for(const [id,name] of Object.entries(basket)){
   const item=button(name,()=>{dialog.close();send('这个'+name+'能怎么用？')},'item');
   item.prepend(objectImage(id));detail.append(item);
 }
 detail.append(element('p','点一件，问问设计师怎么用。'));
}
$('#bag').onclick=showMaterials;
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
function objectImage(id){return img('/box/objects/'+id+'.webp',basket[id])}
function composition(){
 const {kind}=state,design=designs[kind];
 $('#topNote').textContent=design.top;
 $('#sideNote').textContent=design.side;
 $('#bigSketch img').src=kind+'.svg';
 $('#caption').textContent=products[kind].name;
 $('#bigSketch').onclick=()=>showDrawing(kind);
 $('#pile').replaceChildren();
 for(const k of ['lamp','moss','speaker']){
  const id=materials[k];
  const pick=button('',()=>send('这个'+basket[id]+'能怎么用？'),kind===k?'current':'');
  pick.title='问问'+basket[id]+'怎么用';pick.append(objectImage(id));$('#pile').append(pick);
 }
}
const board=workspace();
function syncBoard(){
 if(document.body.dataset.view!=='c')return;
 const design=designs[state.kind];
 $('#who').src='/designers/icons/'+design.agent+'.svg#active';
 $('#role').textContent=design.role;
 board.show(state.kind);
}
function view(which){
 document.body.dataset.view=which;
 for(const id of ['a','b','c'])$('#'+id).setAttribute('aria-pressed',String(id===which));
 const url=new URL(location.href);url.searchParams.set('v',which);history.replaceState(null,'',url);
 syncBoard();bottom();
}
$('#a').onclick=()=>view('a');
$('#b').onclick=()=>view('b');
$('#c').onclick=()=>location.assign('?v=c');
$('#again').onclick=()=>$('#reset').click();
const borders=new ResizeObserver(entries=>{
 for(const {target,contentRect} of entries){
  const w=target.clientWidth,h=target.clientHeight;
  if(!contentRect.width)continue;
  const own=target.parentElement.classList.contains('user');
  const [edge,trace]=target.querySelectorAll('path');
  edge.setAttribute('d',own?
    `M20 1Q${w*.54} -1 ${w-18} 2Q${w} 2 ${w-1} 18L${w} ${h-19}q-1 8 9 14q-8 1-14-2q-4 7-16 7Q${w*.59} ${h-3} 19 ${h}Q1 ${h} 1 ${h-17}L0 18Q0 0 21 1Z`:
    `M21 1Q${w*.34} 3 ${w-23} 0Q${w+1} -1 ${w-1} 20L${w} ${h-21}Q${w} ${h} ${w-19} ${h-1}Q${w*.74} ${h-3} 23 ${h}Q0 ${h} 1 ${h-18}L1 36Q-6 38-14 34Q0 31 0 16Q0 1 22 1Z`);
  trace.setAttribute('d',own?`M2 20Q-1 1 17 2L${w*.41} 1`:`M${w-2} 34Q${w+3} -2 ${w-16} 1L${w*.69} 2M2 ${h-26}Q-1 ${h-1} 18 ${h-1}L${w*.22} ${h}`);
 }
});
function addMessage(m,index,animate=false){
 const row=element('div',null,'line'+(m.user?' user':'')+(animate?' reveal':''));
 const bubble=element('div',null,'say');
 bubble.innerHTML='<svg aria-hidden="true"><path/><path/></svg>';
 if(m.ref){
   const link=button(m.ref.label,()=>{
     state.kind=m.ref.kind;state.step=state.kind;save();controls();board.select(m.ref.id);
   },'message-ref');
   bubble.append(link);
 }
 bubble.append(element('p',m.text));
 if(m.sketch){
  const sketch=button('',()=>{
   if(document.body.dataset.view!=='c')return showDrawing(m.kind);
   state.kind=m.kind;state.step=m.kind;save();controls();board.select('sketch');
  },'mini');
  sketch.append(element('span',products[m.kind].name+' · 草图'));
  sketch.append(img(m.kind+'.svg',products[m.kind].name));bubble.append(sketch);
 }
 if(!m.user){
  const design=designs[m.kind], person=element('div',null,'person');
  person.append(img('/designers/icons/'+design.agent+'.svg#active',design.role),element('span',design.role));
  row.append(person);
 }
 row.append(bubble);
 if(index===0){
   const objects=button('',showMaterials,'objects');
   objects.append(...Object.keys(basket).map(objectImage));row.append(objects);
 }
 log.append(row);borders.observe(bubble);
}
log.onscroll=()=>log.classList.toggle('scrolled',log.scrollTop>1);
function bottom(){requestAnimationFrame(()=>{log.scrollTop=log.scrollHeight})}
function controls(){
 $('#draw').hidden=state.step==='intact';
 $('#ideas').replaceChildren(...questions[state.step].map(t=>button(t,()=>{
   if(field.value.trim()){field.value=(field.value+'，'+t).slice(0,field.maxLength);updateField();field.focus()}else send(t);
 })));
 composition();syncBoard();bottom();
}
function render(){
 borders.disconnect();log.replaceChildren();state.messages.forEach((m,i)=>addMessage(m,i));
 field.value=state.draft;updateField();controls();
}
function answer(t){
 const {kind,step}=state;
 const say=(type,next,text,sketch=false)=>({kind:type,step:next,text,sketch});
 const limit=constraint(t);
 if(limit==='intact')return say(kind,'intact','可以先整副留着。现在这三种做法都得拆开，\n要不要看看只用外壳的方案？');
 if(step==='intact'&&!limit)return say(kind,'intact','好，先不拆。如果愿意拆开，再来看草图。');
 if(limit==='outer'||/喇叭坏|不通电|不想做灯|不要接电|不要灯|不用电/.test(t))return say('moss','moss','那就不接电。取出电子件，把两只耳罩翻过来，\n各放一小盆苔藓，头梁也可以留下。',true);
 if(/换个做法|其他做法|别的做法|旧耳机能/.test(t))return say(kind,'options','耳罩能种苔藓，木盒能装小喇叭。\n也可以继续做灯。你更喜欢哪一个？');
 if(/外形|样子|头梁/.test(t))return say('moss','moss','我会留着整道头梁和两只耳罩。放进苔藓，\n远远看过去，还是你熟悉的那副耳机。',true);
 if(/旋钮|音量/.test(t)){
  if(kind==='speaker')return say('speaker','speaker','好，把旋钮装在木盒侧面，还是用它调音量。',true);
  return say('lamp','knob','留着它。把旧旋钮装在底座上，配一个调光模块，\n以后拧它就能调亮度了。',true);
 }
 if(/床头|看书|阅读/.test(t))return say('lamp','read',reading);
 if(/暖|光线|亮度/.test(t))return say('lamp','lamp','可以选暖光灯珠，再用原来的旋钮调亮度。\n读完书，伸手就能调暗。',true);
 const match=/木盒/.test(t)?'speaker':/水磨石/.test(t)?'lamp':interest(t,Object.keys(designs));
 if(match||limit==='full'||/拆开/.test(t)){
  const type=match||kind;
  return say(type,type,designs[type].description,true);
 }
 return say(kind,'options','这句我还没听懂。可以先聊聊这副耳机，\n你最想留住哪一部分？');
}
function send(text){
 const t=text.trim();if(!t)return;
 const reply=answer(t);state.kind=reply.kind;state.step=reply.step;
 const ref=document.body.dataset.view==='c'?board.reference():null;
 for(const m of [{text:t,user:true,ref},reply]){
  state.messages.push(m);addMessage(m,state.messages.length-1,true);
 }
 field.value='';updateField();controls();
}
function updateField(){
 field.style.height='auto';field.style.height=field.scrollHeight+'px';
 $('#send').disabled=!field.value.trim();state.draft=field.value;save();
}
field.oninput=updateField;
field.onkeydown=e=>{
 if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();send(field.value)}
};
$('form').onsubmit=e=>{e.preventDefault();send(field.value)};
$('#reset').onclick=()=>{
 prepare('重新聊？');
 detail.append(element('p','这会替换当前的对话和未发送的文字。'));
 for(const [label,short] of [['从头开始',true],['恢复示例对话',false]]){
  detail.append(button(label,()=>{state=sample(short);render();dialog.close()}));
 }
};
$('#draw').onclick=()=>showDrawing(state.kind);
const variant=new URLSearchParams(location.search).get('v');
view(['a','b','c'].includes(variant)?variant:'c');
render();
window.addEventListener('load',bottom);
window.addEventListener('resize',bottom);
