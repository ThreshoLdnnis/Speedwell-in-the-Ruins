import {recall,nextMemory} from './keepsake.js';
import {exhibit,matches} from '../shared/journey.js';
import {element,button,img,title,board,addDrawing,shelve,canPhoto,canModel} from './board.js';
import {snapshot} from './recipe-code.js';
import {catalog,initial,chosen,draftMaterials,fromBasket,remember,applyBasket,restore,saveChoice,setStyle,styleFromURL} from './state.js';
import {products,designers,greet,welcome,proposals,constraint,keepKnob,interest,nameFor,promptsFor} from './kit.js';
import {ask,personal,isOff,isOnline,preferOffline,connect,stop} from './advisor.js';
import {inspirations,showInspiration} from './inspiration.js';
import {revise,defaults,combineEdits} from './edits.js';
import {sketchURL} from './art.js';
import {showSheet,materialReply,asksSupplies} from './sheet.js';
import {inkFrame} from './ink.js';
import {splitter} from './split.js';
import {openPicker} from '../designers/picker.js';
import {hasStory,begin as beginStory,memoryOf,replies,questions,aloud,hear} from './story.js';

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const isNarrow=matchMedia('(max-width:740px),(max-aspect-ratio:4/5)');
const params=new URLSearchParams(location.search);
const preview=false;
const layouts=['stage','bubble','letter','folio'];
const labels={stage:'展台版',bubble:'A 气泡',letter:'B 手记',folio:'C 横桌'};
const idea=$('#idea'), words=$('#words'), log=$('#log');
const icon=id=>'/designers/icons/'+id+'.svg';
const agent=()=>designers[state.agent];
const plainText=(text)=>text.replace(/,(?=[^\d])/g,'，').replace(/[\\*_]/g,'').replace(/\s*[！!]+$/,'。').trim();
let state=restore(), busy=false, request=0, notice, pending, pendingInput, switching=false;
let finishStream;
let choice=null;
const canvas=board(()=>state,selectionChanged,{
 remark(text){if(busy)return false;discuss(text)},variants:moreDrafts,more:s=>freshEdits(s).length===3,
 done:finished,working(text){$('#doing').textContent=text?text+'…':''},
 spoil:()=>params.get('review')==='fail'&&Math.random()<.5
});
const more=()=>proposals(state.basket,state.agent,state.mood,state.wish,state.limit);
const paperIdeas=()=>state.sheets.length||proposals(state.basket,state.agent).length?[]:inspirations(state.basket);
const stages={counter:2,studio:3};
const defaultsFor=id=>catalog.find(i=>i.id===id);
function itemImage(item){
 const image=img(item.src,item.name);
 if(defaultsFor(item.id)?.material)image.classList.add('material');
 return image;
}
function animate(el){
 if(!reduced.matches)el.animate([{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:260,easing:'ease-out'});
}
function inform(text){
 const toast=$('#toast');
 toast.textContent=text;toast.hidden=false;clearTimeout(notice);
 notice=setTimeout(()=>toast.hidden=true,3600);
}
function save(){
 if(!remember(state)&&!switching){
   switching=true;inform('这个窗口没能保存草稿，刷新前请先带走秘方。');
 }
}
function line(role,text,fields={}){
 state.lines.push({role,text,...fields});
}
function emptyStock(){
 const picked=state.basket.map(i=>i.name).join('、');
 return '先把'+picked.slice(0,32)+'留好。';
}
function syncField(t){
 const submit=t.form.querySelector('.send');
 submit.disabled=!t.value.trim()||busy;
 t.style.height='auto';
 t.style.height=Math.min(t.scrollHeight+1,110)+'px';

}
function fill(t,text){
 t.value=text;storeField(t);t.focus({preventScroll:true});t.setSelectionRange(text.length,text.length);
}
function storeField(t){
 syncField(t);
 if(t===words)state.unsent=t.value;
 else state.unsentBrief=t.value;
 save();
}
function bind(t,f){
 t.oninput=()=>storeField(t);
 t.onkeydown=e=>{
   if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();t.form.requestSubmit()}
 };
 t.form.onsubmit=e=>{
   e.preventDefault();const text=t.value.trim();if(!text||busy)return;
   t.value='';storeField(t);f(text);
 };
 syncField(t);
}
function changeView(view){
 state.phase=view;
 const drawing=view==='studio';
 $('#studio').hidden=!drawing;$('#brief').hidden=drawing;
 document.body.classList.toggle('in-studio',drawing);
 $('#returnCounter').hidden=!drawing;
 $('#pick').hidden=!drawing;
 $('sw-stem').hidden=false;
 $('sw-stem').setAttribute('step',stages[view]);
 const next=new URL(location.href);
 next.hash=drawing?'studio':'';
 if(state.ref)next.searchParams.set('ref',state.ref);
 else next.searchParams.delete('ref');
 for(const key of ['item','items','designer','from','resume','example','sheet','version','kind'])next.searchParams.delete(key);
 history.replaceState({workspace:{basket:state.basket,example:state.example,ref:state.ref}},'',next);
 window.scrollTo(0,0);
 renderHeader();
 if(drawing){
   delete $('#reference').dataset.selected;
   words.value=state.unsent||'';
   canvas.show();renderLog();selectionChanged(false);
   if(!state.hasView||Math.abs(state.width-$('#field').clientWidth)>10)canvas.fit(canvas.visible(),false);
   state.hasView=true;state.width=$('#field').clientWidth;
   syncField(words);
   if(!state.sheets.length)showNote(state.lines.at(-1)?.text||emptyStock());
 }else{
   idea.value=state.unsentBrief||'';counter();syncField(idea);
 }
 save();
}
function renderHeader(){
 const [name,field]=agent();
 const ref=inspiration();
 $('#backBox').href=ref?'/box/?ref='+ref.code:'/box/';
 document.title=(state.phase==='counter'?'设计室':'和 '+name+' 一起做')+' · 废墟里的婆婆纳';
 $('#bagOpen span').textContent=(state.example?'试试这些':'我的材料')+' · '+state.basket.length;
 $('#avatar').src=icon(state.agent)+'#active';$('#cursor span').textContent=name;
 $('#chat h2').textContent=name;$('#chat header small').textContent=paperIdeas().length?'旧物手作':field;
 const materials=$('#materials');materials.replaceChildren();
 state.basket.slice(0,5).forEach((item,i)=>{
   const a=itemImage(item);
   a.style.setProperty('--angle',[9,-11,4,-7,12][i]+'deg');materials.append(a);
 });
 materials.append(element('span',state.basket.length>5?'+'+(state.basket.length-5):''));
 $('#switchEntry').hidden=$('#switchStyle').hidden=!preview;
 labelLayout();
}
// 构思时前面说过的话，和画布上的对话同一种排法
function told(lines){
 const box=$('#told');
 box.replaceChildren(...lines.filter(l=>l?.text).map(({role,text})=>{
   const turn=element('div',null,'turn '+role);turn.append(element('p',text));return turn;
 }));
 const w=$('.welcome');w.scrollTop=w.scrollHeight;
}
const spokenBefore=()=>state.tale?state.tale.turns.slice(0,-1):
 [...state.lines,...(state.brief?[{role:'assistant',text:greeting()},{role:'user',text:state.wish}]:[])];
