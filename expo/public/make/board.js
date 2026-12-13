import {products,nameFor,imageFor} from './kit.js';
import {defaults} from './edits.js';
import {netChange} from './recipe-code.js';
import {sketchURL,study} from './art.js';
import {stroke} from './ink.js';
const $=s=>document.querySelector(s);

// 一稿一行，每三行换一列，都落在点阵上。已有的不挪动。
const GRID=20,ROW=380,COLUMN=980;
const spot=i=>[Math.floor(i/3)*COLUMN,i%3*ROW];
export function shelf(sheets){
 for(let i=0;;i++){
   const [x,y]=spot(i);
   if(!sheets.some(s=>Math.abs(s.x-x)<COLUMN-60&&Math.abs(s.y-y)<ROW-40))return [x,y];
 }
}
export const shelve=list=>list.forEach((s,i)=>{[s.x,s.y]=spot(i)});
export const title=s=>nameFor(s.kind)+' v'+s.version;
export function element(tag,text,cls){
  const el=document.createElement(tag);
  if(text!=null)el.textContent=text;
  if(cls)el.className=cls;
  return el;
}
export function img(src,alt=''){
  const el=new Image();el.src=src;el.alt=alt;el.draggable=false;return el;
}
export function button(text,action,cls){
 const el=element('button',text,cls);
 el.type='button';el.onclick=action;
 return el;
}
export function addDrawing(state,kind,from,edit){
 const {sheets}=state;
 const branch=sheets.filter(s=>s.kind===kind);
 const s={id:sheets.length,kind,parent:from?.id??null,version:branch.length+1,agent:state.agent,limit:state.limit,
   options:{...(edit?.options||defaults[kind])},summary:edit?.summary||'',
   changes:{...from?.changes,...edit?.changes}};
 if(from?.sharedStock?.length)s.sharedStock=[...from.sharedStock];
 for(const key of Object.keys(s.changes)){
   if(s.options[key]===defaults[kind][key])delete s.changes[key];
   else s.changes[key]=netChange(kind,key,s.options[key]);
 }
 const [x,y]=shelf(sheets);
 s.x=x;s.y=y;
 sheets.push(s);
 return s;
}

// 一张点阵画布。一稿占一行，从左到右是草图、效果图和 3D，各放在一个方框里。
const W=280,STEP=300,AT={sketch:0,photo:STEP,model:STEP*2};
const DOING={sketch:'正在画草图',photo:'正在出效果图',model:'正在拼 3D'};
const FAILED={photo:'效果图没画出来，草图还在',model:'3D 没拼出来，效果图还在'};
// 用变量保存路径，三维代码等到要用时才下载
const workshop='/work/model/draft.js';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const edited=s=>Object.keys(s.changes).length>0;
export const canPhoto=s=>Boolean(products[s.kind].model)||!edited(s);
export const canModel=s=>Boolean(products[s.kind].model);

