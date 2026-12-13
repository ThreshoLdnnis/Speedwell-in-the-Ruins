import {exhibit,boxLink,sharingLink} from '../shared/journey.js';
import {navigation} from '../shared/places.js';
import {sketchURL} from '../make/art.js';
import {defaults} from '../make/edits.js';

const $=id=>document.getElementById(id);
document.body.prepend(navigation('gallery'));
const dialog=$('journey');
let current,advance;
function stopPlayback(){
  clearTimeout(advance);
  advance=null;
  $('playback').textContent='再看一次 ↻';
}
function show(which){
  stopPlayback();
  $('journal').hidden=which!=='journal';
  $('sources').hidden=which!=='sources';
  dialog.setAttribute('aria-labelledby',which==='journal'?'journeyTitle':'sourceTitle');
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
dialog.querySelector('.dismiss').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{
  stopPlayback();
  const url=new URL(location.href);
  url.searchParams.delete('make');
  history.replaceState(history.state,'',url);
};

export function openSources(){
  if(!current)return;
  $('sourceTitle').textContent='想做「'+current.name+'」？先选一'+current.unit+current.material;
  $('sources').querySelector('img').src='/box/objects/'+current.item+'.webp';
  $('own').textContent='用百宝箱里的'+current.material+' ↗';
  $('own').href=boxLink(current,'mine');
  $('album').href=boxLink(current,'album');
  $('borrow').href=sharingLink(current);
  show('sources');
}
$('takeOver').onclick=openSources;
$('openWork').onclick=e=>{
  if(!current||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  openSources();
};

$('replay').onclick=()=>{
  const {kind,material,item,wish,name,change}=current;
  const sheet=$('drafts');
  $('journeyTitle').textContent='从'+material+'到'+name;
  $('inspect').href=$('unfold').href;
  sheet.replaceChildren();
  const first=sketchURL({kind,options:{...defaults[kind],...current.first}});
  const final=sketchURL({kind,options:defaults[kind]});
  const firstNote={
    accordion:'先用冷白光照亮纸褶，试试两只耳罩拉开时的样子。',
    lamp:'用头梁做灯臂，耳罩做灯头。还剩下一个音量旋钮，能用在哪儿呢？',
    clock:'把主板和小钟并排放在木托上。旁边还空着一块，放点什么好呢？',
    denim:'先试试冷色光，看光线穿过旧布和针脚的效果。',
    toy:'让小机器人站在苔藓中间，外面罩上玻璃罩。'
  }[kind];
  const steps=[
    [material,'/box/objects/'+item+'.webp',wish],
    ['第一稿',first,firstNote],
    ['修改稿',final,change]
  ];
  function select(index){
    Array.from(sheet.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    $('observation').textContent=steps[index][2];
  }
  function play(index){
    select(index);
    if(index===steps.length-1){stopPlayback();return}
    $('playback').textContent='暂停回放';
    advance=setTimeout(()=>play(index+1),3100);
  }
  for(const [index,[label,src]] of steps.entries()){
    const button=document.createElement('button');
    const image=new Image();
    image.src=src;image.alt='';
    button.append(image,label);
    button.onclick=()=>{
      stopPlayback();
      select(index);
    };
    sheet.append(button);
  }
  show('journal');
  $('playback').onclick=()=>{
    if(advance){stopPlayback();return}
    play(0);
  };
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)select(0);
  else play(0);
};
export function showActions(code){
  current=exhibit(code);
  const unfold=$('unfold');
  unfold.hidden=!current;
  if(current){
    unfold.href='/work/?kind='+current.kind+'&from=cabinet';
    unfold.setAttribute('aria-label','拆开'+current.name+'，看'+current.material+'用在哪儿');
  }
  const takeApart=$('takeApart');
  takeApart.hidden=!current;
  if(current)takeApart.href=unfold.href;
  $('cabinetTab').href=current?unfold.href:'/work/models.html';
  $('replay').hidden=!current;
  $('openWork').querySelector('span').textContent=current?'我也想做一个':'去百宝箱挑旧物';
  $('openWork').dataset.tip=current?'选择要改造的'+current.material:'打开我的百宝箱';
  $('openWork').href=current?'/gallery/?show='+code+'&make=1':'/box/';
  const peek=$('peek');
  peek.href=current?sharingLink(current):'/community/sharing.html';
  $('sharedItems').href=peek.href;
  peek.querySelector('img').src='/gallery/faces/b'+(current?.face||'11')+'.svg';
  peek.querySelector('strong').textContent=current?'有人分享了'+current.material+' ↗':'查看共享旧物 ↗';
}
