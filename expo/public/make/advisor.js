// Public version. No model requests or account access.
export const personal=false;
export function isOnline(){return false}
export function isOff(){return true}
export function stop(){}
export async function ask(){return null}
export async function preferOffline(){}
export function connect(){
 document.body.dataset.online='false';
 for(const node of document.querySelectorAll('.network')){
   node.hidden=true;
 }
}
