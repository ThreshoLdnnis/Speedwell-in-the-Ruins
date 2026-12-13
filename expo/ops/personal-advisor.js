// The same local engine works without a connection. Model suggestions remain text
// unless the drawing engine can render the requested change.
// A separate, private build for the entrant's own computer opts in at build time.
export const personal=location.origin==='http://127.0.0.1:4374';
let forced=false;
try{forced=sessionStorage.getItem('speedwell.network')==='off'}catch{}
let online=false;
let checked=0;
let active=null;
export function isOnline(){return online&&!forced}
export function isOff(){return forced}
function signal(){
 document.body.dataset.online=isOnline();
 for (const el of document.querySelectorAll('.network')){
   el.textContent=isOnline()?'AI 对话':'本地改稿';
   el.title=isOnline()?'材料和对话将发送给模型，不要填写个人信息。点击切换。':'使用本机配方，点击查看对话方式。';
 }
}
export async function preferOffline(value){
 forced=value;
 try{sessionStorage.setItem('speedwell.network',value?'off':'auto')}catch{}
 if(!value)await connect(true);
 signal();
}
export async function connect(force=false){
 if(forced||!personal){signal();return false}
 if(!force&&Date.now()-checked<40000)return online;
 try{
   const response=await fetch('/api/status',{cache:'no-store',signal:AbortSignal.timeout(3200)});
   online=response.ok&&(await response.json()).ready===true;
 }catch{online=false}
 checked=Date.now();signal();return online;
}
export function stop(){active?.abort();active=null}
export async function ask(payload){
 stop();
 const abort=new AbortController();active=abort;
 const timeout=setTimeout(()=>abort.abort(),10200);
 try{
   if(!await connect()||abort.signal.aborted||forced)return null;
   const send=()=>fetch('/api/design',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:abort.signal});
   let response=await send();
   if(response.status===401 && await connect(true))response=await send();
   if(!response.ok)throw Error('Unavailable');
   const result=await response.json();
   if(result.mode!=='model'||typeof result.reply!=='string'||!Array.isArray(result.ideas))throw Error('Invalid response');
   return result;
 }catch{
   if(active===abort){online=false;signal()}
   return null;
 }finally{
   clearTimeout(timeout);
   if(active===abort)active=null;
 }
}