function carryStory(tale){
 state.lines.push(...tale.turns);
 state.keepsake=memoryOf(tale);
 state.limit=tale.shell?'outer':'full';
 state.wish='';state.tale=null;
}
// 聊这副耳机的来历。问清想留什么、放在哪儿用，才开始画
function tellStory(text){
 const said=state.tale.personal?text:aloud(text);
 consult(said,null,()=>{
   const tale=state.tale,answer=tale.personal?nextMemory(tale,text,state.basket):hear(tale,text,state.basket);
   tale.turns.push({role:'user',text:said});
   if(!answer.kinds){tale.turns.push({role:'assistant',text:answer.say});counter();save();return}
   carryStory(tale);
   const first=!state.sheets.length;
   const made=answer.kinds.map(k=>propose(k,tale.keep==='dial'&&k==='speaker'?'保留音量旋钮':''));
   if(tale.personal&&made[0]?.kind==='lamp'){
     const base=made[0];
     for(const request of ['灯头低一点，光暖一点','加折纸灯罩']){
       const edit=revise(base,request);
       if(edit.summary)made.push(addDrawing(state,'lamp',base,edit));
     }
   }
   if(first)arrangeFirst(made);
   line('assistant',answer.say,{ids:made.map(x=>x.id)});
   state.active=null;changeView('studio');canvas.reveal(made,null);save();
 },{shortcut:true});
}
// 提问卡片。问题取设计师刚说的最后一句问话
function pose(where,question){
 $(where).textContent=question;$(where).closest('.ask').hidden=false;
}
const lastQuestion=text=>text.match(/[^。！？]*？/g)?.at(-1).trim();
for(const b of $$('.ask-close'))b.onclick=()=>{b.closest('.ask').hidden=true;(state.phase==='counter'?idea:words).focus()};
document.addEventListener('keydown',e=>{
 if(busy||!/^[1-3]$/.test(e.key)||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]')||e.target.closest?.('textarea,input,select'))return;
 const box=state.phase==='counter'?$('#directions'):$('#prompts');
 if(!box.closest('.ask').hidden)box.children[+e.key-1]?.click();
});
function displayStaff(){
 const people=$('#people');
 people.replaceChildren();
 const ids=['guang','sen','fang'];
 if(!ids.includes(state.agent))ids[2]=state.agent;
 for(const id of ids){
   const b=button('',()=>selectAgent(id),'person');
   const cap=element('span',designers[id][0]);
   cap.append(element('small',designers[id][1]));
   b.append(img(icon(id)),cap);
   b.setAttribute('aria-pressed',String(id===state.agent));
   people.append(b);
 }
 people.append(button('换位设计师',()=>openStaff()));
}
function selectAgent(id){
 if(busy)return;
 if(id===state.agent)return;
 state.agent=id;
 resetBrief();
 renderHeader();counter();save();
}
function openStaff(){
 if(!busy)openPicker(selectAgent,state.agent);
}
function materialTray(recommended){
 const tray=$('#goods');tray.replaceChildren();
 const used=[...new Set(recommended.flatMap(k=>[products[k].src,...products[k].parts]))];
 const items=[...state.basket].sort((a,b)=>Number(used.includes(b.id))-Number(used.includes(a.id)));
 const limit=isNarrow.matches?5:8;
 const width=isNarrow.matches?Math.min(35,102/Math.min(items.length,5)):19;
 items.slice(0,limit).forEach(({name,id},i)=>{
   const item=defaultsFor(id);
   const b=button('',openBag,items.length<=4||used.includes(id)&&i<2?'in-use':'');
   b.title=name+' · 调整材料';b.setAttribute('aria-label',b.title);
   const size=Math.max(.61,Math.min(1,item.cm/25));
   b.style.cssText=`width:min(${width*size}vw,${21*size}svh);height:min(${width*size}vw,${18*size}svh);--angle:${[-5,4,-3,2][i%4]}deg`;
   const a=itemImage(item);a.alt='';b.append(a,element('span',name));tray.append(b);
 });
 if(items.length>limit)tray.append(button('+'+(items.length-limit),openBag,'more'));
 const add=button('',openBag,'bring');
 add.innerHTML='<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M5 18.5q8-1.1 26-.7M18 5q-1 11 .2 26"/></svg>';
 add.append(element('span','再带几件'));tray.append(add);
}
function resetBrief(){
 Object.assign(state,{tale:null,brief:'',wish:'',mood:'any',limit:'',briefMode:'',briefSource:'',briefIdeas:[]});
}
function questionFor(){
 const keys=state.basket.map(x=>x.id);
 if(keys.includes('headphone')||keys.includes('stereo')){
   if(keepKnob(state.wish))return '要取出旋钮，得打开耳罩。你愿意拆开吗？';
   if(state.wish==='还能响')return '那就把喇叭留给音箱。其他零件也可以拆下来用吗？';
   if(state.mood==='look')return '耳罩里放两只小内盆，头梁可以留下。你愿意拆到哪一步？';
   if(state.mood==='use')return '我想试试把音量旋钮也留下来。耳机可以拆到哪一步？';
   return '一只耳罩做灯头，两只也能配成一对花盆。你愿意拆到哪一步？';
 }
 if(keys.includes('phone'))return '想保留手机里的主板，还是只用外壳？';
 if(keys.includes('denim'))return '可以把牛仔裤后袋单独剪下来吗？这样灯罩上就多了个能插照片的口袋。';
 if(keys.includes('toy'))return '我会把机器人完整留下。脚边想铺点什么？';
 return '你最想保留什么？';
}
function chooseMood(mood,label){
 if(busy)return;
 if(idea.value.trim()){fill(idea,label+'，'+idea.value.trim());return}
 consult(label,null,()=>{
   state.mood=mood;state.wish=label;
   if(label==='只铺苔藓')state.limit='outer';
   if(!more().length){launch('',null);return}
   state.brief=questionFor();counter();save();
 },{shortcut:true});
}
function startSketch(text=''){
 consult(text,null,()=>{
   if(state.tale)carryStory(state.tale);
   state.limit=constraint(text,state.limit);
   launch(text,null);
 },{shortcut:true,sketch:true});
}
function inspiration(){
 const ref=exhibit(state.ref);
 return matches(ref,state.basket)?ref:null;
}
function greeting(){
 const ref=inspiration();
 if(!ref)return greet(state.basket,state.agent);
 if(ref.modelOnly)return '你挑了「'+ref.name+'」。'+products[ref.kind].feature+'想按这张做，还是改一改？';
 return {
   accordion:'两只耳罩之间藏着一盏纸灯。拉开时，你想看见什么颜色的光？',
   lamp:'耳语灯用原来的音量旋钮调光。你这副耳机上，最想留下什么？',
   clock:'琥珀屏里，主板旁边放了一朵压花。你最想留下旧手机的哪一部分？',
   denim:'织光匣把后袋改成了照片夹。你最喜欢这条牛仔裤的哪一处？',
   toy:'星穹舱里藏着一座小花园。你想给这个小机器人搭个什么样的家？'
 }[ref.kind];
}
function counter(){
 $('sw-stem').hidden=state.example && !state.lines.length && !state.brief && !state.tale?.personal;
 finishStream?.();
 const top=more();
 $('#face').src=icon(state.agent)+'#active';$('#signature').textContent=agent()[0];$('#craft').textContent=agent()[1];
 const objects=state.basket.filter(it=>!defaultsFor(it.id).material);
 const source=objects.find(it=>it.id===params.get('passport'))||
   (!state.example&&objects.length===1&&objects[0].id==='headphone'?objects[0]:null);
 let savedStory='';
 if(source){
   try{savedStory=JSON.parse(sessionStorage.getItem('speedwell.passport.'+source.id))?.note?.trim()||''}catch{}
 }
 if(savedStory&&state.tale&&!state.tale.personal)state.tale=null;
 if(!savedStory&&!state.tale&&hasStory(state,objects))state.tale=beginStory();
 if(state.tale&&!state.tale.personal&&state.agent!=='guang')state.tale=null;
 told(spokenBefore());
 displayStaff();materialTray(top.slice(0,1));
 const bubble=$('#greet');bubble.replaceChildren();
 const copy=state.tale?state.tale.turns.at(-1).text:state.brief||greeting();
 bubble.append(copy);
 if(state.brief&&state.briefSource)bubble.append(element('small',state.briefSource));
 animate($('.speech'));
 const options=$('#directions');options.replaceChildren();
 $('.prior')?.remove();
 pose('#askBrief',state.tale?questions[state.tale.step]:lastQuestion([copy,state.brief?state.briefSource:''].join(' '))||'接下来想怎么做？');
 const begin=$('#begin');begin.hidden=false;
 if(state.tale){
   const choices=state.tale.step==='recall'?['戴着它熬夜看书','上下学路上听歌','还想留着音量旋钮']:
     state.tale.step==='direction'?(state.tale.shell?['做一对苔藓盆']:['做一盏床头灯','用耳罩种苔藓','做一对小音箱']):replies[state.tale.step];
   for(const t of choices)options.append(button(t,()=>idea.value.trim()?idea.form.requestSubmit():tellStory(t)));
   idea.placeholder='也可以直接说';
   begin.textContent='直接看草图 ↗';
   begin.hidden=state.tale.step==='intact';
   begin.onclick=()=>{
     if(idea.value.trim()){idea.form.requestSubmit();return}
     startSketch();
   };
 }else if(!state.brief){
   const [,use,look,any]=welcome(state.basket,state.agent);
   for(const [mood,label] of [['use',use],['look',look],['any',any]])options.append(button(label,()=>chooseMood(mood,label)));
   if(savedStory){
     options.append(button('从旧物护照带入故事',()=>fill(idea,[idea.value.trim(),savedStory].filter(Boolean).join('\n'))));
   }else if(!state.lines.length&&state.basket.some(it=>['headphone','stereo'].includes(it.id))){
     options.append(button('想留个纪念',()=>briefText(idea.value.trim()||'这副耳机我舍不得扔，想留个纪念。')));
   }
   idea.placeholder='也可以直接说你的想法';
   begin.textContent=state.lines.length?'接着看上次的画稿 ↗':top.length?'直接看草图 ↗':'听听建议 ↗';
   begin.onclick=()=>idea.value.trim()?idea.form.requestSubmit():state.lines.length?changeView('studio'):startSketch();
 }else{
   const keys=state.basket.map(i=>i.id);
   const hints=keys.some(k=>['headphone','stereo'].includes(k))?
     ['可以拆开','想留住旋钮','只用外壳']:keys.includes('phone')?
     ['保留主板','只用外壳']:keys.includes('toy')?['加点白色小花','苔藓和石子']:keys.includes('denim')?['可以剪下来','保留口袋']:['保留原样','可以拆开'];
   if(state.limit==='intact')hints.splice(0,hints.length,'只用外壳，不接电','可以拆开');
   if(!state.limit||state.limit==='intact'||keys.includes('toy')){
     for(const t of hints)options.append(button(t,()=>{
       if(idea.value.trim()){fill(idea,idea.value.trim()+'，'+t);return}
       startSketch(t);
     }));
   }
   const back=button('换个想法',()=>{resetBrief();counter();save()},'prior');
   back.setAttribute('aria-label','重新选想法');begin.before(back);
   idea.placeholder='也可以直接说你的想法';
   begin.textContent=top.length?'先画几稿 ↗':'继续聊 ↗';
   begin.onclick=()=>idea.value.trim()?idea.form.requestSubmit():startSketch();
 }
 begin.disabled=false;idea.disabled=false;
 $('#templates').hidden=false;
 $('#templates').setAttribute('aria-expanded','false');$('#samples').hidden=true;
 syncField(idea);
}
function openBag(){
 if(busy)return;
 choice=new Set(state.basket.map(i=>i.id));
 const holder=$('#stock');holder.replaceChildren();
 const sync=()=>{
   for(const b of holder.children)b.setAttribute('aria-pressed',String(choice.has(b.dataset.id)));
   $('#apply').disabled=!choice.size;
   $('#apply').textContent=choice.size?'带上这 '+choice.size+' 件 ↗':'挑一件旧物';
 };
 const list=[...catalog].sort((a,b)=>Number(choice.has(b.id))-Number(choice.has(a.id))||Number(b.material)-Number(a.material));
 for(const i of list){
   const b=button('',()=>{if(choice.has(i.id))choice.delete(i.id);else choice.add(i.id);sync()});
   b.dataset.id=i.id;b.append(itemImage(i),i.name);holder.append(b);
 }
 sync();$('#bagView').showModal();
}
$('#host').onclick=()=>openStaff();
$('#bagOpen').onclick=$('#materials').onclick=openBag;
$('#apply').onclick=()=>{
 const same=choice.size===state.basket.length&&state.basket.every(i=>choice.has(i.id));
 $('#bagView').close();
 if(same&&!state.example)return;
 state=fromBasket([...choice].map(defaultsFor),state.agent,false,state.ref);
 try{sessionStorage.setItem('speedwell.bag.ref',state.ref||'')}catch{}
 if(!applyBasket(state.basket))inform('当前标签页未能保存选物。');
 state.example=false;
 idea.value='';changeView('counter');
};
$('#templates').onclick=()=>{
 const box=$('#samples');
 box.hidden=!box.hidden;box.replaceChildren();$('#templates').setAttribute('aria-expanded',String(!box.hidden));
 if(!box.hidden){
   for(const t of promptsFor(state.basket)){
     box.append(button(t,()=>{fill(idea,t);box.hidden=true;$('#templates').setAttribute('aria-expanded','false')}));
   }
 }
};
document.addEventListener('click',e=>{
 if(!e.target.closest('#templates,#samples')){$('#samples').hidden=true;$('#templates').setAttribute('aria-expanded','false')}
});
function appendMsg(m){
 const card=element('div',null,'turn '+m.role+(m.direct?' direct':''));
 if(m.text)card.append(element('p',m.text));
 if(m.ids?.length){
   const refs=element('div',null,'refs');
   for(const id of m.ids){
     const s=state.sheets[id];if(!s)continue;
     const b=button('',()=>canvas.focus(s));b.title=title(s);b.setAttribute('aria-label','在画布上看'+title(s));b.append(img(sketchURL(s)));refs.append(b);
   }
   card.append(refs);
 }
 if(m.view&&state.sheets[m.view.id]){
   const {id,p}=m.view,s=state.sheets[id],shot=button('',()=>canvas.look(s,p),'shot');
   shot.title='放大看';shot.setAttribute('aria-label','放大看 '+title(s));card.append(shot);
   canvas.picture(s,p).then(src=>shot.append(img(src))).catch(()=>shot.remove());
 }
 if(m.spec!=null&&state.sheets[m.spec]){
   const s=state.sheets[m.spec];
   const attachment=button('',()=>openSheet(s),'document');
   attachment.append(img('/shared/states/collect.svg'),element('span',title(s)+' · 材料单 ↗'));
   card.append(attachment);
   if(m.workshop)card.append(button('查看秘方和工坊评估 ↗',()=>openWork(s,true),'document'));
 }
 if(m.meta&&!m.meta.startsWith('本地'))card.append(element('span',m.meta,'meta'));
 if(m.note){
    const b=button('存下这个想法 ↓',()=>saveNote(m.text),'link');card.append(b);
 }
 log.append(card);
}
function saveNote(text){
 const a=element('a');
 const data=['废墟里的婆婆纳',state.basket.map(i=>i.name).join('、'),'与 '+agent()[0]+' 讨论的想法',text].join('\n\n');
 a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.download='旧物设计想法.txt';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function softenTop(){log.classList.toggle('above',log.scrollTop>14)}
log.addEventListener('scroll',softenTop,{passive:true});
function renderLog(){
 finishStream?.();
 log.replaceChildren();
 state.lines.forEach(appendMsg);seat();log.scrollTop=log.scrollHeight;
 softenTop();
}
const suggestions={
     accordion:['光暖一点','耳罩换墨绿','光暗一些'],lamp:['光暖一点','旋钮大一点','加折纸灯罩'],speaker:['加旋钮','换成深蓝色','去掉提手'],moss:['开几朵小花','去掉提手','盆换成米白色'],
     denim:['调暗一些','口袋改成深蓝色'],clock:['木托改成原木色','加几朵白花'],
     frame:['换胡桃木色','加一朵小花'],nightlight:['暖光','灯光暗一点'],garden:['加两朵黄花','换成银色'],toy:['苔藓换成墨绿','加点粉色小花']
   };
const further={accordion:['改成冷白光','耳罩换成米白','耳罩换深蓝色'],lamp:['灯罩换成米白','灯罩换成墨绿','灯头低一点','灯罩换成深蓝'],speaker:['箱体换成墨绿','箱体换成米白'],moss:['盆换成深蓝','苔藓换成墨绿'],denim:['口袋换成墨绿','光暖一点','口袋换成米白'],clock:['木托换成胡桃木色','花换成粉色'],frame:['边框换成米白','边框换成墨绿'],nightlight:['外壳换成米白','外壳换成墨绿'],garden:['盒身换成米白','苔藓换成墨绿'],toy:['底座换成胡桃木色','加几朵白花']};
// 同样的样子不重复画
function freshEdits(s){
 const same=o=>state.sheets.some(x=>x.kind===s.kind&&Object.keys(o).every(k=>x.options[k]===o[k]));
 const seen=[];
 for(const t of [...further[s.kind],...suggestions[s.kind]]){
   const e=revise(s,t);
   if(e.summary&&!same(e.options)&&!seen.some(x=>JSON.stringify(x.options)===JSON.stringify(e.options)))seen.push(e);
   if(seen.length===3)break;
 }
 return seen;
}
const lampPlans=()=>state.sheets.filter(x=>x.kind==='lamp').length===1&&!state.sheets.some(x=>x.kind==='accordion')&&state.basket.some(i=>['headphone','stereo'].includes(i.id));
function showLamps(){
 const ask=state.keepsake?'台灯吧。想看得清书，又不想把整个房间照亮。':'我想做台灯，晚上看书正好用得上。';
 consult(ask,null,()=>{
   const lamp=state.sheets.find(x=>x.kind==='lamp'),made=[propose('accordion','')];
   for(const e of freshEdits(lamp).slice(0,2))made.push(addDrawing(state,'lamp',lamp,e));
   line('user',ask,{direct:true});
   const reply=state.keepsake?'我会选耳语灯。旋钮就放在你伸手能摸到的地方，灯头朝下，光落在书页上。风琴灯更像原来的耳机，光散得开些。':
     '耳语灯用'+(state.basket.some(i=>i.id==='base')?'你带的':'')+'水磨石做底座，光能落在书页上。风琴灯留着耳机原来的轮廓，光更散。耳语灯我多画了两款，你比比看。';
   line('assistant',reply,{ids:[lamp.id,...made.map(x=>x.id)]});
   canvas.reveal(made,null);renderLog();save();
 },{shortcut:true,edit:false});
}
function moreDrafts(s){
 const ask='照这稿再画 3 张';
 consult(ask,s,()=>{
   const made=freshEdits(s).map(e=>addDrawing(state,s.kind,s,e));
   line('user',ask,{ids:[s.id],direct:true});
   line('assistant',(s.kind==='lamp'?'这盏灯':'这件东西')+'的底子没动，换了三种颜色和细节。原来那稿还在，慢慢挑。',{ids:made.map(x=>x.id)});
   canvas.reveal([...made],null);renderLog();save();
 },{shortcut:true,edit:true});
}
// 她真的在等你拿主意时才弹提问卡片，平常的建议是跟在最后一句话后面的小胶囊
const prompts=$('#prompts'),askDraft=$('#askDraft').closest('.ask');
const deciding=()=>!canvas.active()&&(!state.sheets.length||lampPlans());
function seat(){
 const card=deciding(),last=log.lastElementChild;
 prompts.classList.toggle('chips',!card);
 if(!card&&last?.matches('.assistant'))last.append(prompts);
 else askDraft.append(prompts);
 askDraft.hidden=!card||askDraft.dataset.closed===askDraft.dataset.question;
}
askDraft.querySelector('.ask-close').addEventListener('click',()=>{askDraft.dataset.closed=askDraft.dataset.question});

// 往下走的几步。点胶囊、点画布上的按钮、直接打字说都可以
const nextFor=s=>!s.photo?canPhoto(s)&&'出效果图':canModel(s)&&!s.model&&'拼成 3D';
function stepIn(text){
 if(isQuestion(text))return '';
 if(/就做|就定|定了|定稿|就这[个稿版款]|就要这/.test(text))return '就做这稿';
 if(/3\s*[dD]|三维|立体/.test(text))return '拼成 3D';
 if(/效果图|上色/.test(text)&&!/每稿/.test(text))return '出效果图';
 if(/拆开看|看看?里面/.test(text))return '拆开看看';
 return '';
}
function takeStep(step,s,said){
 const tell=(ask,answer,go)=>consult(ask,s,()=>{
   line('user',ask,{direct:true});line('assistant',answer);renderLog();save();go?.();
 },{shortcut:true});
 const name=title(s);
 if(step==='拆开看看'){
   if(s.model){canvas.unfold(s);return}
   step='拼成 3D';
 }
 if(step==='就做这稿'){
   return tell(said||'就做这稿。','好，就定'+name+'。我带你看看每个零件用在哪儿，再把秘方交给你。',()=>{
     const no=request;setTimeout(()=>{if(no===request&&state.phase==='studio'&&!$('dialog[open]')){canvas.select(s);openWork(s)}},3600);
   });
 }
 const p=step==='拼成 3D'?'model':'photo';
 if(s[p])return tell(said||step+'。',p==='model'?'已经拼好了，放大给你看。拖着它转，也能拆开。':'这稿的效果图已经有了，放大给你看。',()=>canvas.look(s,p));
 if(p==='model'&&!canModel(s)||p==='photo'&&!canPhoto(s))return tell(said||step+'。','这稿我现在只能画到草图。先定颜色和外形，做的时候再照着实物调。');
 if(p==='photo')return tell(said||'先出一张效果图看看。','好，我照'+name+'上色，画好了叫你。',()=>canvas.make(s,'photo'));
 tell(said||'拼成 3D 看看吧。',s.photo?'好，我把零件一件件拼起来，等我一下。':'好，先上色，再把零件一件件拼起来。',()=>{if(!s.photo)canvas.make(s,'photo');canvas.make(s,'model')});
}
// 不是改稿、也不是提问的话，先接住，再带到下一步
function smallTalk(text,s){
 if(isQuestion(text)||constraint(text))return '';
 const ahead=!s?'先点一稿，我们慢慢改。':!s.photo?'要不要先上色，看看做出来的样子？':canModel(s)&&!s.model?'要不要拼成 3D，转着看看？':'要是就它了，我们就定这稿。';
 if(/不喜欢|不好看|难看|丑|不太行|不对劲|差点意思|没感觉|一般般/.test(text))return '哪里不对劲？是颜色、形状，还是整个方向都不像它？你说一处，我另画一稿。';
 if(/舍不得|纪念|想起|以前|记得|小时候|那时候|回忆/.test(text))return '那就让它多留一点原来的样子。旋钮、头梁，还是磨掉漆的那一圈，你最想一眼看到哪一处？';
 if(/好看|喜欢|不错|可爱|漂亮|好棒|真好|哇|厉害|满意/.test(text))return (s?'我也喜欢这一稿。':'能合你心意就好。')+ahead;
 if(/谢谢|辛苦/.test(text))return '不客气，它能再用起来就好。'+ahead;
 if(/没想好|不知道|随便|都行|纠结|犹豫/.test(text))return s?'那先别急着定。想想它会摆在哪儿，白天看得多，还是晚上用得多？':'没关系，先凭感觉点一张，看久了不腻的那张多半就是。';
 return '';
}
// 画好以后由她先开口
const reveal={
 lamp:'效果图好了。耳罩朝下，光正好落在书页上。',accordion:'效果图好了。纸褶拉开，光从两只耳罩中间透出来。',
 moss:'效果图好了。头梁还留着，远远看过去还是那副耳机。',speaker:'效果图好了。喇叭装进了木盒，头梁正好提着走。'
};
let arrived=[];
function finished(s,p,left){arrived.push([s,p]);if(left)return;const news=arrived;arrived=[];announce(news)}
function announce(news){
 if(busy){setTimeout(()=>announce(news),500);return}
 const [s,p]=news.at(-1);
 if(news.length>1&&new Set(news.map(([x])=>x)).size>1){
   line('assistant',news.length+' 张都画好了。哪张最像你想要的？点它，我们接着往下做。');
 }else{
   if(!canvas.active()||canvas.active()===s)canvas.select(s,false,p);
   line('assistant',p==='photo'?(reveal[s.kind]||'效果图好了。'+products[s.kind].feature)+(canModel(s)?'要不要拼成 3D，转着看看？':'喜欢的话，就定这稿。'):
     '拼好了。拖着它转一圈，也可以拆开看看里面。要是喜欢，就定这稿，我把用料和做法写成秘方给你。',{view:{id:s.id,p}});
 }
 if(state.phase==='studio'){renderLog();streamReply()}
 save();
}
function selectionChanged(focus){
 const s=canvas.active();
 const was=$('#reference').dataset.selected;
 const key=(s?[s.kind,s.id,s.version,!!s.photo,!!s.model].join(':'):'none')+':'+state.sheets.length;
 if(was!==key){
   const pick=$('#pick');
   pick.hidden=state.phase!=='studio'||!state.sheets.length;
   pick.textContent=s?'定稿取秘方 ↗':'选稿取秘方 ↗';
   pick.title=s?'带走'+title(s)+'的秘方':'选择一稿，带走秘方';
   pick.setAttribute('aria-haspopup',s?'false':'dialog');
   const ref=$('#reference');ref.dataset.selected=key;
   $('#selection').hidden=!s;
   if(s)ref.replaceChildren(img(sketchURL(s)),title(s));
   words.placeholder=s?'想怎么改，直接跟 '+agent()[0]+' 说':state.sheets.length?'跟 '+agent()[0]+' 说说你的想法':paperIdeas().length?'想换个做法，还是看看用料？':'跟 '+agent()[0]+' 说说你的想法';
   prompts.replaceChildren();
   const kinds=[...new Set(state.sheets.map(x=>x.kind))];
   const picks=state.keepsake&&kinds.includes('accordion')&&kinds.includes('lamp')?['lamp','accordion']:kinds.slice(0,2);
   const next=s&&nextFor(s);
   const options=s?[next,s.model&&'拆开看看',...suggestions[s.kind],...further[s.kind]].filter(Boolean).slice(0,4):state.sheets.length?(lampPlans()?['做台灯',...kinds.filter(k=>k!=='lamp').map(k=>'看看'+nameFor(k))].slice(0,3):[...picks.map(k=>'看看'+nameFor(k)),...(state.sheets.every(x=>x.photo)?[]:['给每稿出效果图'])]):paperIdeas().length?['换个做法','还要准备什么？','从哪里开始？']:['只用外壳，不接电','可以拆开'];
   for(const t of options){
     const prompt=button(t,()=>{
       if(busy)return;
       if(s&&(t===next||t==='拆开看看')){takeStep(t,s);return}
       if(words.value.trim()){fill(words,words.value.trim()+'，'+t);return}
       if(!s&&t==='做台灯'){showLamps();return}
       if(!s&&t.startsWith('看看')){const d=state.sheets.find(x=>'看看'+nameFor(x.kind)===t);if(d){canvas.focus(d);return}}
       if(!s&&t==='给每稿出效果图'){canvas.photos();save();return}
       discuss(t,true);
     },t===next?'next':'');
     prompt.disabled=busy;
     prompts.append(prompt);
   }
   const question=state.sheets.length?'想先看哪一种？':'想从哪里开始？';
   $('#askDraft').textContent=question;askDraft.dataset.question=question;
   seat();
   log.scrollTop=log.scrollHeight;
   if(focus&&!isNarrow.matches)words.focus({preventScroll:true});
 }
 if(!switching)save();
}
function templateUrl(mode){
 const u=new URL(location.href);u.searchParams.set('style',mode);
 return u;
}
function labelLayout(){
 if(!preview)return;
 const current=document.body.dataset.variant;
 for(const b of [$('#switchStyle'),$('#switchEntry')]){
   b.textContent=labels[current]+' ⇄';
   b.title='换到'+labels[layouts[(layouts.indexOf(current)+1)%layouts.length]];
 }
}
function setHistory(open){
 $('#past').setAttribute('aria-expanded',String(open));
 $('#past').textContent=open?'收起对话':'前面的对话';
 $('#chat').classList.toggle('expanded',open);
 log.scrollTop=log.scrollHeight;
}
$('#past').onclick=()=>setHistory(!$('#chat').classList.contains('expanded'));
$('#switchEntry').onclick=$('#switchStyle').onclick=()=>{
 const next=layouts[(layouts.indexOf(document.body.dataset.variant)+1)%layouts.length];
 setStyle(next);
 history.replaceState(history.state,'',templateUrl(next));
 labelLayout();setHistory(false);
 if(state.phase==='studio'){
   const current=canvas.active();
   if(!state.sheets.some(s=>s.moved)&&state.sheets.length===3&&state.sheets.every(s=>s.version===1)){
     arrangeFirst(state.sheets);canvas.show();canvas.fit();
   }else if(current?.parent!=null&&!$('#field').hidden){
     canvas.fit([state.sheets[current.parent],current]);
   }
   save();
 }
};
function openSheet(s){
 showSheet(s,draftMaterials(state,s),canvas.focus,id=>{
   const stock=new Set(s.sharedStock);
   if(stock.has(id))stock.delete(id);
   else stock.add(id);
   s.sharedStock=[...stock];
   save();
   openSheet(s);
 });
}
$('#paperclip').onclick=()=>{
 const s=canvas.active();
 if(s)openSheet(s);
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!document.querySelector('dialog[open]')&&$('#chat').classList.contains('expanded')){
   e.preventDefault();setHistory(false);
 }
});
$('#new').onclick=()=>$('#restart').showModal();
$('#startOver').onclick=()=>{
 $('#restart').close();cancelRequest();state={...initial(state.basket,state.agent,state.example),ref:state.ref};
 idea.value='';changeView('counter');
};
$('#returnCounter').onclick=()=>{
 cancelRequest();resetBrief();
 changeView('counter');
};
$('#pick').onclick=()=>{
 const selected=canvas.active();
 if(selected)return openWork(selected,true);
 const picker=$('#draftPicker');
 $('#draftChoices').replaceChildren(...state.sheets.map(s=>{
   const choice=button('',()=>{
     picker.close();
     canvas.select(s);
     openWork(s,true);
   });
   choice.append(img(sketchURL(s)),element('span',title(s)));
   if(s.summary)choice.append(element('small',s.summary));
   return choice;
 }));
 picker.showModal();
};
function openWork(s,recipe=false){
 if(!s)return;
 const url=new URL('/work/?kind='+s.kind,location.origin);
 if(recipe)url.hash='recipe';
 if(!saveChoice(state,{...s,sketch:sketchURL(s)})){
   const code=snapshot(s.kind,chosen(state,s));
   if(!code){inform('当前窗口没能保存这稿，请先带走材料单。');return}
   url.hash=(recipe?'recipe~':'structure~')+code;
 }
 save();
 window.top.location.assign(url.href);
}
for(const btn of $$('dialog .close'))btn.onclick=()=>btn.closest('dialog').close();
for(const d of $$('dialog'))d.addEventListener('click',e=>{
 if(e.target!==d)return;
 const {left,right,top,bottom}=d.getBoundingClientRect();
 if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)d.close();
});
for(const b of $$('.network'))b.onclick=()=>{
 const opt=$('#net-options');
 if(!personal){$('#settings').showModal();return}
 const off=isOff();
 opt.replaceChildren(button(off||!isOnline()?'尝试在线对话 ↗':'只用本地模式',async()=>{
   $('#settings').close();await preferOffline(!off&&isOnline());
   inform(isOnline()?'在线对话已开启。':isOff()?'已切到本地。':'目前用本地配方继续。');
 }));
 $('#settings').showModal();
};


