import {describe} from '../work/catalog.js';
import {sketchURL} from './art.js';
import {element,img,title,button} from './board.js';

const $=s=>document.querySelector(s);
const display=p=>p.quantity>1?p.short.replace(/^双/,'')+' × '+p.quantity:p.short;
const material=(s,basket)=>describe(s.kind,{kind:s.kind,basket,options:s.options,version:s.version,limit:s.limit});
const list=items=>items.length<3?items.join('和'):items.join('、');
export const asksSupplies=text=>/(要|缺|买|补|准备)(些|点)?(什么|哪些|啥|哪几|几样|多少)|还缺|还差|需要(补|准备|买)|用料|材料单|材料清单|配件清单|(什么|哪些|哪种|几种|多少)(材料|配件)|^(材料|配件)[?？]?$/.test(text);
export function materialReply(s,basket,text){
 const d=material(s,basket);
 if(/价格|多少钱|报价|预算|成本|费用/.test(text))return '工坊要先看哪些旧件能用，再按清单报价。';
 if(/多久|工期|时间/.test(text))return '工期要等工坊看过旧件才能定。'+d.steps[0];
 if(/安全|可行|能不能做|合适吗|散热|接电|稳不稳/.test(text))return d.note;
 if(asksSupplies(text)){
    const ready=d.supplies.filter(i=>i.brought),missing=d.supplies.filter(i=>!i.brought);
    return (ready.length?list(ready.map(p=>p.selectedName||p.short))+'已经选了。':'')+
      (missing.length?'还要准备'+list(missing.map(p=>p.short))+'。':'清单上的东西都选了，动手前还得试配。');
 }
 if(/做法|怎么做|怎么装|如何|怎么拆|怎么固定|尺寸/.test(text))return d.steps[0]+'我把其余步骤也写在材料单里了。';
 if(/旋钮/.test(text)&&s.kind==='lamp'&&s.options.dial)return '旧旋钮保留的是你用手拧的那一部分。要调节亮度，下面还得另配调光模块。';
 return d.intro+'可以在材料单上看看各个零件的去处。';
}

function sourceFor(p){
 if(/电源|灯芯|灯片|模块|蓝牙板|线材|时钟|供电/.test(p.short))return '请工坊选配';
 if(/折纸|布料|木盒|木托|木底|缝线/.test(p.short))return '可问工坊余料';
 if(/卡扣|紧固件|内托|内盆|柔光片/.test(p.short))return '可找适配标准件';
 return '可找社区闲置';
}
export function showSheet(s,basket,focus,toggleStock){
 const d=material(s,basket),name=title(s);
 const copy=[];
 $('#specTitle').textContent=name+' · 材料单';
 const section=element('section');
 const photo=img(sketchURL(s),name);
 photo.className='sketch';
 const change=Object.values(s.changes).join('，');
 const intro=change?change+'。':d.intro;
 copy.push(name,intro,'');
 section.append(element('p',intro,'description'));
 function group(caption,lines){
   if(!lines.length)return;
   section.append(element('h3',caption));
   const rows=element('ul');
   rows.append(...lines.map(t=>element('li',t)));section.append(rows);
   copy.push(caption,...lines,'');
   return rows;
 }
 group('留下来　'+d.retainLabel,d.retained.map(p=>display(p)+'　'+p.now));
 const shared=p=>s.sharedStock?.includes(p.stock);
 const offers={base:'水磨石底座',moss:'苔藓',stone:'小石子',box:'木盒'};
 if(s.kind==='lamp')Object.assign(offers,{clip:'灯头卡扣',panel:'灯片'});
 const rows=group('另配　'+d.supplyLabel,d.supplies.map(p=>{
   const source=shared(p)?'社区示例已选':p.brought?(p.source==='已选'?'已带来':p.source):offers[p.stock]?'可找社区闲置':sourceFor(p);
   return display(p)+'（'+source+'）　'+p.now;
 }));
 d.supplies.forEach((p,i)=>{
   if(!offers[p.stock]||p.brought&&!shared(p))return;
   const action=button(shared(p)?'撤回示例':'＋ 选用社区示例 · '+offers[p.stock],()=>toggleStock(p.stock),'stock-offer');
   action.dataset.stock=p.stock;
   rows.children[i].append(action);
 });
 if(d.aside){section.append(element('p',d.aside,'set-aside'));copy.push(d.aside,'')}
 group('先试一试',d.steps.map((step,i)=>i+1+'. '+step));
 const left=element('div',null,'spec-object');
 left.append(photo,element('h3','还要确认'),element('p',d.note,'verify'));
 copy.push('还要确认',d.note);
 const body=$('#specBody');
 body.replaceChildren(left,section);
 const dialog=$('#spec');
 $('#saveSpec').onclick=()=>{
    const a=element('a');
    a.href=URL.createObjectURL(new Blob([['废墟里的婆婆纳',...copy].join('\n')],{type:'text/plain;charset=utf-8'}));
    a.download=name+' · 材料单.txt';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 };
 $('#useSpec').onclick=()=>{dialog.close();focus(s)};
 if(!dialog.open){dialog.showModal();body.scrollTop=0}
 const hint=()=>{$('#scrollSpec').hidden=body.scrollTop+body.clientHeight>=body.scrollHeight-8};
 body.onscroll=hint;
 $('#scrollSpec').onclick=()=>body.scrollBy({top:body.clientHeight*.72,behavior:'smooth'});
 hint();
}
