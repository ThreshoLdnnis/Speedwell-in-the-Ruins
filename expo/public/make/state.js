import {products,designers} from './kit.js';
import {exhibit,matches} from '../shared/journey.js';
import {defaults} from './edits.js';
const BAG='speedwell.bag.v1';
const PRESSED='speedwell.desk.';
const CURRENT=PRESSED+'now';
const known=(dict,k)=>Object.hasOwn(dict,k);
function read(key){
 try{return JSON.parse(sessionStorage.getItem(key))}catch{return null}
}
function write(key,value){
 try{sessionStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
}
export const catalog=await fetch('/box/items.json').then(r=>r.json());
const index=new Map(catalog.map(item=>[item.id,item]));
const keyFor=(items,example=false,ref='')=>PRESSED+(example?'example.':'')+items.map(i=>i.id).sort().join('-')+(ref?'.'+ref:'');
function resolve(ids){
 return [...new Set(ids)].map(id=>index.get(id)).filter(Boolean).map(({id,name,src})=>({id,name,src}));
}
export function defaultAgent(list){
 const id=list.find(item=>!index.get(item.id)?.material)?.id;
 if(['toy','mug','flask','spoon'].includes(id))return 'sen';
 if(['denim','sock','cap','bear','pouch'].includes(id))return 'weave';
 if(['phone','key','album','glasses'].includes(id))return 'drift';
 if(['cassette','clock','remote','calculator','tape','lock','pliers','driver'].includes(id))return 'fang';
 if(['book','pencil','block','disk'].includes(id))return 'fold';
 return 'guang';
}
export function remember(state){
 const key=keyFor(state.basket,state.example,state.ref);
 return write(key,state)&&write(CURRENT,key);
}
export function applyBasket(list){
 return write(BAG,list);
}
// 社区示例仅加入这一稿，原始选物仍是工作台的存档键。
export function draftMaterials(state,s){
 return s.sharedStock?.length ? [...state.basket,...resolve(s.sharedStock)] : state.basket;
}
export function chosen(state,s){
 return {kind:s.kind,name:products[s.kind].name,designer:designers[s.agent||state.agent][0],
   basket:draftMaterials(state,s),sketch:s.sketch,edited:Object.keys(s.changes),changes:Object.values(s.changes),limit:s.limit??state.limit,options:s.options,version:s.version};
}
export function saveChoice(state,s){
 const pick=chosen(state,s);
 pick.workspace={ref:state.ref||'',example:state.example,id:s.id};
 if(s.sharedStock?.length)pick.workspace.originalItems=state.basket.map(i=>i.id).join(',');
 if(products[s.kind].src==='headphone'&&state.keepsake)pick.keepsake=state.keepsake;
 return write('speedwell.pick.v1',pick);
}
export function initial(list,agent,example=false){
 const basket=resolve(list.map(i=>i.id));
 return {basket,agent:agent||defaultAgent(basket),example,active:null,mood:'any',limit:'',wish:'',brief:'',lines:[],sheets:[],photos:false,
   camera:{x:0,y:0,z:1},hasView:false,phase:'counter'};
}
export function fromBasket(list,agent,example=false,ref=''){
 const basket=resolve(list.map(i=>i.id));
 const code=matches(exhibit(ref),basket)?ref:'';
 const stored=read(keyFor(basket,example,code));
 if(stored&&known(designers,stored.agent)&&Array.isArray(stored.lines)&&Array.isArray(stored.sheets)&&
   stored.sheets.every((s,i)=>s.id===i&&known(products,s.kind)&&s.options&&Object.keys(s.options).every(key=>known(defaults[s.kind],key)))){
   stored.basket=basket;
   return stored;
 }
 return {...initial(basket,agent,example),ref:code};
}
export function restore(){
 const params=new URLSearchParams(location.search);
 const provided=params.get('item');
 const returning=read(CURRENT);
 const previous=typeof returning==='string'&&returning.startsWith(PRESSED)?read(returning):null;
 const viaBox=params.get('from')==='box';
 const page=history.state?.workspace;
 const navigate=params.get('from')==='navigation';
 const resume=!viaBox&&!provided&&!navigate&&location.hash==='#studio';
 const draft=params.get('resume');
 const selected=draft&&resume ? {basket:resolve(draft.split(',')),example:params.get('example')==='1',ref:params.get('ref')} : null;
 const ref=page?.basket?page:selected || (resume?previous:null);
 const stored=ref?.basket||read(BAG);
 let basket=resolve(Array.isArray(stored)?stored.map(i=>i?.id):[]);
 if(viaBox&&params.get('items'))basket=resolve(params.get('items').split(','));
 if(provided&&index.has(provided))basket=resolve([provided]);
 const example=!basket.length||Boolean(ref?.example&&!provided&&!viaBox);
 if(!basket.length)basket=resolve(['headphone','base','moss','box']);
 let code=params.get('ref')||ref?.ref;
 if(navigate && !code && !example){
   try{code=sessionStorage.getItem('speedwell.bag.ref')}catch{}
 }
 const state=fromBasket(basket,null,example,code);
 state.example=example;
 if(draft && params.has('sheet')){
   const id=Number(params.get('sheet'));
   if(state.sheets[id]?.kind===params.get('kind') && state.sheets[id].version===Number(params.get('version'))){
     state.active=id;state.view=null;state.hasView=false;
   }
 }
 const requested=params.get('designer');
 if(known(designers,requested))state.agent=requested;
 if(location.hash==='#studio'&&state.lines.length)state.phase='studio';
 else if(!location.hash||!state.lines.length)state.phase='counter';
 return state;
}
export function styleFromURL(){
 return 'stage';
}
export function setStyle(value){
 document.body.dataset.style=value==='stage'?'box':value;
 document.body.dataset.entry=value==='stage'?'bubble':value;
 document.body.dataset.variant=value;
 write(PRESSED+'style',value);
}
