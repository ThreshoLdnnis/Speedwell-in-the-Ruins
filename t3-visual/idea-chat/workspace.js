import {products,imageFor} from '/make/kit.js';

export function workspace(){
 const $=s=>document.querySelector(s);
 const viewport=$('#viewport'),sheet=$('#sheet'),filters=[...document.querySelectorAll('[data-filter]')];
 const frames=Object.fromEntries([...sheet.children].map(f=>[f.dataset.id,f]));
 const layouts=new Map();
 let kind,filter='all',chosen,model,hand=false,loading=false,open=false;
 const camera={x:0,y:0,z:1};
 const visible=()=>Object.values(frames).filter(f=>!f.hidden);
 function paint(){
   const {x,y,z}=camera;
   sheet.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';
   sheet.style.setProperty('--label-scale',Math.min(2,1/z));
   sheet.style.setProperty('--control-scale',Math.min(2.15,Math.max(1,1/z)));
   $('#zoom').textContent=Math.round(z*100)+'%';
 }
 function zoom(z,x=viewport.clientWidth/2,y=(viewport.clientHeight-54)/2){
   z=Math.max(.25,Math.min(2.5,z));
   camera.x=x-(x-camera.x)*z/camera.z;
   camera.y=y-(y-camera.y)*z/camera.z;
   camera.z=z;paint();
 }
 function fit(){
   if(!kind||!viewport.clientWidth)return;
   const objects=visible();
   const left=Math.min(...objects.map(f=>f.offsetLeft)),top=Math.min(...objects.map(f=>f.offsetTop));
   const right=Math.max(...objects.map(f=>f.offsetLeft+f.offsetWidth));
   const bottom=Math.max(...objects.map(f=>f.offsetTop+f.offsetHeight));
   const w=viewport.clientWidth,h=viewport.clientHeight-54;
   const z=Math.max(.18,Math.min((w-54)/(right-left),(h-66)/(bottom-top),filter==='all'?1:1.28));
   Object.assign(camera,{z,x:(w-(right+left)*z)/2,y:(h-(bottom+top)*z)/2+12});paint();
 }
 function select(id){
   chosen=id;
   for(const [key,f] of Object.entries(frames))f.classList.toggle('selected',key===id);
   const context=$('#context');
   context.hidden=!id;
   context.textContent=id?products[kind].name+' · '+frames[id].querySelector('button').textContent+'  ×':'';
 }
 $('#context').onclick=()=>select(null);
 async function load(){
   if(loading)return;
   loading=true;
   try{
     const {mountLamp}=await import('./model.js');
     model=mountLamp($('#orbit canvas'));
     $('#loading').hidden=true;
   }catch{
     $('#loading').textContent='当前浏览器未能载入 3D，以下为拆解参考图';
     const still=document.createElement('img');still.src='/work/images/murmur-3d.webp';still.alt='拆解对照图';
     $('#orbit canvas').replaceWith(still);
     $('.model-tools').hidden=true;
   }
 }
 function place(f,x,y){f.style.left=x+'px';f.style.top=y+'px'}
 function arrange(reset=false){
   const three=products[kind].model;
   if(!three&&filter==='model')filter='all';
   for(const b of filters){
     b.hidden=b.dataset.filter==='model'&&!three;
     b.setAttribute('aria-pressed',String(filter===b.dataset.filter));
   }
   const full=three&&filter==='all';
   const key=kind+filter;
   if(reset)layouts.delete(key);
   const saved=layouts.get(key);
   const initial=full?{sketch:[0,0],photo:[0,273],model:[282,0]}:{sketch:[0,0],photo:[282,0],model:[0,0]};
   for(const [id,f] of Object.entries(frames)){
     f.hidden=id==='model'?(!three||filter==='images'):filter==='model';
     place(f,...(saved?.[id]||initial[id]));
   }
   if(chosen&&frames[chosen].hidden)select(null);
   if(!frames.model.hidden)load();
   fit();
 }
 function show(next){
   if(kind===next)return;
   kind=next;filter='all';select(null);
   $('#board-title').textContent=products[kind].name;
   frames.sketch.querySelector('img').src=kind+'.svg';
   frames.photo.querySelector('img').src=imageFor(kind);
   arrange();
 }
 for(const b of filters)b.onclick=()=>{filter=b.dataset.filter;arrange()};
 $('#align').onclick=()=>arrange(true);
 $('#home-view').onclick=()=>model?.reset();
 $('#explode').onclick=()=>{
   if(!model)return;
   open=!open;model.spread(open);$('#explode').textContent=open?'合起':'拆开';
 };
 $('#minus').onclick=()=>zoom(camera.z/1.18);
 $('#plus').onclick=()=>zoom(camera.z*1.18);
 $('#zoom').onclick=()=>zoom(1);
 $('#fit').onclick=fit;
 function mode(value){
   hand=value;viewport.classList.toggle('hand',hand);
   $('#pointer').setAttribute('aria-pressed',String(!hand));
   $('#hand').setAttribute('aria-pressed',String(hand));
 }
 $('#hand').onclick=()=>mode(true);$('#pointer').onclick=()=>mode(false);
 for(const f of Object.values(frames)){
   f.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')select(f.dataset.id)};
 }
 viewport.addEventListener('wheel',e=>{
   e.preventDefault();const bounds=viewport.getBoundingClientRect();
   zoom(camera.z*Math.exp(-e.deltaY*.0017),e.clientX-bounds.left,e.clientY-bounds.top);
 },{passive:false});
 let drag;
 viewport.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||e.target.closest('.canvas-tools,.model-tools'))return;
   const frame=hand?null:e.target.closest('.frame');
   if(!hand)select(frame?.dataset.id);
   if(!hand&&e.target.closest('#orbit'))return;
   viewport.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,frame,x:e.clientX,y:e.clientY,left:frame?frame.offsetLeft:camera.x,top:frame?frame.offsetTop:camera.y};
 };
 viewport.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(drag.frame)place(drag.frame,drag.left+dx/camera.z,drag.top+dy/camera.z);
   else{camera.x=drag.left+dx;camera.y=drag.top+dy;paint()}
 };
 viewport.onlostpointercapture=e=>{
   if(drag?.id!==e.pointerId)return;
   if(drag.frame)layouts.set(kind+filter,Object.fromEntries(visible().map(f=>[f.dataset.id,[f.offsetLeft,f.offsetTop]])));
   drag=null;
 };
 new ResizeObserver(fit).observe(viewport);
 return {show,reference(){return chosen?{kind,id:chosen,label:$('#context').textContent.split('  ×')[0]}:null},select(id){if(frames[id].hidden){filter='all';arrange()}select(id);fit()}};
}