function setBusy(value){
 busy=value;
 for(const b of $$('#people button,#host,#begin,#directions button,#bagOpen,#templates,#materials,#prompts button,#pick,#goods button'))b.disabled=value;
 syncField(idea);syncField(words);
}
function cancelRequest(keepInput=true){
 finishStream?.();
 if(idea.readOnly){
   idea.readOnly=false;idea.value='';
   $('#greet').style.minHeight='';
 }
 if(keepInput&&pendingInput){
   const {field,text}=pendingInput;
   const draft=field==='words'?words:idea;
   if(!draft.value){
     draft.value=text;
     if(draft===words)state.unsent=text;else state.unsentBrief=text;
   }
 }
 pendingInput=null;
 ++request;stop();pending?.remove();pending=null;
 setBusy(false);
}
function indicator(text){
 const row=element('div',null,'waiting');row.setAttribute('role','status');
 row.append(img('/shared/states/design.svg'),element('span',text));
 return row;
}
// Stream only the visible reply. Saved turns and model history stay complete.
function streamReply(){
 if(reduced.matches)return;
 const atCounter=state.phase==='counter';
 const target=atCounter?$('#greet'):$('#log .assistant:last-child p');
 if(!target?.firstChild)return;
 const live=atCounter?target:log;
 const parts=[target.firstChild,target.querySelector('small')?.firstChild]
   .filter(Boolean).map(node=>({node,chars:Array.from(node.data)}));
 const total=parts.reduce((sum,p)=>sum+p.chars.length,0);
 const chunk=Math.max(2,Math.ceil(total/30));
 let shown=chunk;
 const caret=element('span',null,'reply-caret');
 live.setAttribute('aria-busy','true');
 target.classList.add('streaming');
 if(atCounter)target.style.minHeight=target.offsetHeight+'px';
 function write(count){
   const follow=!atCounter&&log.scrollHeight-log.scrollTop-log.clientHeight<24;
   for(const {node,chars} of parts){
     node.data=chars.slice(0,count).join('');
     if(count>0&&count<=chars.length&&node.nextSibling!==caret)node.after(caret);
     count=Math.max(0,count-chars.length);
   }
   if(follow)log.scrollTop=log.scrollHeight;
 }
 const timer=setInterval(()=>{
   shown+=chunk;
   if(shown>=total)finishStream();
   else write(shown);
 },80);
 finishStream=()=>{
   clearInterval(timer);
   write(total);
   caret.remove();
   target.classList.remove('streaming');
   if(atCounter)target.style.minHeight='';
   live.removeAttribute('aria-busy');
   finishStream=null;
 };
 write(shown);
}
function historyForModel(){
 const lines=state.lines.map(({role,text})=>({role,text}));
 if(state.phase==='counter'){
   lines.push({role:'assistant',text:greet(state.basket,state.agent)});
   if(state.brief)lines.push({role:'user',text:state.wish},{role:'assistant',text:state.brief});
 }
 return lines.slice(-6);
}
async function consult(text,s,done,{shortcut=false,local=shortcut,sketch=false,edit=false}={}){
 if(busy)return;
 finishStream?.();
 const no=++request;
 const counterScreen=state.phase==='counter';
 if(!shortcut)pendingInput={field:counterScreen?'idea':'words',text};
 const context=counterScreen?[state.wish,text].join('，'):text;
 const limit=constraint(text,s?.limit??state.limit);
 const choices=proposals(state.basket,state.agent,state.mood,context,limit);
 if(!counterScreen&&sketch)sketch=wantsIdeas(s,text,choices,limit);
 const drawing=edit&&choices.includes(s.kind)?'正在改稿…':sketch&&choices.length?'正在画草图…':'';
 pending=indicator(counterScreen?agent()[0]+' 在看这几件东西…':asksSupplies(text)?'正在核对用料…':agent()[0]+' 在想…');
 if(counterScreen){
   const bubble=$('#greet');
   bubble.style.minHeight=bubble.offsetHeight+'px';
   if(text)told([...spokenBefore(),{role:'assistant',text:state.tale?state.tale.turns.at(-1).text:state.brief||greeting()},{role:'user',text}]);
   bubble.replaceChildren(pending);
   idea.value=text;idea.readOnly=true;
 }else{
   appendMsg({role:'user',text,ids:s?[s.id]:[],direct:true});
   log.append(pending);log.scrollTop=log.scrollHeight;
 }
 setBusy(true);
 // The minimum includes any time spent waiting for the personal advisor.
 if(drawing)setTimeout(()=>{
   if(request===no)pending.lastChild.textContent=drawing;
 },700);
 const pause=new Promise(resolve=>setTimeout(resolve,drawing?2600:1300));
 const before=!local&&isOnline();
 const packet={
    phase:s?'edit':counterScreen?'brief':'chat',text,
    history:historyForModel(),basket:state.basket.map(({id,name})=>({id,name})),
    designer:agent()[0],selected:s?{kind:s.kind,name:nameFor(s.kind),options:s.options}:null,
    available:choices.map(kind=>({kind,name:nameFor(kind)}))
 };
 const [reply]=await Promise.all([local?null:ask(packet),pause]);
 if(request!==no)return;
 cancelRequest(false);
 if(!reply&&before)inform('在线回复暂时没到，先用本地设计继续。');
 done(reply);
 streamReply();
}
function briefText(text){
 if(!state.lines.length && !state.brief && !state.tale?.personal && state.basket.some(it=>['headphone','stereo'].includes(it.id)) &&
    /纪念|回忆|第一份兼职|第一次兼职|舍不得扔/.test(text) && !constraint(text)){
   consult(text,null,()=>{
     state.tale=recall(text,greeting());
     counter();save();
   },{local:true});
   return;
 }
 if(state.tale)return tellStory(text);
 const wasSecond=!!state.brief;
 const limit=constraint(text,state.limit);
 const mood=/日常|实用|每天/.test(text)?'use':/欣赏|摆件|装饰|纪念/.test(text)?'look':state.mood;
 consult(text,null,reply=>{
   state.limit=limit;state.mood=mood;
   if(wasSecond||limit||paperIdeas().length){
     launch(text,reply);return;
   }
   state.wish=text;
   const top=more();
   const lead=top.length?products[top[0]].feature:'这篮东西还有几种做法。';
   state.brief=reply?.reply?plainText(reply.reply):lead;
   state.briefSource=/[吗么呢？?]/.test(state.brief)?'':questionFor();
   state.briefMode=reply?'AI 对话':'本地建议';
   state.briefIdeas=reply?.ideas||[];
   counter();save();
 },{sketch:wasSecond||!!limit});
}
function arrangeFirst(list){
 if(!list.length)return;
 shelve(list);
 state.shelves=380;
}
function quickFallback(choices,text=''){
 if(keepKnob(text)&&choices.includes('lamp')&&choices.includes('speaker'))return '两稿都留着旋钮。装在灯上可以调亮度，装在音箱上就接着调音量。';
 if(keepKnob(text)&&!choices.length&&state.limit==='outer')return '既想留住旋钮，又不接电，可以试试把旋钮当成抽屉的小拉手。这一款还没有现成草图。';
 if(!choices.length){
   if(state.limit==='intact')return '先整件留着。现有的几张草图都要拆。也可以给它单独做个陈列架，先量最宽的地方。';
   if(state.limit==='outer')return '要避开电路，目前这篮里没有合适的图。可以带上旧耳机或手机空壳，试试微景观。';
   const notes=paperIdeas();
   if(notes.length){
     const idea=notes[state.noteIndex]||notes[0];
     return '先试试'+idea.title+'。'+idea.first;
   }
   return '这几种做法里还没有符合要求的一稿。想保留的部分可以先留下，其他材料也能重新搭。';
 }
 if(choices.length===1)return products[choices[0]].feature;
 const [first,second]=choices.map(k=>products[k]);
 if(choices.includes('lamp')&&choices.includes('moss')){
   if(choices[0]==='moss')return '喜欢耳机原来的样子，就把两个小盆连在一起。想放得开些，可以去掉头梁。';
   if(choices[0]==='speaker')return '喇叭还能响的话，试试装进木盒。坏了也没关系，两只耳罩还能做花盆或灯头。';
   return '可以先看耳语灯。以前拧旋钮调音量，现在用它调光。';
 }
 return first.feature+'另一件可以试试'+second.name+'。';
}
function ranked(text,reply,existing=[]){
 const available=proposals(state.basket,state.agent,state.mood,text,state.limit);
 const ref=inspiration();
 const source=ref && available.includes(ref.kind)?ref.kind:null;
 const preferred=interest(text,available) || (!state.sheets.length ? source : null);
 const requested=(reply?.ideas||existing).filter(k=>available.includes(k));
 const pool=[...new Set([preferred,...requested,...available].filter(Boolean))];
 if(!pool.length)return [];
 // With more than one source, show what the different objects could become.
 const picks=pool.slice(0,3);
 const alt=pool.find(k=>products[k].src!==products[picks[0]].src);
 if(alt&&picks.length===3&&picks.every(k=>products[k].src===products[picks[0]].src))picks[2]=alt;
 return picks;
}
function propose(kind,text){
 const initial=defaults[kind];
 const directives=[];
 if(kind==='toy'&&state.limit==='outer')directives.push('木盖');
 if(kind==='speaker'&&keepKnob(text))directives.push('加旋钮');
 if(kind==='lamp'&&state.agent==='fold'&&!/不要|不想|不喜欢/.test(text))directives.push('加折纸灯罩');
 if(/旋钮.{0,5}(放大|变大|大一|小一)|调暗|光.{0,3}(暖|柔|白)|低一点|折纸|换成|改成|去掉|加.*花/.test(text))directives.push(text);
 const desired=revise({kind,options:initial},directives.join('，'));
 const related=state.sheets.filter(s=>s.kind===kind);
 const exists=related.find(s=>Object.keys(desired.options).every(k=>s.options[k]===desired.options[k])&&(kind!=='toy'||(s.limit==='outer')===(state.limit==='outer')));
 if(exists)return exists;
 return addDrawing(state,kind,null,desired);
}
function launch(text,reply){
 if(busy)return;
 const all=[state.wish,text].filter(Boolean).join('，');
 const ids=ranked(all,reply,state.briefIdeas);
 const first=!state.sheets.length;
 if(!state.lines.length)line('assistant',greeting());
 if(paperIdeas().length)state.noteIndex=state.mood==='look'?1:0;
 if(state.wish)line('user',state.wish,{direct:state.wish.length>9});
 if(state.brief)line('assistant',[state.brief,state.briefSource].filter(Boolean).join(' '),{meta:state.briefMode});
 if(text)line('user',text,{direct:!!reply||text.length>9});
 const drawings=ids.map(k=>propose(k,all));
 if(first)arrangeFirst(drawings);
 const answer=reply?.reply?plainText(reply.reply):quickFallback(ids,all);
 line('assistant',answer,{ids:drawings.map(s=>s.id),meta:reply?'AI 建议':'本地建议',note:!drawings.length&&(!!reply||!paperIdeas().length)});
 state.active=drawings.length===1?drawings[0].id:null;state.photos=false;
 state.brief='';state.briefSource='';state.briefMode='';state.briefIdeas=[];
 changeView('studio');
 if(drawings.length)canvas.reveal(drawings,canvas.active());
 else {showNote(answer);canvas.fit()}
 save();
}
function showNote(text){
 const empty=$('#empty');
 if(paperIdeas().length){
   const choose=index=>{
     state.noteIndex=index;
     showInspiration(empty,state.basket,index,choose);
     save();
   };
   choose(state.noteIndex||0);return;
 }
 empty.replaceChildren(img('/shared/states/rest.svg'),element('p',text));
 const link=element('a','再挑几件旧物 ↗');link.href='/box/';link.target='_top';empty.append(link);
}
function explainEdit(s,edit){
 const {light,drop,dial,brightness}=edit.changes;
 if(s.kind==='lamp'&&Object.keys(edit.changes).every(k=>['light','drop','dial','brightness'].includes(k))){
   const changes=[];
   if(drop)changes.push(edit.options.drop>s.options.drop?'灯头低了一点':'灯头抬高了一点');
   if(light||brightness){
     const warm=light==='改用暖光',dim=brightness==='光调暗了';
     if(warm&&dim)changes.push('光也暖了些，亮度调到 '+Math.round(edit.options.brightness*100)+'%');
     else if(warm)changes.push('光更暖了');
     else changes.push(...[light,brightness].filter(Boolean));
   }
   if(dial)changes.push(dial==='旋钮放大了'?'旋钮也大了一圈':dial);
   return changes.join('，').replace(/^旋钮也/,'旋钮')+'。';
 }
 return edit.summary+'。';
}
function variantProto(s,text,edit,reply){
 const next=addDrawing(state,s.kind,s,edit);
 const desc=explainEdit(s,edit);
 const diff=Object.keys(edit.changes);
 const paper=next.options.paper&&diff.includes('paper');
 const reminder=paper?'折纸会靠近灯芯，先看外形，散热和间距还得另验。':'';
 const detail=reply?.reply&&reply.edit?plainText(reply.reply):'';
 const reasoning=detail&&detail.length<=60&&!/已经|我会|帮你|改好了|已为|一起改|留作音量|生成/.test(detail)?detail:'';
 const selectedReason=reasoning.split(/[。！？]/).filter(t=>t&&t.length>6&&!/灯头压低|光调暖|旋钮放大|光改暖|光线调暗|压低灯头/.test(t)).at(-1);
 const answer=desc+(reminder||(selectedReason?selectedReason+'。':''));
 line('assistant',answer,{ids:[next.id],meta:(reply?.edit?'AI 对话':'本地改稿')+' · 从 v'+s.version+' 改来'});
 next.request=text;
 if(canvas.active()===s)canvas.reveal([s,next],next);
 else{canvas.refresh(next);inform(title(next)+'画好了，点对话里的图可以看。')}
 renderLog();save();
}
const workshopRequest=text=>/工坊|工厂|代做|代工|代造|找人做|找人帮忙做|委托制作|供应商/.test(text);
const isQuestion=text=>workshopRequest(text)||asksSupplies(text)||/为什么|有什么|能干嘛|多久|多少钱|价格|工期|报价|预算|成本|费用|怎么(做|实现|固定|用|装|接|拆|改|调光)|如何|原理|哪些|可行|区别|安全|建议|适合|能做什么|做法|尺寸|散热|稳不稳/.test(text);
function requestedDraft(text){
 const current=canvas.active(),visible=canvas.visible();
 const kind=state.sheets.find(s=>text.includes(nameFor(s.kind)))?.kind;
 if(/(?:上一|前一)[稿版]|撤销|撤回/.test(text))return state.sheets[current?.parent]||null;
 const history=state.sheets.filter(s=>s.kind===(kind||current?.kind));
 const version=text.match(/(?:第\s*)?(\d+|[一二三四五六七八九十]+)\s*[稿版]/)||text.match(/v\s*(\d+)/i);
 if(version){
   const part=version[1],digits='〇一二三四五六七八九';
   const [a,b]=part.split('十');
   const n=/^\d+$/.test(part)?Number(part):b==null?digits.indexOf(a):(a?digits.indexOf(a):1)*10+(b?digits.indexOf(b):0);
   return history.find(s=>s.version===n)||null;
 }
 if(/原稿|原版|最初[那的]?[一稿版]/.test(text)&&history.length)return history[0];
 if(kind)return current?.kind===kind?current:history.at(-1);
 if(current)return current;
 const named=interest(text,visible.map(s=>s.kind));
 if(named)return visible.findLast(s=>s.kind===named);
 if(!isQuestion(text)){
   const editable=visible.filter(s=>revise(s,text).summary);
   if(editable.length===1)return editable[0];
 }
}
function answerNote(notes,text){
   const next=/别的|换|另|还有|下一个|再想/.test(text);
   const chosen=notes.findIndex(n=>text.includes(n.title)||text.includes(n.piece));
   if(next)state.noteIndex=((state.noteIndex||0)+1)%notes.length;
   else if(chosen>=0)state.noteIndex=chosen;
   const note=notes[state.noteIndex]||notes[0];
   const answer=/用料|需要|材料|补|准备/.test(text)?'另备'+note.needs+'。'+note.check:
     /第一步|怎么做|怎么开始|从哪|哪里/.test(text)?note.first+note.check:
     /安全|风险|确认|注意|可行/.test(text)?note.check:
     next||chosen>=0?note.title+'。'+note.text:
     '这张灵感纸条可以看用料和第一步。要是这个方向不合适，还可以看看'+notes[((state.noteIndex||0)+1)%notes.length].title+'。';
   line('user',text,{direct:true});line('assistant',answer,{meta:'本地建议'});
   showNote(answer);renderLog();save();
}
function wantsIdeas(s,text,choices,limit){
 const explicit=interest(text,choices);
 return !s||/再想|其他方案|别的|重新设计|还有.{0,3}做法|换个方向|别种|都看|另一个|另一种|改做/.test(text)||!!limit&&!choices.includes(s.kind)||explicit&&explicit!==s.kind;
}
function discuss(text,shortcut=false){
 const notes=paperIdeas();
 if(notes.length&&(shortcut||!personal||!isOnline())){
   return consult(text,null,()=>answerNote(notes,text),{shortcut,local:true});
 }
 const original=canvas.active();
 const s=requestedDraft(text);
 if(s===null){
   return consult(text,null,()=>{
    line('user',text,{direct:true});
    line('assistant',original?'这张画布上找不到那一稿。我保留了当前选择。':'请先点一下想看的作品，再告诉我要用哪一稿。');
    renderLog();save();
   },{shortcut,local:true});
 }
 const step=s&&!revise(s,text).summary?stepIn(text):'';
 if(step){takeStep(step,s,text);return}
 const warm=state.sheets.length&&!(s&&revise(s,text).summary)&&!interest(text,Object.keys(products))?smallTalk(text,s):'';
 if(warm)return consult(text,s,()=>{
   line('user',text,{ids:s?[s.id]:[],direct:true});line('assistant',warm);renderLog();save();
 },{shortcut,local:true});
 if(s&&s!==original){
    if(canvas.visible().includes(s))canvas.select(s);
    else canvas.focus(s);
 }
 if(workshopRequest(text)){
   line('user',text,{direct:true});
   line('assistant',s?'我把这稿的用料整理好了。带上询样单和旧件照片，就能找工坊估价。':'你想请工坊做哪一稿？',{spec:s?.id,workshop:true});
   renderLog();save();return;
 }
 if(s&&/(?:上一|前一)[稿版]|原稿|原版|最初[那的]?[一稿版]|撤销|撤回|(?:第\s*)?[一二三四五六七八九十0-9]+\s*[稿版]|v\s*\d/i.test(text)&&!revise(s,text).summary&&!isQuestion(text)){
   canvas.focus(s);
   line('user',text,{direct:true});line('assistant','选中了'+title(s)+'，其他画稿都还在。',{ids:[s.id]});
   renderLog();save();return;
 }
 const limit=constraint(text,s?.limit??state.limit);
 const localEdit=s&&!isQuestion(text)?revise(s,text):null;
 const answerWith=reply=>{
   line('user',text,{ids:s?[s.id]:[],direct:true});
   state.limit=limit;
   if(s&&limit!=='intact'&&proposals(state.basket,state.agent,state.mood,text,limit).includes(s.kind)){
     const modelEdit=reply?.edit&&!isQuestion(text)?revise(s,reply.edit):null;
     let edit=localEdit;
     if(modelEdit?.summary)edit=combineEdits(text,edit,modelEdit);
     if(edit?.summary){
       variantProto(s,text,edit,reply);
       return;
     }
   }
   const choices=ranked(text,reply);
   const explicit=interest(text,choices);
   if(s&&canvas.active()===s&&!choices.length&&limit)canvas.select(null);
   const showIdeas=wantsIdeas(s,text,choices,limit);
   let result=[];
   if(showIdeas&&choices.length&&(!reply||reply.ideas.length||explicit||!state.sheets.length)&&canvas.active()===s){
     const ids=explicit?[explicit]:choices;
     result=ids.map(k=>propose(k,text));
     if(result.length===state.sheets.length)arrangeIfNew(result);
     canvas.reveal(result,result.length===1?result[0]:null);
   }
   const documentRequest=s&&!showIdeas&&isQuestion(text);
   const fallback=s&&!showIdeas?(documentRequest?materialReply(s,draftMaterials(state,s),text):
       localEdit?.missed?'这处还画不了。可以试试「'+products[s.kind].hint+'」。':'这一处已经是这样了，我保留了原稿。'):quickFallback(choices,text);
   const answer=plainText(reply?.edit&&!result.length&&/改好|改成了|已经|我把|好了|已将/.test(reply.reply)?fallback:reply?.reply||fallback);
   const needsNote=!result.length&&!documentRequest;
   line('assistant',answer,{ids:result.map(a=>a.id),meta:reply?'AI 建议'+(needsNote?' · 未改稿':''):'本地建议',note:needsNote,spec:documentRequest?s.id:null});
   if(!state.sheets.length)showNote(answer);
   renderLog();save();
 };
 consult(text,s,answerWith,{shortcut,edit:!!localEdit?.summary,sketch:!isQuestion(text)});
}
function arrangeIfNew(list){
 if(list.length&&list.every(s=>s.version===1)&&!state.lines.some(l=>l.ids?.length))arrangeFirst(list);
}
for(const box of [$('#workspace'),$('.tray')])inkFrame(box,{twice:true});
inkFrame($('#briefForm'),{gap:2,corner:13,shake:2.5});inkFrame($('#chatForm'),{gap:2,corner:13,shake:2.5});
splitter($('#split'));
// 面板高度变了，仍停在最新一句
for(const box of [log,$('.welcome')]){
 let latest=true;
 box.addEventListener('scroll',()=>{latest=box.scrollHeight-box.scrollTop-box.clientHeight<60},{passive:true});
 new ResizeObserver(()=>{if(latest)box.scrollTop=box.scrollHeight}).observe(box);
}
bind(idea,briefText);bind(words,discuss);
setStyle(styleFromURL());

if(personal)$('#network-detail').textContent='发送后，模型会收到文字、已选材料名称、当前草图参数和最近几句对话。请避免输入个人信息。';
connect();
changeView(state.phase);
window.addEventListener('pageshow',e=>{
 if(e.persisted){
   if(!switching)state=restore();
   changeView(state.phase);connect();
 }
});
window.addEventListener('pagehide',()=>{cancelRequest();save()});
isNarrow.addEventListener('change',()=>{if(state.phase==='counter'&&!busy)counter()});
