// 展台上访客共用电脑。每个标签页只留本次设计的秘方编号，聊天原文不进社区。
const prefix='speedwell.archive.';
export function localRecipe(kind,code){
  try{return JSON.parse(sessionStorage.getItem(prefix+kind+'.'+code))}catch{return null}
}
export function storeRecipe(kind,code,share=false,pick){
  if(!code)return false;
  try{
    const key=prefix+kind+'.'+code;
    const old=localRecipe(kind,code);
    const workspace=pick?.workspace||old?.workspace;
    const keepsake=pick?.workspace?pick.keepsake:old?.keepsake;
    sessionStorage.setItem(key,JSON.stringify({kind,code,share:share||!!old?.share,workspace,keepsake}));
    return true;
  }catch{return false}
}
export function sessionEntries(prefix){
  const entries=[];
  try{
    for(const key of Object.keys(sessionStorage)){
      if(!key.startsWith(prefix))continue;
      try{entries.push(JSON.parse(sessionStorage.getItem(key)))}catch{}
    }
  }catch{}
  return entries;
}
export const recipes=()=>sessionEntries(prefix).filter(row=>typeof row?.code==='string').reverse();
