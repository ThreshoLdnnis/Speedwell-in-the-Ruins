// 工作台 D 版：聊想法、看草图、看成品，在同一张纸上依次发生。
// Creator: Yaobii <github.com/yaobii-lab>
import {designs,questions,answer} from './d-brain.js';
import {products,imageFor} from '/make/kit.js';
import {button,element,img} from '/make/board.js';
const $=s=>document.querySelector(s);
const pieces=Object.fromEntries([...document.querySelectorAll('.piece')].map(p=>[p.dataset.id,p]));
const field=$('textarea'),dialog=$('dialog'),key='speedwell.study.d1';
const things=[
 ['headphone','旧耳机','2%','-3svh','11vw','-14deg'],['base','水磨石底座','13%','1svh','10vw','3deg'],
 ['moss','苔藓','77%','-1svh','9vw','-4deg'],['box','木盒','86%','-2svh','12.5vw','5deg']
];
const fresh=()=>({stage:'idea',focus:'old',kind:'lamp',step:'start',messages:[
 {text:'这副耳机坏了，能做点什么？',user:true},
 {text:'你带的水磨石正好能做底座。\n把头梁做成灯臂，怎么样？'}]});
let state=fresh();
try{state=JSON.parse(sessionStorage.getItem(key))||state}catch{}
const asked=new URLSearchParams(location.search).get('s');
if(asked==='idea')state=fresh();
if(asked==='sketch')Object.assign(state,{stage:'sketch',focus:'sketch'});
if(asked==='look')Object.assign(state,{stage:'look',focus:products[state.kind].model?'model':'photo'});
let model,loading=false,open=false;

async function load(){
 if(loading)return;loading=true;
 try{model=(await import('./model.js')).mountLamp($('canvas'));layout()}
 catch{const still=img(imageFor('lamp'),'耳语灯');$('canvas').replaceWith(still)}
}
// 走到哪一步，桌上才有哪一步的东西。
function onTable(){
 if(state.stage==='idea')return ['old'];
 if(state.stage==='sketch')return ['old','sketch'];
 return products[state.kind].model?['sketch','model','photo']:['sketch','photo'];
}
function layout(){
 const here=onTable();
 if(!here.includes(state.focus))state.focus=here.at(-1);
 const sides=['left','right'];
 for(const [id,p] of Object.entries(pieces)){
  p.dataset.at=!here.includes(id)?'off':id===state.focus?'center':sides.shift();
 }
 $('sw-stem').setAttribute('step',{idea:2,sketch:3,look:4}[state.stage]);
 $('h1').textContent=state.stage==='idea'?'旧耳机':products[state.kind].name;
 const next=$('#next');
 const spin=state.focus==='model'&&model;
 next.hidden=state.stage==='look'&&!spin;
 next.textContent=state.stage==='idea'?'画张草图 ↗':state.stage==='sketch'?'看做出来的样子 ↗':open?'合起来':'拆开看看';
 // 耳机已经在桌上时，页底不再放一副。
 $('#pile [data-id=headphone]').hidden=here.includes('old');
 if(here.includes('model'))load();
}
function say(node,text){node.textContent=text;node.classList.remove('fresh');void node.offsetWidth;node.classList.add('fresh')}
function render(){
 const {kind,step,messages}=state;
 pieces.sketch.querySelector('img').src=kind+'.svg';
 pieces.photo.querySelector('img').src=imageFor(kind);
 $('#face').src='/designers/icons/'+designs[kind].agent+'.svg#active';
 $('#face').alt=designs[kind].role;
 say($('#note'),messages.findLast(m=>!m.user).text);
 say($('#mine'),messages.findLast(m=>m.user).text);
 $('#ideas').replaceChildren(...questions[step].map(t=>button(t,()=>send(t))));
 layout();save();
}
function save(){sessionStorage.setItem(key,JSON.stringify(state))}
function send(text){
 const t=text.trim();if(!t)return;
 const reply=answer(t,state);
 const changed=reply.kind!==state.kind;
 state.messages.push({text:t,user:true},{text:reply.text});
 state.kind=reply.kind;state.step=reply.step;
 if(reply.sketch&&(changed||state.stage==='idea')){state.stage='sketch';state.focus='sketch'}
 if(open&&changed){open=false;model?.spread(false)}
 field.value='';grow();render();
}
function grow(){field.style.height='auto';field.style.height=field.scrollHeight+'px';$('#send').disabled=!field.value.trim()}
$('#next').onclick=()=>{
 if(state.stage==='idea'){state.stage='sketch';state.focus='sketch'}
 else if(state.stage==='sketch'){state.stage='look';state.focus=products[state.kind].model?'model':'photo'}
 else{open=!open;model.spread(open)}
 layout();save();
};
for(const [id,p] of Object.entries(pieces)){
 (id==='model'?p.querySelector('.call'):p).onclick=()=>{state.focus=id;layout();save()};
}
for(const [id,name,l,b,w,r] of things){
 const b1=button('',()=>send('这个'+name+'能怎么用？'));
 b1.dataset.id=id;b1.setAttribute('aria-label','问问'+name+'怎么用');
 b1.style.cssText=`--l:${l};--b:${b};--w:${w};--r:${r}`;
 b1.append(img('/box/objects/'+id+'.webp',name),element('span',name));$('#pile').append(b1);
}
field.oninput=grow;
field.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();send(field.value)}};
$('form').onsubmit=e=>{e.preventDefault();send(field.value)};
$('#past').onclick=()=>{$('#log').replaceChildren(...state.messages.map(m=>element('p',m.text,m.user?'user':'')));dialog.showModal()};
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
$('#again').onclick=()=>{state=fresh();if(open){open=false;model?.spread(false)}dialog.close();render()};
grow();render();
