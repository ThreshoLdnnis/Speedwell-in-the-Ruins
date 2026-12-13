// 对话区和画布之间的分隔线：拖动、方向键调整，双击还原，记住上次的宽度。
// Creator: Yaobii <github.com/yaobii-lab>
const KEY='speedwell.desk.chat-width';
export function splitter(bar){
 const body=document.body;
 const limits=()=>[320,Math.max(320,Math.min(680,innerWidth*.5))];
 function set(width,keep=true){
   const [min,max]=limits(),w=Math.round(Math.max(min,Math.min(max,width)));
   body.style.setProperty('--chat',w+'px');
   bar.setAttribute('aria-valuemin',min);bar.setAttribute('aria-valuemax',Math.round(max));bar.setAttribute('aria-valuenow',w);
   if(keep)try{localStorage.setItem(KEY,w)}catch{}
 }
 function reset(){body.style.removeProperty('--chat');try{localStorage.removeItem(KEY)}catch{}}
 let saved=0;try{saved=+localStorage.getItem(KEY)}catch{}
 if(saved)set(saved,false);
 const panel=()=>document.querySelector('#studio:not([hidden]) #chat')||document.querySelector('#brief .brief-compose');
 let from=null;
 bar.onpointerdown=e=>{
   if(e.button)return;
   e.preventDefault();bar.setPointerCapture(e.pointerId);
   from={x:e.clientX,w:panel().offsetWidth};body.classList.add('resizing');
 };
 bar.onpointermove=e=>{if(from)set(from.w+e.clientX-from.x)};
 bar.onpointerup=bar.onpointercancel=()=>{from=null;body.classList.remove('resizing')};
 bar.ondblclick=reset;
 bar.onkeydown=e=>{
   const step={ArrowLeft:-24,ArrowRight:24}[e.key];
   if(step){e.preventDefault();set(panel().offsetWidth+step)}
   if(e.key==='Home'){e.preventDefault();reset()}
 };
 window.addEventListener('resize',()=>{if(body.style.getPropertyValue('--chat'))set(panel().offsetWidth,false)});
}
