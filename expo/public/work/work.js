import {describe,kinds} from './catalog.js';
import {exhibits,designs,boxLink} from '../shared/journey.js';
import {prepareNote,saveNote} from './note.js';
import {savePrint} from './save.js';
import {localRecipe,storeRecipe} from '../shared/archive.js';
import {snapshot,unpack,openShare} from './share.js';

const $=selector=>document.querySelector(selector);
const params=new URLSearchParams(location.search);
const kind=params.get('kind') || 'lamp';
const fromShelf=params.get('from')==='models';
const cabinet=params.get('from')==='cabinet';
const fromGallery=cabinet || fromShelf || params.get('from')==='gallery';
const exhibit=Object.fromEntries(exhibits.map(({kind,code})=>[kind,code]));
function loadPick(){
  try { return JSON.parse(sessionStorage.getItem('speedwell.pick.v1')); }
  catch { return null; }
}
const shareTag=location.hash.includes('~')?location.hash.slice(location.hash.indexOf('~')):'';
const sourcePick=fromGallery?null:loadPick();
const pick=shareTag?unpack(kind,shareTag.slice(1)):sourcePick?.kind===kind?sourcePick:null;
const design=shareTag&&!pick?null:describe(kind,pick);
const saved=params.get('from')==='mine'&&shareTag?localRecipe(kind,shareTag.slice(1)):null;
const personal=saved||(!shareTag&&pick);
function continueLink(){
  if(!personal?.workspace)return '../make/#studio';
  const {id,ref,example}=personal.workspace;
  const q=new URLSearchParams({resume:personal.workspace.originalItems||pick.basket.map(i=>i.id).join(','),sheet:id,version:pick.version,kind});
  if(ref)q.set('ref',ref);
  if(example)q.set('example','1');
  return '../make/?'+q+'#studio';
}
const viewer=$('#viewer'), recipe=$('#recipe'), back=$('.back');
let model, loading, readingPosition;
const fallback=()=>{
  viewer.className='static';
  const image = new Image();
  image.id='poster';
  image.alt=design.name+'的组装与拆解示意图';
  image.src='images/'+design.id+'-3d.webp';
  const stage=document.createElement('section');
  stage.id='stage';
  stage.append(image);
  const note=document.createElement('p');
  note.id='fallback';
  note.textContent='当前设备显示原型对照图，仍可带走秘方。';
  viewer.replaceChildren(stage,note);
};
// Use stills in the wings, and only create WebGL for the current exhibit.
function setupCabinet(){
  document.body.classList.add('cabinet');
  const shelf=document.createElement('aside');
  shelf.id='exhibits';
  shelf.setAttribute('aria-label','换一件拆开看');
  for(const key of kinds){
    const piece=describe(key);
    const link=document.createElement('a');
    link.href='./?kind='+key+'&from=cabinet';
    link.title=piece.name;
    link.setAttribute('aria-label','拆开'+piece.name);
    if(key===kind)link.setAttribute('aria-current','page');
    const img=new Image();
    img.src='images/'+key+'-thumb.webp';
    img.alt='';
    link.append(img);
    shelf.append(link);
  }
  viewer.after(shelf);
  const waiting=$('.waiting');
  waiting.replaceChildren(shelf.querySelector('[aria-current] img').cloneNode());
  waiting.setAttribute('aria-label','正在展开'+design.name);
  const title=document.createElement('a');
  title.id='cabinetAll';
  title.href='models.html';
  title.textContent='3D 展柜';
  $('.bar').append(title);
  const current=shelf.querySelector('[aria-current]');
  if(shelf.scrollWidth>shelf.clientWidth) shelf.scrollLeft=current.offsetLeft-(shelf.clientWidth-current.offsetWidth)/2;
}
function showModel(){
  if (loading) return;
  document.body.dataset.work=design.id;
  loading=Promise.all([import('./model/viewer.js'),import('./model/'+design.id+'.js')])
    .then(([{mount},builder])=>{
      model=mount(design,builder.default);
      if(!recipe.hidden)document.title=design.name+' · DIY 秘方';
    })
    .catch(fallback);
}
function setText(selector,value) {
  $(selector).textContent=value;
  $(selector).hidden=!value;
}
function addRow(selector,value) {
  const row=document.createElement('li');
  row.textContent=value;
  $(selector).append(row);
  return row;
}
// SVG drafts travel as images only. Never insert their markup into the page.
function useDraft(src) {
  if(!src)return;
  const draft=$('#sketch');
  draft.onerror=()=>{
    draft.hidden=true;
    $('#photo').hidden=false;
    draft.parentElement.classList.remove('original');
  };
  try {
    const header=src.slice(0,src.indexOf(','));
    const content=src.slice(header.length+1);
    const svg=/;base64/i.test(header)?new TextDecoder().decode(
      Uint8Array.from(atob(content),c=>c.charCodeAt(0))
    ):decodeURIComponent(content);
    if(!/^\s*<svg[ >]/i.test(svg)) return;
    const normalized=svg.replace(/<svg(?![^>]*\sxmlns=)/i,'<svg xmlns="http://www.w3.org/2000/svg"');
    draft.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(normalized);
  }catch{return;}
  draft.hidden=false;
  if (!design.id || design.changes.length) {
    draft.parentElement.classList.add('original');
    $('#photo').hidden=true;
  }
}
function isCommunitySample(part){
  const original=personal?.workspace?.originalItems;
  return part.brought && original && !original.split(',').includes(part.stock);
}
function setupWorkshop(){
  const dialog=$('#workshopView');
  const title=design.name+' · '+(design.version?'v'+design.version:'示例稿');
  const selected=design.supplies.filter(p=>p.brought);
  const missing=design.supplies.filter(p=>!p.brought);
  const rows=[
    ['设计',design.item+' → '+design.to+(design.changes.length?'，'+design.changes.join('，'):'')],
    ['计划保留 '+design.retainLabel,design.retained.map(p=>{
      const name=p.quantity>1?p.short.replace(/^双/,'')+' × '+p.quantity:p.short;
      return name+'（'+p.now+'）';
    }).join('、')],
    ['已选 '+selected.length+' 项',selected.map(p=>(p.selectedName||p.short)+(isCommunitySample(p)?'（社区示例）':'')).join('、')||'暂无'],
    ['待补 '+missing.length+' 项',missing.map(p=>p.short).join('、')||'已选齐，仍需试配'],
    ['请工坊核对','旧件实测尺寸、结构和固定方式。'+design.note],
    ['请回复','哪些零件可沿用？还需补哪些材料？请分列材料费、加工费和试制工期。']
  ];
  $('#workshopTitle').textContent=title;
  const body=$('#workshopDetails');
  for(const [key,value] of rows){
    const label=document.createElement('dt'),field=document.createElement('dd');
    label.textContent=key;
    field.textContent=value;
    body.append(label,field);
  }
  $('#tryDIY').onclick=()=>{
    $('#try').focus({preventScroll:true});
    $('#try').scrollIntoView({block:'start'});
  };
  $('#workshop').onclick=()=>dialog.showModal();
  $('#saveWorkshop').onclick=()=>{
    const lines=['工坊询样单 · 草稿未发送',title,...rows.map(row=>row.join('　'))];
    const file=new Blob([lines.join('\n\n')],{type:'text/plain;charset=utf-8'});
    const link=document.createElement('a');
    link.download=title+' · 工坊询样单.txt';
    link.href=URL.createObjectURL(file);
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
}
function setupRecipe(){
  setupWorkshop();
  setText('#recipe h1',design.name);
  setText('#intro',design.intro);
  prepareNote(design);
  if(personal?.keepsake)setText('#memory',personal.keepsake);
  if(personal?.workspace&&design.original){
    const passport=document.createElement('a');
    passport.href='../box/?passport='+design.original;
    passport.textContent='查看旧物护照 ↗';
    passport.className='passport-link';
    $('.keepsake').after(passport);
  }
  if(personal?.workspace){
    $('#end a').href=continueLink();
    $('#mine').textContent='已存入我的作品 ↗';
  }
  const authorship=[design.item+' → '+design.to,
    design.designer?'与'+design.designer+'一起设计':'',design.version?'v'+design.version:''
  ].filter(Boolean).join('　·　');
  setText('#authorship',authorship);
  setText('#revision',design.changes.join('，'));
  const photo=$('#photo');
  photo.src='images/'+design.image;
  photo.alt=design.name+'设计示意图';
  useDraft(design.sketch);
  setText('#keep',design.kind==='denim'?'留下这两块布':'从'+design.item+'留下');
  for(const [target,label] of [['#keep',design.retainLabel],['#supplyTitle',design.supplyLabel]]){
    const count=document.createElement('small');
    count.textContent=label;
    $(target).append(count);
  }
  setText('#unused',design.aside);
  for (const part of design.retained) {
    const row=addRow('#retained',part.quantity>1?part.short.replace(/^双/,'')+' × '+part.quantity:part.short);
    const role=document.createElement('span');
    role.textContent=part.now;
    row.append(role);
  }
  for (const part of design.supplies) {
    const row=addRow('#supplies',part.short);
    if (part.brought) {
      const status=document.createElement('em');
      status.textContent=isCommunitySample(part)?'社区示例已选':part.source;
      row.append(status);
    }
    const role=document.createElement('span');
    role.textContent=part.now;
    row.append(role);
  }
  for(const step of design.steps)addRow('#steps',step);
  const caution=document.createElement('strong');
  caution.textContent='动手前留意';
  $('#caution').append(caution,design.note);
}
function route(){
  const sheet=!design.id||location.hash==='#recipe'+shareTag;
  const inspecting=location.hash==='#parts'+shareTag;
  if (inspecting && !recipe.hidden) readingPosition=window.scrollY;
  $('#pick').href='#recipe'+shareTag;
  $('#seeParts').href='#parts'+shareTag;
  if (sheet&&model&&!viewer.hidden && readingPosition===undefined) {
    const portrait=model.portrait();
    if(portrait){
      $('#photo').src=portrait;
      $('#photo').hidden=false;
      $('.portrait').classList.remove('original');
    }
  }
  if(sheet)model?.pause();
  document.body.classList.toggle('sheet',sheet);
  const progress=$('sw-stem');
  progress.hidden=!design.picked || fromGallery || Boolean(shareTag);
  progress.setAttribute('step',sheet?'5':'4');
  viewer.hidden=sheet;
  recipe.hidden=!sheet;
  $('#end').hidden=!sheet;
  $('#pick').hidden=sheet;
  $('#workActions').hidden=sheet||inspecting;
  $('#remake').hidden=Boolean(saved)||!(fromGallery || shareTag);
  $('#take').hidden=!sheet;
  setText('#feedback','');
  if(inspecting){
    back.href='#recipe'+shareTag;
    back.textContent='← 继续读秘方';
  }else if(sheet&&design.id){
    back.href='#structure'+shareTag;
    back.textContent=design.id==='murmur'?'← 回到耳语灯':'← 看成品';
  }else if(cabinet && params.has('passport')){
    back.href='../box/?passport='+encodeURIComponent(params.get('passport'));
    back.textContent='← 回旧物护照';
  }else if(cabinet && !exhibit[kind]){
    back.href='models.html';
    back.textContent='← 全部作品';
  }else if(fromShelf){
    back.href='models.html';
    back.textContent='← 全部作品';
  }else if(saved){
    back.href='../mine/';back.textContent='← 我的作品';
  }else if(params.get('from')==='community'){
    back.href='../community/#shared';back.textContent='← 社区作品';
  }else if(fromGallery || shareTag || !design.picked){
    back.href=exhibit[kind]?'../gallery/?show='+exhibit[kind]:'../gallery/';
    back.textContent='← 回画廊';
  }else {
    back.href=continueLink();
    back.textContent='← 回画布';
  }
  document.title=design.name+(sheet?' · DIY 秘方':' · 3D 拆解')+' | 废墟里的婆婆纳';
  if (!sheet) {
    showModel();
    loading.then(()=>{
      if (viewer.hidden || !model) return;
      if (inspecting || (cabinet && !location.hash)) model.inspectAssembly(true);
      else if (location.hash==='#structure'+shareTag && model.gather) model.gather();
      else if (model.expanded) model.inspectAssembly(false);
    });
  }
  window.scrollTo(0,sheet ? readingPosition??0 : 0);
  if(sheet)readingPosition=undefined;
}
if (design) {
  const origin=designs.find(row=>row.kind===kind);
  const passItem=params.get('passport');
  const fromPass=cabinet && (passItem===origin.item || (passItem==='stereo'&&origin.item==='headphone'));
  const remake=fromPass?boxLink(origin,'mine')+'&passportItem='+passItem:
    origin.modelOnly?boxLink(origin,'mine'):'../gallery/?show='+origin.code+'&make=1';
  $('#remake').href=remake;
  if(pick && (!shareTag || saved)){
    const code=shareTag?shareTag.slice(1):snapshot(kind,pick);
    if(saved || storeRecipe(kind,code,false,pick)){
      $('#mine').textContent='已存入我的作品 ↗';
      $('#publish').hidden=false;
      $('#publish').onclick=()=>{
        if(storeRecipe(kind,code,true))location.assign('../community/#shared');
        else setText('#feedback','没能分享这份秘方。你可以扫码带走。');
      };
    }
  }
  if (!design.picked||(shareTag&&!saved)){
    const start=$('#end a');
    start.href=remake;
    start.textContent='我也想做一个 ↗';
  }
  if(cabinet)setupCabinet();
  setupRecipe();
  route();
  window.addEventListener('hashchange',()=>{
    const nextTag=location.hash.includes('~')?location.hash.slice(location.hash.indexOf('~')):'';
    if(nextTag!==shareTag)location.reload();
    else route();
  });
  $('#markdown').onclick=async()=>{
    const button=$('#markdown');
    button.disabled=true;
    try{ await saveNote(design); }
    catch{ setText('#feedback','笔记没能下载，请再试一次。'); }
    finally{ button.disabled=false; }
  };
  $('#print').onclick=()=>window.print();
  $('#share').onclick=()=>{
    if(!openShare(design,pick))setText('#feedback','这份秘方暂时无法分享，可以保存长图。');
  };
  let notice;
  $('#save').onclick=async()=>{
    const save=$('#save');
    clearTimeout(notice);
    save.disabled=true;
    save.textContent='生成中…';
    try {
      await savePrint(design);
      setText('#feedback','');
      save.textContent='已生成 ✓';
    } catch {
      save.textContent='再试一次';
      setText('#feedback','图片没有保存成功。可以用浏览器的打印功能另存 PDF，或扫码打开秘方。');
    } finally {
      save.disabled=false;
      notice=setTimeout(()=>{save.textContent='保存长图 ↓'},2200);
    }
  };
} else {
  back.href='../gallery/';
  back.textContent='← 回画廊';
  viewer.hidden=false;
  setText('.waiting',shareTag?'秘方链接不完整，请重新扫码。':'这件作品还没有秘方。');
}