export function board(get,change,hooks={}){
 const field=$('#field'),plane=$('#plane'),compareArea=$('#compareArea'),bar=$('#useDraft'),cursor=$('#cursor');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const rows=new Map(),stills=new Map(),views=new Map();
 const cam=()=>get().camera,sheets=()=>get().sheets,active=()=>sheets()[get().active];
 const family=()=>sheets().filter(s=>s.kind===active()?.kind);
 let part='sketch',closeUp='',picked=new Set(),pair=null,drag=null,pinch=null,hand=false,space=false,spot=null;
 let queue=[],working=null;
 const pointers=new Map();
 const tag=(s,p)=>s.id+':'+p;
 const read=t=>{const [id,p]=t.split(':');return [sheets()[+id],p]};
 const has=(s,p)=>p==='sketch'||Boolean(s[p]);
 const job=(s,p)=>[working,...queue].find(j=>j?.s===s&&j.p===p);

 /* 镜头 */
 function renderCamera(animated=false){
   const {x,y,z}=cam();
   plane.classList.toggle('moving',animated);
   plane.style.setProperty('--inv',Math.min(3,1/z));
   plane.style.transform=`translate(${x}px,${y}px) scale(${z})`;
   // 点阵跟着画布走，缩得很小时隔点显示
   const gap=GRID*z*(z<.35?4:z<.8?2:1);
   field.style.setProperty('--gap',gap+'px');field.style.setProperty('--at',x+'px '+y+'px');
   $('#percent').textContent=Math.round(z*100)+'%';
   $('#out').disabled=z<=.13;$('#in').disabled=z>=3;
   follow(animated);
 }
 const width=s=>canModel(s)?STEP*2+W:STEP+W;
 function fit(list=sheets(),animated=true){
   if(!list.length||!field.clientWidth)return;
   const l=Math.min(...list.map(s=>s.x))-40,t=Math.min(...list.map(s=>s.y))-60;
   const r=Math.max(...list.map(s=>s.x+width(s)))+34,b=Math.max(...list.map(s=>s.y))+W+40;
   const w=field.clientWidth,h=field.clientHeight-112;
   const z=Math.max(.13,Math.min((w-24)/(r-l),(h-16)/(b-t),1.1));
   Object.assign(cam(),{z,x:(w-(l+r)*z)/2,y:48+(h-(t+b)*z)/2});
   renderCamera(animated);
 }
 // 新稿已经看得见就不动画布
 function bring(list,focus=list){
   const {x,y,z}=cam();
   const seen=list.every(s=>x+s.x*z>=0&&y+s.y*z>=0&&x+(s.x+W)*z<=field.clientWidth&&y+(s.y+W+50)*z<=field.clientHeight-50);
   if(!seen||z<.3)fit(focus);
 }
 function zoom(n,x=field.clientWidth/2,y=field.clientHeight/2){
   const c=cam(),v=Math.min(3,Math.max(.13,n));
   c.x=x-(x-c.x)*v/c.z;c.y=y-(y-c.y)*v/c.z;c.z=v;renderCamera();
 }

 /* 一行画稿 */
 function draw(s){
   let row=rows.get(s.id);
   if(!row){
     row=element('div',null,'row');row.dataset.id=s.id;
     const node=button('',e=>{if(!e.detail)select(s,true)},'sheet');
     node.dataset.id=s.id;node.setAttribute('aria-label',title(s));node.append(drawing(s));
     const label=element('div',null,'ticket');
     label.append(element('strong',nameFor(s.kind)),element('span','v'+s.version));
     if(s.summary)label.append(element('small',s.summary));
     row.append(node,label);rows.set(s.id,row);plane.append(row);
   }
   position(s);pieces(s);pins(s);
 }
 function pins(s){
   const row=rows.get(s.id);row.querySelectorAll('.pin').forEach(x=>x.remove());
   (s.notes||[]).forEach((n,i)=>{
     const pin=element('span',String(i+1),'pin');pin.title=n.text;pin.style.left=AT[n.p]+n.x+'px';pin.style.top=n.y+'px';row.append(pin);
   });
 }
 const drawing=s=>{const a=img(sketchURL(s));a.className='drawing';return a};
 function position(s){rows.get(s.id).style.transform=`translate(${s.x}px,${s.y}px)`}
 function pieces(s){
   const row=rows.get(s.id);
   for(const p of ['photo','model']){
     let box=row.querySelector('.piece.'+p);
     const ready=has(s,p),busy=job(s,p),failed=s.failed===p;
     const before=p==='photo'||has(s,'photo');
     const open=before&&(p==='photo'?canPhoto(s):canModel(s));
     if(!ready&&!busy&&!failed&&!open){box?.remove();continue}
     if(!box){
       box=element('div',null,'piece '+p);box.style.left=AT[p]+'px';box.dataset.part=p;row.append(box);
     }
     const now=ready?'ready':busy?(working===busy?'making':'queued'):failed?'failed':'next';
     if(box.dataset.status===now)continue;
     box.dataset.status=now;
     box.querySelectorAll('.add,.state').forEach(x=>x.remove());
     if(now!=='ready')box.replaceChildren();
     if(now==='next'){
       const add=button('',()=>make([s],p),'add');
       add.innerHTML='<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M5 18.5q8-1.1 26-.7M18 5q-1 11 .2 26"/></svg>';
       add.append(element('span',p==='photo'?'出效果图':'拼成 3D'));box.append(add);
     }else if(now==='ready'){if(!box.firstChild)restore(s,p,box)}
     else{
       if(now!=='making')box.append(ghost(s,p));
       const state=element('div',null,'state');
       state.append(element('span',now==='queued'?'正在排队':now==='failed'?FAILED[p]:DOING[p]+'…'));
       state.append(button(now==='failed'?'重试':now==='queued'?'取消':'停止',()=>now==='failed'?make([s],p):halt(s,p)));
       box.append(state);
     }
   }
 }
 const ghost=(s,p)=>{const a=img(p==='model'&&stills.get(key(s))||sketchURL(s));a.className='ghost';return a};
 const key=s=>s.kind+JSON.stringify(s.options);
 async function still(s){
   if(!edited(s))return imageFor(s.kind);
   if(!stills.has(key(s)))stills.set(key(s),(await (await import(workshop)).mountDraft(s)).image());
   return stills.get(key(s));
 }
 async function restore(s,p,box){
   try{
     if(p==='photo'){const a=img(await still(s),title(s)+'效果图');if(box.isConnected)box.replaceChildren(a)}
     else await mount(s,box,0);
     sync();
   }catch{s[p]=false;s.failed=p;pieces(s)}
 }
 async function mount(s,box,spread){
   const canvas=element('canvas');canvas.setAttribute('aria-label',title(s)+' 3D，拖动可以旋转');
   const view=await (await import(workshop)).mountDraft(s,{canvas,turn:true});
   view.draw(spread);view.open=spread>0;views.set(s.id,view);
   box.querySelector('.ghost')?.remove();box.prepend(canvas);return view;
 }

 /* 生成。设计师一次画一张，其余的排队 */
 function make(list,p){
   const fresh=list.filter(s=>(p==='sketch'||!has(s,p))&&!job(s,p));
   for(const s of fresh){delete s.failed;queue.push({s,p});pieces(s)}
   next();sync();
 }
 function halt(s,p){
   const j=job(s,p);if(!j)return;
   j.off=true;queue=queue.filter(x=>x!==j);if(working===j)working=null;
   pieces(s);next();sync();
 }
 async function next(){
   if(working||!queue.length)return;
   const j=working=queue.shift(),{s,p}=j;
   j.since=Date.now();spot=j;pieces(s);follow(true);hooks.working?.(DOING[p],queue.length);
   const timer=setInterval(()=>{
     const t=rows.get(s.id)?.querySelector('.piece.'+p+' .state span'),n=Math.round((Date.now()-j.since)/1000);
     if(t&&n>1)t.textContent=DOING[p]+' '+n+' 秒';
   },500);
   try{
     await {sketch:penDown,photo:develop,model:assemble}[p](j);
     if(!j.off&&p!=='sketch')s[p]=true;
   }catch{if(!j.off)s.failed=p}
   clearInterval(timer);
   if(working===j){working=null;hooks.working?.('',0)}
   if(!j.off&&rows.has(s.id)&&sheets()[s.id]===s){
     pieces(s);sync();change(false);
     if(p!=='sketch'&&s[p])hooks.done?.(s,p,queue.length);
   }
   next();
 }
 async function penDown(j){
   const node=rows.get(j.s.id)?.querySelector('.sheet');if(!node||reduced.matches)return node?.classList.remove('waiting');
   const holder=element('div');holder.innerHTML=study(j.s);const svg=holder.firstElementChild;
   const shapes=[...svg.querySelectorAll('path,circle,ellipse,rect,line')].filter(x=>!x.closest('defs,pattern'));
   shapes.forEach((x,i)=>{
     const at=Math.round(i/shapes.length*2200);
     x.setAttribute('pathLength','1');x.classList.add('pen');
     x.style.animationDelay=at+'ms,'+(at+220)+'ms';
   });
   node.classList.remove('waiting');node.replaceChildren(svg);
   await sleep(2850);
   if(svg.isConnected)svg.replaceWith(drawing(j.s));
 }
 async function develop(j){
   const box=rows.get(j.s.id).querySelector('.piece.photo');
   if(hooks.spoil?.()){await sleep(1800);throw Error('review')}
   const a=img(await still(j.s),title(j.s)+'效果图');await a.decode?.();if(j.off)return;
   const from=ghost(j.s);from.classList.add('leaving');a.className='develop';
   box.prepend(from,a,element('div',null,'tone'));
   await sleep(reduced.matches?100:3900);if(j.off)return;
   a.className='';from.remove();box.querySelector('.tone')?.remove();
 }
 async function assemble(j){
   const box=rows.get(j.s.id).querySelector('.piece.model');
   if(hooks.spoil?.()){await sleep(1800);throw Error('review')}
   const view=await mount(j.s,box,1);await sleep(1100);if(j.off)return;
   view.spread(0,1500);view.open=false;await sleep(1600);
 }

 /* 选中 */
 function outline(box){
   const svg=element('div');svg.innerHTML=`<svg class="ring" aria-hidden="true" viewBox="0 0 ${W} ${W}"><path d="${stroke(W,W,0,13,2)}"/></svg>`;
   box.append(svg.firstChild);
 }
 const node=(s,p)=>p==='sketch'?rows.get(s.id)?.querySelector('.sheet'):rows.get(s.id)?.querySelector('.piece.'+p);
 const chosen=()=>picked.size>1?[...picked].map(read).filter(([s])=>s):active()?[[active(),part]]:[];
 function sync(){
   const s=active(),list=chosen();
   if(s&&!has(s,part))part='sketch';
   plane.querySelectorAll('.ring').forEach(x=>x.remove());
   for(const [x,p] of list){const box=node(x,p);if(box)outline(box)}
   rows.forEach((row,id)=>{
     row.querySelector('.sheet').setAttribute('aria-pressed',String(list.some(([x])=>x.id===id)));
     row.classList.toggle('on',list.some(([x])=>x.id===id));
   });
   $('#compare').hidden=$('#compare').previousElementSibling.hidden=family().length<2;
   bar.hidden=!list.length||!!pair;
   bar.replaceChildren();
   const put=(text,go,main)=>bar.append(button(text,go,main?'main':''));
   const many=list.length>1;
   const next=s&&(!has(s,'photo')?canPhoto(s)&&'photo':canModel(s)&&!has(s,'model')&&'model');
   if(many){
     const all=[...new Set(list.map(([x])=>x))];
     const photos=all.filter(x=>canPhoto(x)&&!has(x,'photo')&&!job(x,'photo')),models=all.filter(x=>canModel(x)&&has(x,'photo')&&!has(x,'model')&&!job(x,'model'));
     if(photos.length)put('出 '+photos.length+' 张效果图',()=>make(photos,'photo'),true);
     if(models.length)put('拼 '+models.length+' 个 3D',()=>make(models,'model'),!photos.length);
     if(!photos.length&&!models.length)bar.hidden=true;
   }else if(s){
     const view=part==='model'&&views.get(s.id);
     if(view){
       put(view.open?'合起来':'拆开看看',()=>{view.open=!view.open;view.spread(+view.open);sync()});
       put('转回正面',()=>view.reset());
     }
     const near=closeUp===tag(s,part);
     put(near?'看全部':'放大看',()=>near?(closeUp='',fit(),sync()):look(s,part));
     if(part==='sketch'&&hooks.more?.(s))put('再画 3 稿',()=>hooks.variants(s));
     if(next&&!job(s,next))put(next==='photo'?'出效果图':'拼成 3D',()=>make([s],next),true);
   }
   $('#tools').hidden=!!pair||!sheets().length;
   field.hidden=!!pair;
   $('#compareArea').hidden=$('#compareBar').hidden=!pair;
   $('#empty').hidden=sheets().length>0;
   follow();
 }
 // 设计师的光标跟着正在画的那张走，大小不随画布缩放
 function follow(slow=false){
   const {x,y,z}=cam();
   cursor.hidden=!!pair||!sheets().length;
   const at=working||spot||(sheets().length?{s:sheets().at(-1),p:'sketch'}:null);
   if(at&&sheets()[at.s.id]===at.s){
     const on=!!working;
     cursor.classList.toggle('slow',slow);cursor.classList.toggle('on',on);
     cursor.style.transform=`translate(${x+(at.s.x+AT[at.p]+W*(on?.62:.95))*z}px,${y+(at.s.y+W*(on?.5:.8))*z}px)`;
   }
 }
 function select(s,focus=false,p='sketch'){
   get().active=s?.id??null;part=p;picked=new Set(s?[tag(s,p)]:[]);
   sync();change(focus);
 }
 function pickMany(tags){
   picked=new Set(tags);
   if(picked.size<=1){const [s,p]=picked.size?read([...picked][0]):[];return select(s,false,p)}
   get().active=null;sync();change(false);
 }

 /* 显示 */
 function tidy(){
   // 以前存下的画稿间距不同，第一次打开时重新排齐
   if(get().shelves===ROW)return;
   get().shelves=ROW;shelve(sheets());get().hasView=false;
 }
 function show(){
   pair=null;tidy();get().photos=false;
   for(const j of [working,...queue])if(j)j.off=true;
   queue=[];working=null;spot=null;part='sketch';picked=new Set(active()?[tag(active(),'sketch')]:[]);
   plane.replaceChildren();rows.clear();views.clear();
   sheets().forEach(draw);sync();renderCamera();
 }
 function reveal(list,selected,focus=false){
   if(pair)leavePair();
   const fresh=list.filter(s=>!rows.has(s.id));
   sheets().forEach(draw);
   const unseen=list.filter(s=>!s.seen);
   for(const s of unseen){s.seen=true;rows.get(s.id).querySelector('.sheet').classList.add('waiting')}
   select(selected,focus);
   if(unseen.length)make(unseen,'sketch');
   bring(list,fresh.length===sheets().length?list:[...new Set([...list,...list.map(s=>sheets()[s.parent]).filter(Boolean)])]);
   change(false);
 }
 function focus(s){if(pair)leavePair();closeUp='';select(s);fit([s]);change(false)}
 // 把一张放到最大来看，3D 在这里转和拆
 function look(s,p='sketch'){
   if(pair)leavePair();
   closeUp=tag(s,p);select(s,false,p);
   const w=field.clientWidth,h=field.clientHeight-150,z=Math.min(2.6,(w-60)/W,(h-20)/W);
   Object.assign(cam(),{z,x:(w-W*z)/2-(s.x+AT[p])*z,y:88+(h-W*z)/2-s.y*z});renderCamera(true);change(false);
 }
 function unfold(s){
   look(s,'model');const view=views.get(s.id);
   if(view&&!view.open){view.open=true;view.spread(1);sync()}
 }
 const picture=(s,p)=>p==='model'&&views.has(s.id)?Promise.resolve(views.get(s.id).image()):still(s);
 function compare(){
   if(family().length<2)return;
   const s=active();
   pair=s.parent==null?[s,family().find(x=>x!==s)]:[sheets()[s.parent],s];
   if(pair[0].kind!==pair[1].kind)pair=[family()[0],s];
   sync();
   for(const [i,option] of [$('#leftDraft'),$('#rightDraft')].entries()){
     option.replaceChildren(...family().map(d=>new Option('v'+d.version,d.id)));
     option.onchange=()=>{
       if(!pair)return;
       const candidate=sheets()[+option.value];
       if(candidate===pair[1-i])pair.reverse();else pair[i]=candidate;
       select(candidate);paintCompare();
     };
   }
   paintCompare();
 }
 function paintCompare(){
   compareArea.replaceChildren();
   pair.forEach((s,i)=>{
     $(['#leftDraft','#rightDraft'][i]).value=s.id;
     const b=button('',()=>{select(s,true);paintCompare()});
     b.setAttribute('aria-pressed',String(s.id===get().active));
     const a=img(sketchURL(s));
     if(has(s,'photo'))still(s).then(src=>a.src=src).catch(()=>{});
     b.append(a,element('strong',title(s)),element('small',s.summary||'原稿'));compareArea.append(b);
   });
 }
 function leavePair(){const list=pair;pair=null;sync();if(list){fit(list);change(false)}}
 function photos(){
   const list=sheets().filter(s=>canPhoto(s)&&!has(s,'photo'));
   make(list,'photo');fit();change(false);
 }
 function refresh(s){s.seen=true;draw(s);sync()}

 /* 操作，照 Figma 的习惯 */
 $('#compare').onclick=compare;$('#doneCompare').onclick=leavePair;
 $('#in').onclick=()=>{zoom(cam().z*1.2);change(false)};
 $('#out').onclick=()=>{zoom(cam().z/1.2);change(false)};
 $('#percent').onclick=()=>{zoom(1);change(false)};
 $('#fitAll').onclick=()=>{closeUp='';fit();sync();change(false)};
 field.addEventListener('dblclick',e=>{
   const row=e.target.closest('.row'),s=row&&sheets()[+row.dataset.id],p=e.target.closest('.piece')?.dataset.part||'sketch';
   if(s&&has(s,p)&&!noting)look(s,p);
 });
 $('#reference').onclick=()=>{if(active())focus(active())};
 $('#clear').onclick=()=>{if(pair)leavePair();select(null)};
 let noting=false,note=null;
 function tool(name){
   hand=name==='hand';noting=name==='mark';
   for(const id of ['move','hand','mark'])$('#'+id).setAttribute('aria-pressed',String(id===name));
   field.classList.toggle('pan',hand||space);field.classList.toggle('noting',noting);
   if(!noting)closeNote();
 }
 const setHand=on=>tool(on?'hand':noting?'mark':'move');
 function closeNote(){note=null;$('#remark').hidden=true;$('#remarkText').value=''}
 // 在稿子上点一处写批注，设计师照着改，原稿留着
 function openNote(s,p,e){
   const r=field.getBoundingClientRect(),c=cam(),box=$('#remark');
   const x=e.clientX-r.left,y=e.clientY-r.top;
   note={s,p,x:(x-c.x)/c.z-s.x-AT[p],y:(y-c.y)/c.z-s.y};
   select(s,false,p);box.hidden=false;
   box.style.left=Math.max(10,Math.min(field.clientWidth-270,x+14))+'px';
   box.style.top=Math.max(10,Math.min(field.clientHeight-190,y+14))+'px';
   $('#remarkText').focus();
 }
 $('#remark').onsubmit=e=>{
   e.preventDefault();const text=$('#remarkText').value.trim();if(!text||!note)return;
   const {s,p,x,y}=note;
   if(hooks.remark?.(text,s)===false)return;
   (s.notes??=[]).push({p,x,y,text});pins(s);tool('move');change(false);
 };
 $('#remarkText').onkeydown=e=>{
   if(e.key==='Escape'){e.preventDefault();closeNote()}
   if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();$('#remark').requestSubmit()}
 };
 $('#remarkOff').onclick=closeNote;
 $('#move').onclick=()=>tool('move');$('#hand').onclick=()=>tool('hand');$('#mark').onclick=()=>tool('mark');tool('move');
 field.addEventListener('wheel',e=>{
   if(!sheets().length)return;
   e.preventDefault();
   const r=field.getBoundingClientRect();
   if(e.ctrlKey||e.metaKey)zoom(cam().z*Math.exp(-e.deltaY*(e.deltaMode?.05:.01)),e.clientX-r.left,e.clientY-r.top);
   else{const side=e.shiftKey&&!e.deltaX;cam().x-=side?e.deltaY:e.deltaX;cam().y-=side?0:e.deltaY;renderCamera()}
   change(false);
 },{passive:false});
 function touch(){
   const [a,b]=[...pointers.values()],r=field.getBoundingClientRect();
   return {x:(a.x+b.x)/2-r.left,y:(a.y+b.y)/2-r.top,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
 }
 field.onpointerdown=e=>{
   if(e.target.closest('.add,.state button')||!sheets().length)return;
   const pan=hand||space||e.button===1||e.pointerType==='touch';
   if(e.button&&!pan)return;
   const row=e.target.closest('.row'),s=row&&sheets()[+row.dataset.id];
   const p=e.target.closest('.piece')?.dataset.part||'sketch',usable=s&&has(s,p);
   if(noting&&!space&&e.button===0){e.preventDefault();if(usable)openNote(s,p,e);else closeNote();return}
   const grab=usable&&!hand&&!space&&e.button===0;
   if(grab){
     const t=tag(s,p);
     if(e.shiftKey)pickMany(picked.has(t)?[...picked].filter(x=>x!==t):[...picked,t]);
     else if(!picked.has(t))select(s,false,p);
     if(e.target.matches('canvas'))return; // 3D 上拖动是旋转
   }
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   field.setPointerCapture(e.pointerId);
   if(pointers.size>1){pinch=touch();drag=null;return}
   const r=field.getBoundingClientRect();
   drag={id:e.pointerId,type:grab?'row':pan?'pan':'area',s,p,x:e.clientX,y:e.clientY,left:e.clientX-r.left,top:e.clientY-r.top,cx:cam().x,cy:cam().y,
     from:grab?[...new Set(chosen().map(([x])=>x))].map(x=>[x,x.x,x.y]):[],keep:e.shiftKey?[...picked]:[]};
 };
 field.onpointermove=e=>{
   if(!pointers.has(e.pointerId))return;
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pinch&&pointers.size>=2){
     const n=touch();zoom(cam().z*n.d/pinch.d,pinch.x,pinch.y);
     cam().x+=n.x-pinch.x;cam().y+=n.y-pinch.y;pinch=n;renderCamera();return;
   }
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.moved&&Math.hypot(dx,dy)<4)return;
   drag.moved=true;
   if(drag.type==='row')for(const [s,x,y] of drag.from){s.moved=true;s.x=x+dx/cam().z;s.y=y+dy/cam().z;position(s);follow()}
   if(drag.type==='pan'){cam().x=drag.cx+dx;cam().y=drag.cy+dy;renderCamera()}
   if(drag.type==='area'){
     const x=Math.min(drag.left,drag.left+dx),y=Math.min(drag.top,drag.top+dy),w=Math.abs(dx),h=Math.abs(dy),m=$('#marquee'),c=cam();
     m.hidden=false;Object.assign(m.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
     drag.hit=sheets().flatMap(s=>['sketch','photo','model'].filter(p=>has(s,p)).filter(p=>{
       const a=c.x+(s.x+AT[p])*c.z,b=c.y+s.y*c.z,k=W*c.z;return a<x+w&&a+k>x&&b<y+h&&b+k>y}).map(p=>tag(s,p)));
   }
 };
 field.onpointerup=e=>{
   if(drag?.id===e.pointerId){
     if(drag.type==='row'&&drag.moved){for(const [s] of drag.from){s.x=Math.round(s.x/GRID)*GRID;s.y=Math.round(s.y/GRID)*GRID;position(s)}follow()}
     if(drag.type==='area'&&drag.moved)pickMany([...new Set([...drag.keep,...drag.hit||[]])]);
     else if(!drag.moved){
       if(drag.type==='row'){if(!e.shiftKey)select(drag.s,true,drag.p)}
       else if(drag.type==='area'&&!e.shiftKey)select(null);
     }
   }
   finish(e);change(false);
 };
 function finish(e){
   pointers.delete(e.pointerId);$('#marquee').hidden=true;
   if(drag?.id===e.pointerId)drag=null;
   if(pointers.size<2)pinch=null;
 }
 field.onlostpointercapture=field.onpointercancel=finish;
 document.addEventListener('keydown',e=>{
   if(get().phase!=='studio'||e.target.closest?.('textarea,input,select,dialog'))return;
   if(e.code==='Space'&&!e.target.closest?.('button')){e.preventDefault();space=true;setHand(hand)}
   if(e.shiftKey&&e.code==='Digit1')fit();
   if(e.metaKey||e.ctrlKey||e.altKey)return;
   const go={v:()=>tool('move'),h:()=>tool('hand'),c:()=>tool('mark'),'+':()=>zoom(cam().z*1.2),'=':()=>zoom(cam().z*1.2),'-':()=>zoom(cam().z/1.2),escape:()=>noting?tool('move'):select(null)}[e.key?.toLowerCase()];
   if(go){e.preventDefault();go()}
 });
 document.addEventListener('keyup',e=>{if(e.code==='Space'){space=false;setHand(hand)}});
 let size='';
 new ResizeObserver(()=>{
   const now=field.clientWidth+'x'+field.clientHeight;
   if(field.clientWidth&&now!==size){const first=!size;size=now;if(!first||!get().hasView)fit(sheets(),false);else follow()}
 }).observe(field);
 return {make:(s,p)=>make([s],p),look,unfold,picture,has,show,fit,visible:sheets,focus,reveal,select,sync,active,compare,photos,leavePair,refresh};
}
