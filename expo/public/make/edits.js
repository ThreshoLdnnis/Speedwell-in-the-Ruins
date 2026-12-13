export const palette={
 '米白':'#f4ead5','奶油':'#ffedc4','白':'#faf9f4','灰':'#a1a3a3','银':'#c1c7cd','黑':'#303137','棕':'#97613f','咖啡':'#83543c','原木':'#deac7a','胡桃木':'#885031','金色':'#d7ad54',
 '橙':'#f68a3e','橘':'#f98c49','黄':'#ffda57','粉':'#f5aabc','玫瑰红':'#d34d73','酒红':'#9f3043','红':'#e45445',
 '深蓝':'#24468e','天蓝':'#88cafa','浅蓝':'#a2ceff','蓝':'#609ae7','紫':'#ae97dc','墨绿':'#28654e','薄荷绿':'#91cfb1','深绿':'#317955','绿':'#83b869','青':'#5eb5b3'
}
const colors=Object.keys(palette).sort((a,b)=>b.length-a.length)
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))

const lit={light:'#ffdf82',brightness:.9};
const plant={leaf:'#a4bf6c',bloom:null};
export const defaults={
 accordion:{shell:'#454743',...lit},
 lamp:{shell:'#454743',tilt:13,drop:0,dial:1,...lit,ray:'#dfa725',paper:false},
 moss:{shell:'#434441',...plant,handle:true},speaker:{shell:'#e5ad7c',handle:true,dial:0},
 clock:{shell:'#ae8254',bloom:'#749ad2'},denim:{shell:'#496383',...lit},toy:{shell:'#c6bba7',...plant,bloom:'#749ad2',power:true},
 garden:{shell:'#383936',...plant},nightlight:{shell:'#484a4c',...lit},frame:{shell:'#bd9663',bloom:null}
};
const part={accordion:'耳罩',lamp:'灯罩',moss:'盆身',speaker:'箱体',clock:'木托',denim:'口袋',toy:'底座',frame:'边框',garden:'盒身',nightlight:'外壳'};
export function revise({kind,options},text){
 const next={...options};
 const changes=new Map();
 const unknown=[];
 const actions=(prop,value,note)=>{
   if(!(prop in next)) return false;
   next[prop]=value;
   if(value===options[prop])changes.delete(prop);
   else changes.set(prop,note);
   return true;
 };
 const match=(s)=>colors.find(c=>s.includes(c));
 // Interpret a request in clauses. Adjacent noun phrases can name separate parts.
 const partText=text.replace(/能不能|可不可以|能否/g,'可以')
   .replace(/(旋钮|音量键|开关|灯头|提手|灯罩)([，,。]\s*(?:可以|再|想|请)?(?:把|让)?)它/g,'$1$2$1')
   .replace(/摸黑|天黑|黑夜|黑暗|半夜|深夜|白天|白纸|明白|有点黑|黑漆漆|蓝牙|绿植|红外/g,'')
   .replace(/不想加|不希望加|不要再加/g,'不加')
   .replace(/调低(?:一点|一些)?亮度|把亮度调低/g,'调暗')
   .replace(/调高(?:一点|一些)?亮度|把亮度调高/g,'调亮')
   .replace(/(别|不要|不用)(太|那么|这么)?亮/g,'调暗').replace(/(不要|别)太白/g,'调暖')
   .replace(/(?:灯光|光线|光|色温)(?:别|不要|不用|不想要)(?:那么偏|太偏|太|那么|这么)?(?:白|冷)(?:光|色)?|(?:别|不要|不用|不想要)(?:太|那么|这么)(?:白|冷)(?!色)/g,'调暖')
   .replace(/(?:不要|别|不用)(?:太|那么|这么)(?:暖|黄)(?:光)?/g,'冷白光')
   .replace(/(冷|白)光(不要|去掉)/g,'暖光').replace(/(不要|移除|去掉)(冷|白)光/g,'暖光')
   .replace(/(太|有点|比较)(晃眼|刺眼)/g,'调暗').replace(/(再|更)把/g, '，把')
   .replace(/(别|不要|不用|不想|不能|不希望)(?:把|让|动|改|换成)([^，。；,]*)/g,'别动')
   .replace(/(?:灯光|光线|光|亮度)(?:再|可以|稍微|还是|请)?(?:调低|调小|降低|减小|变暗|暗点|低一点|低些|低点)/g,'调暗')
   .replace(/(?:灯光|光线|光|亮度)(?:再|可以|稍微)?(?:调高|调大|提高|增加|高一点|高些|高点)/g,'调亮')
   .replace(/色温(?:调低|降低|低一点|再低点)/g,'调暖')
   .replace(/色温(?:调高|升高|高一点|再高点)/g,'冷白光')
   .replace(/(旋钮|开关)(?:不要|别|不用)(?:太|那么|这么)(大|小)/g,(_,noun,size)=>noun+(size==='大'?'缩小':'放大'))
   .replace(/(灯头|灯臂)(?:不要|别|不用)(?:太|那么|这么)(高|低)/g,(_,noun,size)=>noun+(size==='高'?'降低一点':'抬高'))
   .replace(/(点|些|暗|暖|亮|冷|端|小|大|低|高|色|紧|了|要|再把|并把|和把|也把|再让|然后让)(灯头|灯臂|旋钮|音量键|灯光|亮度|光线|色温)(?=(?:能否|能不能|可以|再|也|更|往|调|变|压|放|暖|亮|低|高|暗|小|大|加|向|朝))/g,'$1，$2');
 for(const raw of partText.split(/[，,。；;、\n]|然后|同时|并且|另外|其余/)){
  const s=raw.trim();
  if(/(?:别|不要|不用|不想|不必|不需|不能).{0,11}(?:调亮|调暗|调暖|往下|往上|朝下|抬高|降低|压低|加高|调低|调高|移到|转向|向左|向右|更大|更小|再大|再小|放大|缩小|变大|变小|大一点|小一点|亮一点|高一点|低一点)/.test(s))continue;
  if(!s||/不用改|先不改|不(需|要)改|不变|不用动|别动|不要动|保持原样|照旧/.test(s))continue;
  let hit=false;
  const set=(...args)=>{if(actions(...args))hit=true};
  const remove=/不要|不希望|不打算|不想要|去掉|去除|取消|删掉|不用|移除|拆掉|拿掉|不加|别加/;
  if(/不要去掉|别去掉|别拿掉|不去掉|不能去掉|不要(?:放大|变大|缩小|降低|抬高)|别(?:放大|变大|缩小|降低|抬高)|不用(?:放大|变大|缩小|降低|抬高)/.test(s))continue;
  const without=remove.test(s)||/别用|不想换|不喜欢/.test(s);
  const dial=/旋钮|转钮|旋扭|音量键|开关/.test(s);
  const bloom=/花(朵|瓣|换|改|做)|加.*花|开花|插花|种.*花|小花|压花|朵.*花|去掉花|不要花|花的颜色/.test(s);
  const leaf=/苔藓.{0,3}(换|改|用|变)|叶子|叶片|植物|苔藓颜色/.test(s);
  const light=/灯光|光线|发光|光色|色温|[暖冷白红蓝黄橙紫粉绿]光|光(再|改|换|调|变|可以)|照明/.test(s)&&!/灯罩|外壳/.test(s);
  const c=match(s.replace(/偏白|太白|太黄|冷白/gu,''));
  const tone=c&&(c.endsWith('色')||c.endsWith('木')?c:c+'色');
  if(c&&!dial&&!without&&!bloom&&!light&&!leaf){
    set('shell',palette[c],part[kind]+'换成'+tone);
  }
  if(bloom){
    const value=without?null:palette[c]||'#f4b3c2';
    set('bloom',value,value?'添了'+(tone||'粉色')+'小花':'去掉了花');
  }
  if(c&&leaf&&!without)set('leaf',palette[c],'苔藓调成'+tone);
  if('handle' in next && /提手|头梁|手柄|把手|提梁|提带|手提/.test(s)){
    set('handle',!without,without?'去掉了提手':'留着头梁做提手');
  }
  if(dial&&'dial' in next&&!/不要太|不用太/.test(s)){
    const removeDial=/(?:去掉|移除|拆下|拆掉|取消|不要|别用|删掉|拿掉|不用|去除)(?:了|这|那|个|原来的|金属|音量|大|小)*(?:旋钮|旋扭|转钮|开关|音量键)(?:了|吧|[。！!?？]|$)|(?:旋钮|旋扭|转钮|开关|音量键)(?:就|也|先)?(?:去掉|移除|拆掉|取消|不要了|删掉|不留了|拿掉)/.test(s);
    if(without&&!removeDial)continue;
    const inc=/大|粗|宽|好拧|好摸|方便摸|容易摸|方便找|显眼|容易找到|好找/.test(s);
    const dec=/小|细/.test(s);
    if(!inc&&!dec&&!removeDial&&!/加|装|留|恢复|放上|用回|还原|换回/.test(s))continue;
    const v=removeDial?0:inc?clamp((next.dial||.85)+.4,.55,kind==='lamp'?1.55:1.25):dec?
     clamp((next.dial||1)-.35,.55,1.55):next.dial||1;
    set('dial',v,!v?'去掉了旋钮':!next.dial?'加上音量旋钮':v>next.dial?'旋钮放大了':'旋钮缩小了');
  }
  if('brightness' in next){
    if(/暗一点|暗一些|调暗|柔和|柔一点|柔些|不刺眼|太亮|调低亮度|调弱|再暗|降.*亮度|暗些|柔光|光暗|光弱/.test(s))set('brightness',clamp(next.brightness-.36,.18,1),'光调暗了');
    else if(/调亮|亮一点|亮一些|亮点|亮些|调高亮度|再亮|不够亮/.test(s))set('brightness',1,'光调亮了');
    let hue,hueName;
    if(/暖|温馨|偏黄/.test(s)&&!without&&!/灯罩.*暖/.test(s)){
      hue=['#ffad52','#ff823c'].includes(next.light)?'#ff823c':'#ffad52'; hueName='改用暖光';
    }else if(/冷光|冷白|冷一点|冷些|偏冷|冷色|白光/.test(s)&&!without){hue='#c7edff';hueName='改用冷白光'}
    else if(light&&c&&!without){hue=palette[c];hueName='灯光换成'+tone}
    if(hue){set('light',hue,hueName);if(kind==='lamp')next.ray=hue}
  }
  if(kind==='toy'){
    if(/不(?:想|要|能)?(?:接|通|用|碰|带|连)电|不要电|别接电|木盖|去掉灯盖/.test(s))set('power',false,'用木盖换下灯盖，不接电');
    else if(/可以接电|加回灯盖|换成灯盖|恢复供电/.test(s))set('power',true,'木盖换回灯盖');
  }
  if(kind==='lamp'){
    if(/纸罩|纸灯|折纸|纸质|风琴|褶皱|纸做|纸糊|加.*灯罩|去掉.*灯罩/.test(s)){
      set('paper',!without,without?'取下了折纸罩':'添了折纸灯罩');
    }
    if(/向左|往左|朝左|左转|照左|偏左/.test(s))set('tilt',clamp(next.tilt+22,-24,43),'灯头转向左边');
    else if(/向右|往右|朝右|右转|照右|偏右/.test(s))set('tilt',clamp(next.tilt-22,-24,43),'灯头转向右边');
    else if(/朝下|向下照|垂直|摆正/.test(s))set('tilt',0,'灯头朝下照');
    if(!/亮度|色温|光线|灯光|功率|价格|预算|成本|造价|旋钮|开关/.test(s)&&!without){
      if(/压低|降低|降下来|降下去|低一点|低一些|矮|缩短|下移|往下|降一点|短一点|低些|低点|调低|放低/.test(s))set('drop',clamp(next.drop+32,-22,60),'灯头压低了');
      else if(/高一点|调高|高一些|高点|抬高|升高|拉长|往上|上移|加高|长一点/.test(s))set('drop',clamp(next.drop-28,-22,60),'灯头抬高了');
    }
  }
  if(!hit)unknown.push(s);
 }
 return {options:next,changes:Object.fromEntries(changes),summary:[...changes.values()].join('，'),missed:unknown.join('，')};
}


