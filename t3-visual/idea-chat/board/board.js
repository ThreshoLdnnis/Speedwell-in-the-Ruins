// 工作台：左边对话，右边一张画布。一行是一个方案，从左到右是草图、效果图、3D。
// Creator: Yaobii <github.com/yaobii-lab>
import {questions,answer} from './brain.js';
import {products,designers,imageFor} from '/make/kit.js';
import {defaults,revise} from '/make/edits.js';
import {study,sketchURL} from '/make/art.js';
const $=s=>document.querySelector(s);
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const icon=id=>`<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const pic=(src,alt='',cls)=>{const i=new Image();i.src=src;i.alt=alt;i.draggable=false;if(cls)i.className=cls;return i};
const board=$('#board'),world=$('#world'),field=$('textarea'),log=$('#log');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

const TYPE={items:'旧物',sketch:'草图',photo:'效果图',model:'3D'},COL={items:0,sketch:1,photo:2,model:3};
const W=280,STEP_X=356,STEP_Y=372;
const STAFF={lamp:'guang',moss:'sen',speaker:'fang'};
const THINGS=[['headphone','旧耳机'],['base','水磨石底座'],['moss','苔藓'],['box','木盒']];
const IDEAS={
 lamp:[['米白灯罩',{shell:'#f4ead5'}],['纸灯罩',{paper:true}],['墨绿灯罩，大旋钮',{shell:'#28654e',dial:1.45}],['灯头压低',{tilt:30,drop:22}],['深蓝灯罩',{shell:'#24468e'}],['酒红灯罩',{shell:'#9f3043'}]],
 moss:[['加粉色小花',{bloom:'#f5aabc'}],['米白盆',{shell:'#f4ead5'}],['去掉头梁',{handle:false}]],
 speaker:[['深蓝箱体',{shell:'#24468e'}],['加音量旋钮',{dial:1}],['去掉提手',{handle:false}]]
};
const DOING={sketch:'正在画草图',photo:'正在出效果图',model:'正在拼 3D'};
const FAILED={sketch:'草图没画出来',photo:'效果图没画出来',model:'3D 没拼出来'};

/* ---------- 稿子 ---------- */
let nodes=[],picked=new Set(),lines=0,uid=0,ideaAt={};
const find=id=>nodes.find(n=>n.id===id);
const nameOf=n=>n.type==='items'?'带来的旧物':products[n.kind].name+' '+n.line;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const plain=n=>same(n.options,defaults[n.kind]);
const source=n=>n.type==='sketch'?sketchURL(n):n.type==='photo'?n.url:n.type==='model'?n.still:null;
function add(data){
 const n={id:++uid,status:'queued',x:COL[data.type]*STEP_X,y:(data.line?data.line-1:0)*STEP_Y,...data};
 const box=el('div','node');box.dataset.id=n.id;box.dataset.type=n.type;
 const title=el('button','title');title.innerHTML=icon(n.type);
 title.append(el('span','',n.type==='items'?nameOf(n):nameOf(n)));if(n.note)title.append(el('em','',n.note));
 title.setAttribute('aria-label',nameOf(n)+' '+TYPE[n.type]);
 title.onfocus=()=>{if(title.matches(':focus-visible'))pick([n.id])};
 box.append(title,el('div','paper'));n.el=box;n.paper=box.lastChild;
 nodes.push(n);$('#nodes').append(box);place(n);return n;
}
function place(n){n.el.style.left=n.x+'px';n.el.style.top=n.y+'px';wires()}
function wires(){
 $('#links').replaceChildren(...nodes.filter(n=>n.from&&find(n.from)).map(n=>{
  const a=find(n.from),p=document.createElementNS('http://www.w3.org/2000/svg','path');
  const x1=a.x+W+8,y1=a.y+W/2,x2=n.x-8,y2=n.y+W/2,m=(x1+x2)/2;
  if(a.type===n.type){const x=a.x-18;p.setAttribute('d',`M${a.x-8} ${y1}H${x}V${y2}H${n.x-8}`)}
  else p.setAttribute('d',`M${x1} ${y1}H${m}V${y2}H${x2}`);
  return p;
 }));
}
function settle(n,status){
 n.status=status;n.el.dataset.status=status;
 n.paper.querySelector('.state')?.remove();
 if(status!=='ready')n.paper.append(stateBar(n));
 jobRows(n);actions();busy();
}
function stateBar(n){
 const bar=el('div','state'),text=el('span');bar.append(text);
 const act=(label,go)=>{const b=el('button','',label);b.onclick=e=>{e.stopPropagation();go()};bar.append(b)};
 if(n.status==='queued'){text.textContent='排队中';act('取消',()=>remove([n.id]))}
 if(n.status==='making'){text.textContent=DOING[n.type]+'…';act('停止',()=>halt(n))}
 if(n.status==='stopped'){text.textContent='已停止';act('继续',()=>make(n))}
 if(n.status==='failed'){text.textContent=FAILED[n.type];act('重试',()=>make(n))}
 return bar;
}

/* ---------- 生成：一位设计师，一次画一张 ---------- */
let queue=[],working=null;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function make(n){settle(n,'queued');ghost(n);queue.push(n);next()}
function ghost(n){
 const from=find(n.from),src=from&&source(from);
 n.paper.querySelectorAll(':scope>:not(.state)').forEach(x=>x.remove());
 if(src)n.paper.prepend(pic(src,'','ghost'+(from.type==='sketch'?' line':'')));
}
async function next(){
 if(working||!queue.length)return;
 const n=working=queue.shift(),run=n.run=Symbol();
 const alive=()=>n.run===run&&nodes.includes(n);
 n.since=Date.now();settle(n,'making');visit(n);
 const spoil=$('#fail').checked;$('#fail').checked=false;
 try{
  const work={sketch:drawSketch,photo:develop,model:assemble}[n.type];
  if(spoil){await sleep(1900);if(alive())throw Error('demo')}
  else await work(n,alive);
  if(alive())settle(n,'ready');
 }catch(e){if(alive()){if(e.message!=='demo')console.warn(e);ghost(n);settle(n,'failed')}}
 if(working===n){working=null;busy();next()}
}
function halt(n){n.run=null;ghost(n);settle(n,'stopped');if(working===n){working=null;busy();next()}}
async function drawSketch(n,alive){
 n.paper.querySelector('.ghost')?.remove();
 const holder=el('div');holder.innerHTML=study(n);const svg=holder.firstChild;
 const shapes=[...svg.querySelectorAll('path,circle,ellipse,rect,line,polyline')].filter(s=>!s.closest('defs,pattern'));
 const total=2600;
 shapes.forEach((s,i)=>{
  s.setAttribute('pathLength',1);s.classList.add('stroke','fill');
  const w=i/shapes.length*total;
  s.style.setProperty('--w',w+'ms');s.style.setProperty('--f',w+260+'ms');s.style.setProperty('--d','420ms');
  // 一个形状同时有描线和上色两段动画
  s.style.animation=calm?'none':`draw 420ms ease-in-out ${w}ms forwards, ink .45s ease-out ${w+240}ms forwards`;
 });
 if(!calm)svg.classList.add('live');
 n.paper.prepend(svg);
 await sleep(calm?300:total+750);
 if(!alive())return;
 svg.replaceWith(pic(sketchURL(n),nameOf(n)+' 草图','line'));
}
async function develop(n,alive){
 if(!n.url)n.url=plain(n)?imageFor(n.kind):(await three()).lamp(n.options,undefined,false).canvas.toDataURL('image/webp',.94);
 const photo=pic(n.url,nameOf(n)+' 效果图');await photo.decode();await sleep(700);
 if(!alive())return;
 n.paper.querySelector('.ghost')?.classList.add('leaving');
 photo.className='develop';const tone=el('div','tone');
 n.paper.insertBefore(photo,n.paper.querySelector('.state'));photo.after(tone);
 await sleep(calm?200:4000);
 if(!alive())return;
 photo.className='';tone.remove();n.paper.querySelector('.ghost')?.remove();
}
const three=()=>import('./lamp3d.js');
async function assemble(n,alive){
 const {lamp}=await three();await sleep(500);if(!alive())return;
 const canvas=el('canvas');canvas.setAttribute('aria-label','拖动旋转'+nameOf(n));
 n.view?.dispose();n.view=lamp(n.options,canvas);n.view.draw(1);n.open=false;
 n.paper.querySelector('.ghost')?.remove();n.paper.prepend(canvas);
 await sleep(1300);if(!alive())return;
 n.view.spread(0,1500);await sleep(1600);if(!alive())return;
 n.still=canvas.toDataURL('image/webp',.8);
}

/* ---------- 从一稿往下做 ---------- */
const ready=id=>{const n=find(id);return n?.status==='ready'?n:null};
function free(line,type){return !nodes.some(n=>n.line===line&&n.type===type)}
const can=(n,type)=>COL[type]===COL[n.type]+1&&n.type!=='items'&&free(n.line,type);
// 改过样子的苔藓盆和音箱还没有对应素材
const blocked=(n,type)=>n.kind!=='lamp'&&(type==='model'||!plain(n));
function forward(list,type){
 const made=list.filter(n=>can(n,type)&&!blocked(n,type)).map(n=>add({type,kind:n.kind,options:n.options,note:n.note,line:n.line,from:n.id}));
 start(made);return made;
}
function branch(n,note,options){return add({type:n.type,kind:n.kind,options:{...n.options,...options},note,line:++lines,from:n.id})}
function variants(n){
 const all=IDEAS[n.kind],at=ideaAt[n.kind]||0;ideaAt[n.kind]=at+3;
 const made=[0,1,2].map(i=>all[(at+i)%all.length]).map(([note,o])=>branch(n,note,o));
 start(made);return made;
}
function fresh(kind){
 const made=[add({type:'sketch',kind,options:{...defaults[kind]},line:++lines,from:nodes.find(n=>n.type==='items')?.id})];
 start(made);return made;
}
function start(list){
 if(!list.length)return;
 list.forEach(make);pick(list.length===1?[list[0].id]:[]);reveal(list);
}
function remove(ids){
 const gone=nodes.filter(n=>ids.includes(n.id)&&n.type!=='items');if(!gone.length)return;
 for(const n of gone){n.was=n.status;n.run=null;n.el.remove();if(working===n)working=null}
 nodes=nodes.filter(n=>!gone.includes(n));queue=queue.filter(n=>!gone.includes(n));
 pick([]);wires();busy();next();
 const t=$('#toast');t.firstElementChild.textContent='已删除 '+gone.length+' 张';t.hidden=false;
 clearTimeout(t.timer);t.timer=setTimeout(()=>t.hidden=true,6000);
 t.lastElementChild.onclick=()=>{
  for(const n of gone){nodes.push(n);$('#nodes').append(n.el);if(n.was!=='ready'){ghost(n);settle(n,'stopped')}}
  wires();pick(gone.map(n=>n.id));t.hidden=true;
 };
}

/* ---------- 选中和工具条 ---------- */
function pick(ids){
 picked=new Set(ids);
 for(const n of nodes)n.el.classList.toggle('on',picked.has(n.id));
 const list=chosen();
 $('#refs').replaceChildren(...list.filter(n=>n.type!=='items').map(n=>{
  const b=el('button');b.innerHTML=icon(n.type);b.append(nameOf(n));b.insertAdjacentHTML('beforeend',icon('x'));
  b.setAttribute('aria-label','不再针对'+nameOf(n));b.onclick=()=>pick([...picked].filter(i=>i!==n.id));return b;
 }));
 const target=list.filter(n=>n.type!=='items');
 field.placeholder=target.length?'想怎么改？比如灯罩换成米白…':'说说你的想法…';
 if(target.length)speaker(target[0].kind);
 actions();
}
const chosen=()=>nodes.filter(n=>picked.has(n.id));
function actions(){
 const bar=$('#actions'),list=chosen(),ok=list.filter(n=>n.status==='ready');
 bar.replaceChildren();bar.hidden=!list.length||Boolean(drag);
 if(!list.length)return;
 const put=(label,go,{cls,ic,off,tip}={})=>{const b=el('button',cls);if(ic)b.innerHTML=icon(ic);b.append(ic&&!label?'':label);if(!label)b.setAttribute('aria-label',tip);if(tip)b.title=tip;b.disabled=Boolean(off);b.onclick=go;bar.append(b)};
 if(list.length===1&&list[0].type==='items'){put('画一张草图',()=>fresh('lamp'),{cls:'main',ic:'sketch'});return tie()}
 for(const [from,to,label] of [['sketch','photo','出效果图'],['photo','model','生成 3D']]){
  const from_=ok.filter(n=>n.type===from&&can(n,to));
  if(!from_.length)continue;
  const go=from_.filter(n=>!blocked(n,to));
  put(label+(from_.length>1?` ${go.length} 张`:''),()=>forward(go,to),{cls:go.length?'main':'',ic:to,off:!go.length,tip:go.length?'':'这件还没有素材'});
 }
 if(ok.length===1){
  const n=ok[0];
  if(n.type==='model'){
   put(n.open?'合上':'拆开',()=>{n.open=!n.open;n.view.spread(+n.open);actions()},{cls:'main',ic:'model'});
   put('复位视角',()=>n.view.reset());
  }
  if(n.kind==='lamp'||n.type==='sketch')put('出 3 个变体',()=>variants(n),{ic:'variants'});
 }
 put('',()=>remove([...picked]),{ic:'trash',tip:'删除'});
 tie();
}
// 工具条贴在选中稿子的下沿，字号不随画布缩放
function tie(){
 const bar=$('#actions');if(bar.hidden)return;
 const list=chosen(),l=Math.min(...list.map(n=>n.x)),r=Math.max(...list.map(n=>n.x+W)),b=Math.max(...list.map(n=>n.y+W));
 const w=bar.offsetWidth,x=cam.x+(l+r)/2*cam.z-w/2,y=cam.y+b*cam.z+10;
 bar.style.transform=`translate(${Math.round(Math.max(8,Math.min(board.clientWidth-w-8,x)))}px,${Math.round(Math.max(8,Math.min(board.clientHeight-112,y)))}px)`;
}

/* ---------- 画布 ---------- */
const cam={x:0,y:0,z:1};let mode='move',space=false,drag=null,glide;
function paint(){
 world.style.transform=`translate(${cam.x}px,${cam.y}px) scale(${cam.z})`;
 world.style.setProperty('--inv',1/cam.z);$('#pct').textContent=Math.round(cam.z*100)+'%';tie();visit();
}
function look(to){
 cancelAnimationFrame(glide);const from={...cam},t0=performance.now();
 if(calm||document.hidden){Object.assign(cam,to);return paint()}
 const go=t=>{const u=Math.min(1,Math.max(0,(t-t0)/380)),e=1-(1-u)**3;for(const k of 'xyz')cam[k]=from[k]+(to[k]-from[k])*e;paint();if(u<1)glide=requestAnimationFrame(go)};
 glide=requestAnimationFrame(go);
}
function frame(list,max=1){
 if(!list.length)return;
 const l=Math.min(...list.map(n=>n.x))-30,t=Math.min(...list.map(n=>n.y))-46,r=Math.max(...list.map(n=>n.x+W))+30,b=Math.max(...list.map(n=>n.y+W))+30;
 const w=board.clientWidth-32,h=board.clientHeight-96,z=Math.max(.12,Math.min(max,w/(r-l),h/(b-t)));
 return {z,x:16+(w-(l+r)*z)/2,y:16+(h-(t+b)*z)/2};
}
// 新稿子不在视野里时才移动画布，尽量让来源也留在画面上
function reveal(list){
 const out=list.some(n=>{const x=cam.x+n.x*cam.z,y=cam.y+n.y*cam.z,s=W*cam.z;return x<10||y<34||x+s>board.clientWidth-10||y+s>board.clientHeight-70});
 if(out)look(frame([...list,...list.map(n=>find(n.from)).filter(Boolean)],Math.max(cam.z,.6)));
}
function zoom(k,x=board.clientWidth/2,y=board.clientHeight/2){
 cancelAnimationFrame(glide);const z=Math.max(.12,Math.min(3,cam.z*k));
 cam.x=x-(x-cam.x)*z/cam.z;cam.y=y-(y-cam.y)*z/cam.z;cam.z=z;paint();
}
function setMode(m){mode=m;$('#move').setAttribute('aria-pressed',m==='move');$('#hand').setAttribute('aria-pressed',m==='hand');board.classList.toggle('pan',m==='hand'||space)}
$('#move').onclick=()=>setMode('move');$('#hand').onclick=()=>setMode('hand');
$('#in').onclick=()=>zoom(1.25);$('#out').onclick=()=>zoom(.8);$('#pct').onclick=()=>zoom(1/cam.z);$('#fit').onclick=()=>look(frame(nodes));
board.addEventListener('wheel',e=>{
 e.preventDefault();const b=board.getBoundingClientRect();
 if(e.ctrlKey||e.metaKey)zoom(Math.exp(-e.deltaY*(e.deltaMode?.05:.01)),e.clientX-b.left,e.clientY-b.top);
 else{cancelAnimationFrame(glide);cam.x-=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX;cam.y-=e.shiftKey&&!e.deltaX?0:e.deltaY;paint()}
},{passive:false});
board.addEventListener('pointerdown',e=>{
 if(e.target.closest('.tools,#actions,.state button,#toast')||!e.isPrimary)return;
 const pan=mode==='hand'||space||e.button===1;if(e.button&&!pan)return;
 const box=e.target.closest('.node'),id=box&&+box.dataset.id,b=board.getBoundingClientRect();
 if(!pan&&id){
  if(e.shiftKey)pick(picked.has(id)?[...picked].filter(i=>i!==id):[...picked,id]);
  else if(!picked.has(id))pick([id]);
  if(e.target.matches('canvas'))return; // 3D 里拖动是旋转，拖标题才是移动
 }
 if(!pan&&!id&&!e.shiftKey)pick([]);
 document.activeElement?.blur?.();e.preventDefault();board.setPointerCapture(e.pointerId);
 drag={kind:pan?'pan':id?'node':'box',x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,bx:e.clientX-b.left,by:e.clientY-b.top,at:chosen().map(n=>[n,n.x,n.y]),keep:[...picked]};
 if(pan)board.classList.add('panning');
},true);
board.addEventListener('pointermove',e=>{
 if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moved&&Math.hypot(dx,dy)<3)return;drag.moved=true;
 if(drag.kind==='pan'){cam.x=drag.cx+dx;cam.y=drag.cy+dy;paint()}
 if(drag.kind==='node'){$('#actions').hidden=true;for(const [n,x,y] of drag.at){n.x=x+dx/cam.z;n.y=y+dy/cam.z;place(n)}}
 if(drag.kind==='box'){
  const x=Math.min(drag.bx,drag.bx+dx),y=Math.min(drag.by,drag.by+dy),w=Math.abs(dx),h=Math.abs(dy),m=$('#marquee');
  m.hidden=false;Object.assign(m.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  const hit=nodes.filter(n=>{const a=cam.x+n.x*cam.z,b=cam.y+n.y*cam.z,s=W*cam.z;return a<x+w&&a+s>x&&b<y+h&&b+s>y}).map(n=>n.id);
  pick([...new Set([...drag.keep,...hit])]);
 }
});
const drop=()=>{if(!drag)return;drag=null;$('#marquee').hidden=true;board.classList.remove('panning');actions();visit()};
board.addEventListener('pointerup',drop);board.addEventListener('pointercancel',drop);
addEventListener('keydown',e=>{
 if(e.target.matches('textarea,input'))return;
 if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();space=true;setMode(mode)}
 if(e.shiftKey&&e.code==='Digit1')look(frame(nodes));
 if(e.shiftKey&&e.code==='Digit2'&&picked.size)look(frame(chosen(),2));
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 const go={v:()=>setMode('move'),h:()=>setMode('hand'),'=':()=>zoom(1.25),'+':()=>zoom(1.25),'-':()=>zoom(.8),escape:()=>pick([]),delete:()=>remove([...picked]),backspace:()=>remove([...picked])}[e.key.toLowerCase()];
 if(go){e.preventDefault();go()}
});
addEventListener('keyup',e=>{if(e.code==='Space'){space=false;setMode(mode)}});
new ResizeObserver(()=>{tie();visit()}).observe(board);

/* ---------- 设计师 ---------- */
let who='guang',spot=null;
function speaker(kind){
 who=STAFF[kind]||who;const color={guang:'#b5502a',sen:'#4d7a3c',fang:'#3565a8'}[who];
 $('.who img').src='/designers/icons/'+who+'.svg#active';$('.who strong').textContent=designers[who][0];
 $('#cursor span').textContent=designers[who][0];$('#cursor').style.setProperty('--c',color);
}
function visit(n){
 if(n)spot=n;
 const c=$('#cursor');if(!spot||!nodes.includes(spot)){c.hidden=true;return}
 c.hidden=false;const now=spot.status==='making';
 c.style.transitionDuration=n?'.7s':'0s';
 c.style.transform=`translate(${cam.x+(spot.x+(now?W*.66:W*.92))*cam.z}px,${cam.y+(spot.y+(now?W*.5:W*.86))*cam.z}px)`;
}
function busy(){
 const left=queue.length+(working?1:0);
 $('#doing').textContent=talking==='think'?'正在看你的想法…':working?DOING[working.type]+(left>1?`，还有 ${left-1} 张`:'')+'…':'';
 $('sw-stem')?.setAttribute('step',nodes.some(n=>n.type==='model'&&n.status==='ready')?4:nodes.some(n=>n.type==='sketch')?3:2);
}
setInterval(()=>{
 if(!working)return;const s=Math.round((Date.now()-working.since)/1000);
 if(s<2)return;const t=working.el.querySelector('.state span');if(t)t.textContent=DOING[working.type]+`… ${s} 秒`;
},500);

/* ---------- 对话 ---------- */
let talking='',turn=0,step='start',kind='lamp';
const bottom=()=>{log.scrollTop=log.scrollHeight};
function bubble(text,user,refs=[]){
 const m=el('div','msg'+(user?' user':''));
 if(refs.length)m.append(el('small','',refs.map(nameOf).join('、')));
 m.append(el('p','',text));log.append(m);bottom();return m;
}
function jobs(m,made){
 if(!made?.length)return;const list=el('div','jobs');
 for(const n of made){
  const b=el('button','job');b.dataset.job=n.id;b.innerHTML=icon(n.type);
  b.append(el('span','',nameOf(n)+' '+TYPE[n.type]+(n.note?'，'+n.note:'')),el('small'));
  b.onclick=()=>{if(nodes.includes(n)){pick([n.id]);look(frame([n],1.2))}};list.append(b);
 }
 m.append(list);made.forEach(jobRows);bottom();
}
function jobRows(n){
 for(const b of document.querySelectorAll(`[data-job="${n.id}"]`)){
  b.dataset.status=n.status;b.lastChild.textContent={queued:'排队中',making:'正在画…',ready:'',stopped:'已停止',failed:'没画成'}[n.status];
 }
}
const PICTURED={试试耳语灯:'lamp',想养苔藓:'moss',做个小音箱:'speaker'};
function choices(list){
 $('#choices').replaceChildren(...list.map(t=>{
  const b=el('button');const p=PICTURED[t];if(p)b.append(pic(sketchURL({kind:p,options:defaults[p]})));
  b.append(el('span','',t));b.insertAdjacentHTML('beforeend',icon('go'));b.onclick=()=>send(t);return b;
 }));bottom();
}
const clean=t=>t.replace(/\n/g,'');
// 先决定怎么回，再说话，说完才动手画
function respond(text,refs){
 // 选中的那张还没画好，就照它的来源改
 let n=refs[0];while(n&&n.status!=='ready')n=find(n.from);
 if(n?.type==='items')n=null;
 if(n){
  kind=n.kind;
  if(/变体|几个|几种|多出|再来/.test(text)&&(n.kind==='lamp'||n.type==='sketch'))return {say:'好，从这一稿再出三个，颜色和细节各换一样。',go:()=>variants(n)};
  if(/3d|三维|立体/i.test(text)){
   if(n.type==='photo'&&can(n,'model')&&!blocked(n,'model'))return {say:'好，照这张效果图拼 3D。',go:()=>forward([n],'model')};
   if(n.type==='sketch')return {say:'先出一张效果图，颜色和材质定了再拼 3D。',go:()=>can(n,'photo')&&!blocked(n,'photo')?forward([n],'photo'):[]};
  }
  if(/效果图|上色|真实/.test(text)&&can(n,'photo')&&!blocked(n,'photo'))return {say:'好，照这张草图出效果图。',go:()=>forward([n],'photo')};
  const r=revise({kind:n.kind,options:n.options},text);
  if(r.summary&&!same(r.options,n.options)&&(n.kind==='lamp'||n.type==='sketch'))
   return {say:`好，${r.summary}。我另画一张，原来的留着对比。`,go:()=>{const made=[branch(n,r.summary,r.options)];start(made);return made}};
 }
 if(/画出来看看/.test(text)){step='read';return {say:'好，先画一张草图。灯头用耳罩，灯臂用头梁。',go:()=>fresh('lamp')}}
 const r=answer(text,{kind,step});step=r.step;kind=r.kind;
 const had=nodes.find(x=>x.type==='sketch'&&x.kind===r.kind);
 return {say:clean(r.text),go:()=>!r.sketch?[]:had?(pick([had.id]),reveal([had]),[]):fresh(r.kind)};
}
async function send(text){
 const t=text.trim();if(!t||talking)return;
 const id=++turn,refs=chosen().filter(n=>n.type!=='items'),before=[...$('#choices').children];
 bubble(t,true,refs);field.value='';choices([]);
 state('think');const m=bubble('',false);m.firstChild.className='wait';m.firstChild.textContent='正在想';
 await sleep(1200);if(id!==turn)return;
 const plan=respond(t,refs);speaker(kind);state('say');
 m.firstChild.className='';m.classList.add('typing');m.firstChild.textContent='';
 m.undo=before;
 for(const c of plan.say){m.firstChild.textContent+=c;bottom();await sleep(calm?0:34);if(id!==turn)return}
 m.classList.remove('typing');state('');
 jobs(m,plan.go());choices(step==='start'?OPENING:questions[step]);
}
function stop(){
 turn++;const m=log.lastElementChild;m.classList.remove('typing');
 if(m.firstChild.className==='wait'){m.firstChild.remove()}
 m.append(el('span','halt','已停止回复'));state('');choices(questions[step]===questions.start?OPENING:questions[step]);
}
function state(s){talking=s;grow();busy()}
function grow(){
 field.style.height='auto';field.style.height=field.scrollHeight+'px';
 const b=$('#send');b.innerHTML=icon(talking?'stop':'send');b.setAttribute('aria-label',talking?'停止回复':'发送');b.classList.toggle('idle',!talking&&!field.value.trim());
}
field.oninput=grow;
field.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();send(field.value)}};
$('form').onsubmit=e=>{e.preventDefault();talking?stop():field.value.trim()?send(field.value):field.focus()};

/* ---------- 开场 ---------- */
const OPENING=['好，画出来看看','不想接电','看看其他做法'];
function reset(full){
 turn++;talking='';queue=[];working=null;spot=null;picked.clear();lines=0;ideaAt={};step='start';kind='lamp';
 nodes.forEach(n=>{n.run=null;n.view?.dispose()});nodes=[];$('#nodes').replaceChildren();log.replaceChildren();
 const old=add({type:'items'});old.status='ready';old.el.dataset.status='ready';
 for(const [id,name] of THINGS){const t=el('div','thing');t.append(pic('/box/objects/'+id+'.webp',name),name);old.paper.append(t)}
 speaker('lamp');
 bubble('这副耳机坏了，能做点什么？',true);
 bubble('你带的水磨石正好能做底座。把头梁做成灯臂，怎么样？');
 if(full)sample(old);else{choices(OPENING);Object.assign(cam,frame([old,{x:STEP_X,y:0}]));spot=old}
 if(!picked.size)pick([]);paint();wires();busy();grow();actions();
}
// 直接看到铺开的样子
async function sample(old){
 step='read';const o=defaults.lamp;
 const put=(type,line,options,note,from)=>{const n=add({type,kind:'lamp',line,options,note,from:from?.id});lines=Math.max(lines,line);return n};
 const s1=put('sketch',1,{...o},'',old),s2=put('sketch',2,{...o,shell:'#f4ead5'},'米白灯罩',s1),s3=put('sketch',3,{...o,shell:'#28654e',dial:1.45},'墨绿灯罩，大旋钮',s1);
 const p1=put('photo',1,s1.options,'',s1),p2=put('photo',2,s2.options,s2.note,s2),m1=put('model',1,s1.options,'',p1);
 ideaAt.lamp=3;
 bubble('好呀，我想放在床头，睡前看看书。',true);
 bubble('画了三稿。米白的那张光更柔，放床头合适。耳机上还有什么想留住的吗？');
 choices(questions.read);Object.assign(cam,frame(nodes));spot=p2;
 const done=n=>{n.status='ready';n.el.dataset.status='ready'};
 for(const n of [s1,s2,s3]){n.paper.append(pic(sketchURL(n),nameOf(n)+' 草图','line'));done(n)}
 p1.url=imageFor('lamp');p1.paper.append(pic(p1.url,nameOf(p1)+' 效果图'));done(p1);
 pick([p2.id]);
 try{
  const {lamp}=await three();
  p2.url=lamp(p2.options,undefined,false).canvas.toDataURL('image/webp',.94);p2.paper.append(pic(p2.url,nameOf(p2)+' 效果图'));done(p2);
  const c=el('canvas');m1.view=lamp(m1.options,c);m1.paper.append(c);m1.still=c.toDataURL('image/webp',.8);done(m1);
 }catch(e){console.warn(e);for(const n of [p2,m1])settle(n,'failed')}
 actions();busy();
}
$('#restart').onclick=()=>reset(false);
function skin(s){document.body.dataset.skin=s;document.querySelectorAll('[data-skin]:is(button)').forEach(b=>b.setAttribute('aria-pressed',b.dataset.skin===s));const u=new URL(location);u.searchParams.set('v',s);history.replaceState(null,'',u)}
document.querySelectorAll('button[data-skin]').forEach(b=>b.onclick=()=>skin(b.dataset.skin));
const q=new URLSearchParams(location.search);
skin(['paper','box','home'].includes(q.get('v'))?q.get('v'):'paper');setMode('move');reset(!q.has('new'));
