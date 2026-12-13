import {inspirations} from '../make/inspiration.js';
import {products} from '../make/kit.js';
import {describe} from '../work/catalog.js';
import {recipes} from '../shared/archive.js';
import {unpack} from '../make/recipe-code.js';
import {family} from '../shared/journey.js';

// 值得先看看的部位，仅用于激发想法。实际保存状况由物主判断。
const parts={
  headphone:'头梁、两只耳罩、音量旋钮', phone:'旧主板、镜头和外壳', denim:'后袋、明线和磨白的裤脚',
  toy:'铁皮外壳、发条柄和掉漆的纹样',ball:'球面的绒毛和白色弧线',scissors:'绿色手柄和两个指环',
  pencil:'两端的笔芯和彩色笔杆',key:'钥匙头的小孔和磨损的齿纹',bear:'绒布、耳朵和衣服上的花纹',
  spoon:'木纹和弯曲的勺柄',remote:'按键、数字和塑料外壳',cassette:'透明盒壳、标签和两个卷轴',
  sock:'罗纹袜口和针织布',cap:'帽沿和针织面料',comb:'梳齿和手柄',spatula:'木铲的平面和挂孔',
  mug:'杯把、杯身和花纹',tape:'环形纸芯',cube:'彩色方块和贴纸',pliers:'蓝色握柄和转轴',
  driver:'手柄和金属杆',album:'相盒、内衬和旧标签',calculator:'数字键和显示窗',hanger:'弯钩和肩部的弧线',
  glasses:'镜框、鼻托和镜腿',opener:'金属开口和手柄',fork:'弯曲的叉柄和齿间的空隙',ruler:'刻度、木片和活动关节',
  brush:'刷毛和手柄',pouch:'拉链、内衬和外层布料',flask:'壶身、壶盖和提手',book:'硬封面、书脊和空白页',
  clock:'表盘、指针和外圈',disk:'标签、方形外壳和金属滑片',lock:'锁梁和锁身',racket:'木拍、胶皮和手柄',block:'木块和印在上面的字母'
};
const prefix='speedwell.passport.';
function read(id){
  try{return JSON.parse(sessionStorage.getItem(prefix+id))||{}}catch{return {}}
}
function plansFor(id){
  const links=[];
  for(const {kind,code} of recipes()){
    const pick=unpack(kind,code);
    if(!pick)continue;
    const src=products[kind].src;
    const original=pick.basket.find(i=>i.id===src)??pick.basket.find(i=>family(i.id)===src);
    if(original?.id!==id)continue;
    const {supplies}=describe(kind,pick);
    const selected=supplies.filter(p=>p.brought).map(p=>p.selectedName||p.short);
    const label=selected.length?' · 已选'+selected.join('、'):' · 未选辅料';
    links.push({name:products[kind].name+'（第 '+pick.version+' 稿）'+label,href:'/work/?kind='+kind+'&from=mine#recipe~'+code});
  }
  return links;
}

export function mountPassports(items,bag,toggle,visible){
  const $=id=>document.getElementById(id);
  const dialog=$('passport'),note=$('myNote'),reused=$('reused');
  const grams=$('reuseGrams');
  function showReuse(){
    $('reuseDetails').hidden=!reused.checked;
    grams.disabled=!reused.checked;
    grams.value=current.record.grams??'';
    $('weightHint').textContent='';
  }
  const recorded=new Set(visible.filter(item=>!item.reserved).map(item=>item.id));
  let current;
  function updateStats(){
    const records=Array.from(recorded,read);
    const added=records.filter(x=>x.added).length;
    $('sampleCount').textContent='示例旧物 '+(records.length-added)+' 件';
    $('recordCount').textContent='我添加的 '+added+' 件';
    $('reuseCount').textContent='已重新用上 '+records.filter(x=>x.reused).length+' 件';
  }
  function save(){
    if(!current)return;
    try{
      sessionStorage.setItem(prefix+current.item.id,JSON.stringify(current.record));
      $('savedNote').textContent='已保存在当前标签页';
      updateStats();
    }catch{$('savedNote').textContent='当前标签页无法保存记录'}
  }
  function open(item,piece,added=false){
    const record=read(item.id);
    current={item,piece,record};
    $('savedNote').textContent='记录只保存在当前标签页';
    if(added){
      recorded.add(item.id);
      record.added ||= new Date().toLocaleDateString('zh-CN');
      save();
    }
    const id=family(item.id);
    const number=items.findIndex(i=>i.id===item.id)+1;
    $('serial').textContent='No. '+String(number).padStart(3,'0');
    $('origin').textContent=record.added?'示例相册添加　'+record.added:'示例记录';
    $('passName').textContent=item.name;
    $('passImage').src=item.src;
    $('passImage').alt=item.name;
    $('keepParts').textContent=parts[id];
    note.value=record.note||'';
    note.placeholder=id==='headphone'?'比如，第一次兼职赚了钱，我给自己买了这副耳机。':'什么时候得到的？有什么舍不得扔的地方？';
    reused.checked=!!record.reused;
    showReuse();
    $('secondLife').value=record.use||'';
    const plans=plansFor(item.id);
    const list=$('passPlans');
    list.replaceChildren();
    $('plansTitle').textContent=plans.length?'我的再利用方案':'还能做什么';
    if(plans.length){
      for(const plan of plans){
        const link=document.createElement('a');
        link.href=plan.href;link.target='_top';link.textContent=plan.name+' ↗';
        list.append(link);
      }
    }else{
      for(const [kind,product] of Object.entries(products)){
        if(product.src!==id)continue;
        const link=document.createElement('a');
        link.href='/work/?kind='+kind+'&from=cabinet&passport='+item.id;
        link.target='_top';link.textContent=product.name+' ↗';
        list.append(link);
      }
      if(!list.childElementCount)list.textContent=inspirations([item]).map(i=>i.title).join('、');
    }
    $('passSelect').textContent=bag.has(item.id)?'取消选中':'选中这件';
    $('passDesign').textContent=bag.list().some(it=>it.id!==item.id)?'和已选物品一起设计 ↗':'用它设计 ↗';
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  note.oninput=()=>{current.record.note=note.value;save()};
  reused.onchange=()=>{
    current.record.reused=reused.checked;
    if(!reused.checked)delete current.record.grams;
    showReuse();
    save();
  };
  grams.oninput=()=>{
    const measured=grams.valueAsNumber>0;
    if(measured)current.record.grams=grams.valueAsNumber;
    else delete current.record.grams;
    $('weightHint').textContent=grams.validity.badInput||(!measured&&grams.value)
      ?'请填写大于零的克数。':'';
    save();
  };
  $('secondLife').oninput=()=>{current.record.use=$('secondLife').value;save()};
  $('closePass').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  dialog.onclose=()=>current?.piece?.focus({preventScroll:true});
  $('passSelect').onclick=()=>{
    const {item,piece}=current;
    dialog.close();
    toggle(item,piece);
  };
  $('passDesign').onclick=()=>{
    const {item}=current;
    if(!bag.has(item.id))toggle(item);
    dialog.close();
    const url=new URL($('proceed').href);
    url.searchParams.set('passport',item.id);
    window.top.location.assign(url.href);
  };
  updateStats();
  window.addEventListener('pageshow',e=>{
    if(!e.persisted)return;
    updateStats();
    if(dialog.open&&current)open(current.item,current.piece);
  });
  return open;
}