// Resolve changes per property. A paraphrased suggestion must not erase a change
// expressed directly, and it cannot override an explicit refusal.
export function combineEdits(text,direct,model){
 if(!direct)return model;
 const options={...direct.options},changes={...direct.changes};
 const clauses=text.replace(/能不能|可不可以/g,'可以').split(/[，,。；;、\n]/);
 const topics={dial:/旋钮|旋扭|转钮|开关/,shell:/外壳|罩子|灯罩|颜色|布面|木托|边框|箱体|颜色|改色/,
   drop:/灯头|头梁|高度|灯臂/,tilt:/灯头|朝向|方向/,brightness:/亮|光|暗/,light:/光|色温/,paper:/折纸|灯罩|纸/,
   handle:/提手|头梁/,leaf:/叶|苔/,bloom:/花/,power:/接电|电源|灯盖/};
 for(const [k,note] of Object.entries(model.changes)){
   if(k in changes)continue;
   if(clauses.some(c=>topics[k]?.test(c)&&/别|不要|不用|不想|不能|保持|保留|不动|不变|照旧|不希望/.test(c)))continue;
   if(k==='dial'&&!model.options.dial&&!/去|拆|拿|删|移|取消|不留/.test(text))continue;
   if(k==='drop'&&'brightness' in changes&&!/灯头|灯臂|整盏|头梁/.test(text))continue;
   options[k]=model.options[k];changes[k]=note;
   if(k==='light'&&'ray' in options)options.ray=model.options.ray;
 }
 return {options,changes,summary:Object.values(changes).join('，'),missed:direct.missed};
}
