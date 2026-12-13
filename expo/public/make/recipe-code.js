// A share is a recipe snapshot, not an account or a saved chat. Only recognized
// options, catalog numbers, designer code and draft version cross devices.
import {defaults,palette} from './edits.js';
import {sketchURL} from './art.js';
import {designers,products} from './kit.js';
import catalog from '../box/items.json' with {type:'json'};

const origin='https://speedwell.yaobii.com';
const items='headphone phone denim toy ball scissors pencil key bear spoon remote cassette sock cap comb spatula mug tape cube pliers driver album calculator hanger glasses opener fork ruler brush pouch flask book clock disk lock racket block stereo moss base box bluetooth panel stone clip'.split(' ');
const stock=new Map(catalog.map(({id,name})=>[id,{id,name}]));
const agents=['guang','sen','fang','weave','fold','drift'].map(id=>designers[id][0]);
const keys=['shell','tilt','drop','dial','light','brightness','paper','leaf','bloom','handle','power'];
const part={accordion:'耳罩',lamp:'灯罩',moss:'盆身',speaker:'箱体',clock:'木托',denim:'口袋',toy:'底座',frame:'边框',garden:'盒身',nightlight:'外壳'};
const flip=new Map(Object.entries(palette).map(([key,value])=>[value,key]));
const known=(dict,key)=>Object.hasOwn(dict,key);
function fieldOK(key,value){
 switch(key){
   case 'tilt':return Number.isInteger(value)&&value>=-24&&value<=43;
   case 'drop':return Number.isInteger(value)&&value>=-22&&value<=60;
   case 'dial':return Number.isFinite(value)&&value>=0&&value<=1.55;
   case 'brightness':return Number.isFinite(value)&&value>=.18&&value<=1;
   case 'power':case 'paper':case 'handle':return typeof value==='boolean';
   case 'light':return flip.has(value)||['#ffad52','#ff823c','#c7edff'].includes(value);
   case 'bloom':return value===null||value==='#f4b3c2'||flip.has(value);
   case 'shell':case 'leaf':return flip.has(value);
   default:return false;
 }
}
export function netChange(kind,key,value){
 const c=flip.get(value)||'粉';
 const color=c.endsWith('色')||c.endsWith('木')?c:c+'色';
 switch(key){
   case 'shell':return part[kind]+'换成'+color;
   case 'tilt':return !value?'灯头朝下照':value>13?'灯头转向左边':'灯头转向右边';
   case 'drop':return value>0?'灯头压低了':'灯头抬高了';
   case 'dial':return !value?'去掉了旋钮':kind==='speaker'?'加上音量旋钮':value>1?'旋钮放大了':'旋钮缩小了';
   case 'brightness':return value>.9?'光调亮了':'光调暗了';
   case 'light':return value==='#c7edff'?'改用冷白光':['#ffad52','#ff823c'].includes(value)?'改用暖光':'灯光换成'+color;
   case 'paper':return value?'添了折纸灯罩':'取下了折纸罩';
   case 'leaf':return '苔藓调成'+color;
   case 'bloom':return value?'添了'+color+'小花':'去掉了花';
   case 'handle':return value?'留着头梁做提手':'去掉了提手';
   case 'power':return value?'木盖换回灯盖':'用木盖换下灯盖，不接电';
 }
}

export function snapshot(kind,pick){
 if(!known(products,kind)||pick?.kind!==kind)return '';
 const base=defaults[kind];
 const edits=[];
 for(const key of new Set([...(pick.edited||[]),...keys])){
   if(!keys.includes(key)||!known(base,key))continue;
   const value=pick.options?.[key];
   if(value===undefined||value===base[key])continue;
   if(!fieldOK(key,value))return '';
   edits.push([keys.indexOf(key),typeof value==='number'?Math.round(value*100)/100:value]);
 }
 const basket=[...new Set((pick.basket||[]).map(it=>items.indexOf(it.id)).filter(id=>id>=0))];
 const version=Number.isSafeInteger(pick.version)&&pick.version>0&&pick.version<10000?pick.version:1;
 const data=[kind,version,agents.indexOf(pick.designer),edits,basket];
 return 'p1.'+btoa(JSON.stringify(data)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
export function unpack(kind,token){
 if(!known(products,kind)||!/^p1\.[A-Za-z0-9_-]{8,640}$/.test(token))return null;
 try{
   const data=JSON.parse(atob(token.slice(3).replaceAll('-','+').replaceAll('_','/')));
   if(!Array.isArray(data)||data.length!==5)return null;
   const [project,version,agent,edits,ids]=data;
   if(project!==kind||!Number.isInteger(version)||version<1||version>=10000||
      !Number.isInteger(agent)||agent< -1||agent>=agents.length||
      !Array.isArray(ids)||ids.length>items.length||new Set(ids).size!==ids.length||
      !ids.every(i=>Number.isInteger(i)&&stock.has(items[i]))||
      !Array.isArray(edits)||edits.length>keys.length)return null;
   const options={...defaults[kind]},changes=[],edited=[];
   for(const row of edits){
     if(!Array.isArray(row)||row.length!==2||!Number.isInteger(row[0]))return null;
     const [n,value]=row,key=keys[n];
     if(!known(options,key)||edited.includes(key)||!fieldOK(key,value))return null;
     edited.push(key);changes.push(netChange(kind,key,value));options[key]=value;
     if(key==='light'&&kind==='lamp')options.ray=value;
   }
   return {kind,version,designer:agents[agent]||'',edited,changes,options,
     basket:ids.map(i=>stock.get(items[i])),sketch:sketchURL({kind,options})};
 }catch{return null}
}
export function shareURL(kind,pick){
 const token=snapshot(kind,pick);
 if(pick&&!token)return '';
 const url=new URL('/work/',origin);
 url.searchParams.set('kind',kind);
 if(!token)url.searchParams.set('from','gallery');
 url.hash=token?'recipe~'+token:'recipe';
 return url.href;
}
