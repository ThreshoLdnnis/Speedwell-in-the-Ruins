// The 3D labels and the take-home page refer to the same retained parts.
// A material in the basket still needs a fit check; it is not a purchase record.
const old = (short, was, now, quantity = 1) => ({short, was, now, quantity, old:true});
const add = (short, now, stock) => ({short, now, stock, old:false});
const electronic = '电池和带电部分请交给维修人员处理。先做不通电的样子，再请工坊核对尺寸、固定和电气方案。';

function lamp(o,basket) {
  const dial = o.dial !== 0;
  const cups = old('双耳罩','分在左右两边',dial?'一只做灯头，一只托旋钮':'一只做灯头，一只接底座',2);
  const band = old('金属头梁','架在头上','撑起灯头');
  const knob = dial ? old('音量旋钮','调音量','调亮度') : null;
  const base = add('水磨石底座','给灯臂配重','base');
  // 展开已选的单个配件，避免把一张灯片算成整组柔光灯芯。
  const splitLight=basket.has('panel');
  const light=splitLight?add('灯片','给灯头提供光源','panel'):add('柔光灯芯','灯片配柔光片','panel');
  const mounts=basket.has('clip')?[add('灯头卡扣','连接灯头和灯臂','clip'),add('紧固件','连接灯臂和底座')]:
    [add('卡扣和紧固件','连接灯头、灯臂和底座','clip')];
  const control = dial ? add('调光模块','连接旋钮和灯芯') : add('控制模块','与配套开关一起使用');
  const shade = o.paper ? add('折纸灯罩','另配的褶面外罩','paper') : null;
  return {
    id:'murmur', name:'耳语灯', item:'旧耳机', to:'床头灯', image:'murmur-lamp.jpg',
    intro:dial?'睡前听歌，你拧一下，把音量调小。以后读完一页书，伸手拧的还是它，这回暗下来的是灯光。':'沿着头梁的弧度，给床头留一盏灯。',
    mats:[cups,band,knob,base,light,control,shade],
    retained:[cups,band,knob].filter(Boolean),
    supplies:[base,light,...(splitLight?[add('柔光片','让灯片的光更均匀')]:[]),
      control,add('配套电源与线材','按灯芯与控制模块选配'),...mounts,shade].filter(Boolean),
    steps:[
      '先别拆耳机。量量两只耳罩的内径和头梁的跨度，照着耳罩的大小剪两个纸圆。',
      dial?'在一个圆心画上旋钮，放到床头试试伸手够不够得着。把另一片举到书页上方，看看灯头朝哪边合适。':'用一片纸圆试灯头的朝向，另一片留给底座。',
      '把纸样和旧件带给工坊，确认重心、灯芯散热和走线空间。'
    ],
    note:(dial?'头梁能不能撑稳灯头、旋钮能不能调光，还要实测。':'头梁能不能撑稳灯头，还要实测。')+(o.paper?'折纸和灯芯之间留出散热的空隙。':'')+'接电交给专业人员。'
  };
}
function accordion() {
  return {
    id:'accordion', name:'耳机风琴灯', item:'旧耳机', to:'折纸灯', image:'../../gallery/art/J1.webp',
    intro:'把两只耳罩轻轻拉开，光就从一层层纸褶里透出来。',
    retained:[old('双耳罩','贴在耳边','夹住纸褶的两端',2),old('金属头梁','架在头上','连接两只耳罩')],
    supplies:[add('折纸灯罩','让光透过纸褶'),add('柔光灯芯','照亮纸罩','panel'),
      add('配套电源与线材','按灯芯选配'),add('卡扣和紧固件','固定两端的纸褶')],
    steps:['把耳罩的轮廓描在纸上，剪两片纸样。','另取一条纸，来回折成风琴褶。把两端贴在纸样上，试试拉开多宽最好看。','把纸样和耳机带到工坊，核对头梁的开合幅度、纸罩固定方式和散热空间。'],
    note:'先用纸样试开合，不通电。灯芯与纸罩的间距、散热和接电请交给专业人员确认。'
  };
}
function moss(o) {
  const handle=o.handle!==false;
  return {
    id:'moss',name:'耳罩苔藓盆',item:'旧耳机',to:'小花盆',image:'work-moss.jpg',
    intro:handle?'两只耳罩各养一小片苔藓，头梁保留原来的弧度。':'两只耳罩分开摆，一只放窗台，一只留在书桌。',
    retained:[old('耳罩','贴在耳边','装入独立小内盆',2),...(handle?[old('头梁','固定耳罩','连接两只小盆')]:[])],
    supplies:[add('防水内盆','每只耳罩一只'),add('苔藓','铺在内盆里','moss'),
      add('小石子','沿边缘点缀','stone'),...(o.bloom?[add('小花','点在苔藓间')]:[])],
    steps:['先确认两只外壳已移除电子件，量出每只耳罩能放下的内盆尺寸。','把苔藓在内盆里摆好，再单独测试内盆有没有渗漏。',handle?'把内盆放回耳罩，检查两只盆摆放时是否平稳。':'分别放入两只耳罩，找个散射光充足的地方。'],
    note:'只用空外壳，电池交给维修人员处理。'+(handle?'搬动时托住两只耳罩，不要提着头梁。':'先确认两只耳罩都能稳稳放平。')
  };
}
function speaker(o) {
  const handle=o.handle!==false;
  return {
    id:'speaker',name:'耳罩小音箱',item:'旧耳机',to:'桌面音箱',image:'work-speaker.jpg',
    intro:'左右两只喇叭并排放，让声音从木盒里传出来。',
    retained:[old('喇叭单元','在左右耳罩里','并排留在箱体正面',2),
      ...(handle?[old('头梁','架在头上','做箱体上方的提手')]:[]),
      ...(o.dial?[old('音量旋钮','调耳机音量','放在箱体正面')]:[])],
    supplies:[add('木盒','做两只喇叭的箱体','box'),add('蓝牙板','接收音频信号','bluetooth'),
      add('匹配的功放与供电','根据喇叭规格选配'),add('支架与面网','保护喇叭单元')],
    steps:['请维修人员检查喇叭是否还能正常发声。','按喇叭直径剪两只纸圆，在木盒正面试排间距。','带着样板请工坊确认箱体容量、声学效果和供电。'],
    note:'耳机喇叭声音小，适合放在手边听。'+electronic
  };
}
function clock(o){
  const board=old('主板和镜头','藏在机壳里','保留原来的排列');
  const bay=old('电池仓','容纳电池','留给独立时钟屏');
  const flower=o.bloom===null?null:add('压花','夹在透明板里','flower');
  const cover=add('透明夹板和木托','支撑展示件');
  return {
    id:'amber',name:'琥珀屏',item:'旧手机',to:'桌面钟',image:'amber-keepsake.jpg',
    intro:'保留手机内部的排布，把原来放电池的位置留给时钟。',
    mats:[board,bay,flower??cover],retained:[board,bay],
    supplies:[flower,add('独立时钟与供电','占用原电池仓的空间'),cover].filter(Boolean),
    steps:['请维修人员先处理旧电池，确认哪些部件可以展示。','用纸样比对空仓和时钟屏的尺寸。',flower?'在纸样上确定压花的位置，交给工坊核对夹板间距和支架。':'带着纸样和空壳，交给工坊核对透明夹板的间距和支架。'],
    note:'先清除手机里的个人数据，旧电池交给专业渠道回收。'
  };
}
function denim(){
  const pocket=old('牛仔裤后袋','装钥匙','装一张照片');
  const fabric=old('旧棉布','穿在身上','围住灯架透光');
  const ribs=add('伞骨灯架','支撑布罩','ribs');
  return {
    id:'woven',name:'织光匣',item:'旧牛仔裤',to:'小夜灯',image:'woven-lantern.jpg',
    intro:'保留后袋的两行明线，装一张常看的照片。',
    mats:[pocket,fabric,ribs],retained:[pocket,fabric],
    supplies:[ribs,add('抽绳与缝线','让布罩可以单独取下'),add('灯芯','按支架与散热空间选型','panel'),add('配套电源','按光源规格选配'),add('木底托','托住灯架')],
    steps:['把照片放进旧后袋，看看竖着、横着分别露出多少。','量出袋口和灯架宽度，在纸样上标出后袋的位置。','请工坊核对布罩间距、光源散热和支撑，再决定裁片。'],
    note:'织物和照片要离灯芯远一点。接电前请工坊检查散热和防火。'
  };
}
function toy(o){
  const robot=old('铁皮玩具','收在抽屉里','摆进微景观');
  const cover=add('玻璃罩','围住景物','glass');
  const base=add('水磨石底座','支撑玻璃罩','base');
  return {
    id:'toy',name:'星穹舱',item:'旧玩具',to:'微景球',image:'toy-terrarium.jpg',
    intro:'留住玩具掉漆的地方，让它站在一小片苔藓中间。',
    mats:[robot,cover,base],retained:[robot],
    supplies:[cover,base,add('干苔藓','围在玩具脚边','moss'),add('小石子','沿底座边缘摆放','stone'),
      ...(o.bloom===null?[]:[add('干花','点缀苔藓')]),
      o.power?add('配套灯盖与供电','照亮罩内的景物'):add('木盖','盖住瓶口')],
    steps:['量玩具最宽和最高的地方，核对罩口尺寸。','把玩具和干苔藓排在纸样上，给四周留出空隙。',o.power?'请工坊核对罩口、底座和灯盖是否合适。':'用纸圈比对罩口和木盖尺寸，试好底座位置。'],
    note:(o.power?'玻璃罩放稳再装灯盖，给灯盖留出散热的空隙。':'这版不用接电，把玻璃罩放稳就好。')+'含电池的玩具先交专业人员处理。'
  };
}
function phonePiece(kind,o){
  const garden=kind==='garden',night=kind==='nightlight';
  return {
    id:kind,name:garden?'手机壳微景盒':night?'手机屏小夜灯':'手机屏相框',
    item:'旧手机',to:garden?'微景观':night?'小夜灯':'相框',
    image:garden?'work-garden.jpg':night?'work-nightlight.jpg':'work-frame.jpg',
    intro:garden?'沿着手机壳的边缘，给苔藓留一条小径。':night?'让光从原先看消息的地方透出来。':'把常看的那一张照片单独留在桌上。',
    retained:[old('手机外壳','包住主板',garden?'容纳一只浅内托':night?'框出一块发光面':'框住照片')],
    supplies:garden?[add('防水内托','隔开湿气'),add('苔藓','布置景物','moss'),add('小石子','铺出小径','stone'),...(o.bloom?[add('小花','点在苔藓间')]:[])]:
      night?[add('灯片','放在原屏幕位置','panel'),add('柔光片与配套电源','按外壳的空间选配'),add('支架','支撑外壳')]:
        [add('木盒边条','做一圈相框','box'),add('照片和衬纸','按开口选尺寸'),...(o.bloom?[add('压花','装饰相片')]:[])],
    steps:['先备份、清除手机数据，请维修人员处理电池和电子件。','量空壳的内径和厚度，用纸样试放'+(garden?'内托。':night?'灯片和支架。':'照片。'),
      garden?'检查内托是否漏水，再放苔藓和石子。':night?'把空壳和纸样交给工坊，确认尺寸和供电。':'把照片夹在衬纸上，试好角度再决定支撑位置。'],
    note:night?electronic:'只用取出电池的空壳，摆好后看看站不站得稳。'
  };
}
const makers={lamp,accordion,moss,speaker,clock,denim,toy,garden:o=>phonePiece('garden',o),frame:o=>phonePiece('frame',o),nightlight:o=>phonePiece('nightlight',o)};
export const kinds=Object.keys(makers);

const text=(value,limit=90)=>typeof value==='string'?value.trim().slice(0,limit):'';
const hex=value=>typeof value==='string' && /^#[\da-f]{6}$/i.test(value)?value:undefined;
function bounded(value,min,max,otherwise){
  return Number.isFinite(value)?Math.min(max,Math.max(min,value)):otherwise;
}
export function describe(kind,pick) {
  if(!kinds.includes(kind))return null;
  const draft=pick?.kind===kind?pick:null;
  const o=draft?.options??{};
  const options={
    shell:hex(o.shell),light:hex(o.light),brightness:bounded(o.brightness,0,1,undefined),
    tilt:bounded(o.tilt,-24,43,13),drop:bounded(o.drop,-22,60,0),
    dial:bounded(o.dial,0,1.55,kind==='speaker'?0:1),paper:o.paper===true,
    bloom:o.bloom===null?null:hex(o.bloom),leaf:hex(o.leaf),handle:o.handle!==false,
    power:kind!=='toy'||(typeof o.power==='boolean'?o.power:draft?.limit!=='outer')
  };
  const basket=new Map(Array.isArray(draft?.basket)?draft.basket.map(x=>[x?.id,text(x?.name,8)]):[]);
  const spec=makers[kind](options,basket);
  const supplies=spec.supplies.map(p=>{
    const brought=Boolean(p.stock&&basket.has(p.stock));
    const match=brought&&basket.get(p.stock);
    return {...p,brought,selectedName:match||'',source:brought?(match&&match!==p.short?'已选'+match:'已选'):''};
  });
  const changes=Array.isArray(draft?.changes)?draft.changes.map(x=>text(x)).filter(Boolean):[];
  const image=text(draft?.sketch,500000);
  // Count parts only when each line identifies discrete pieces. For a phone or
  // textiles the retained lines describe areas / assemblies instead of a parts count.
  const retainedCount=spec.retained.reduce((n,x)=>n+x.quantity,0);
  const retainLabel=['lamp','accordion','speaker','moss'].includes(kind)?retainedCount+' 件':spec.retained.length+' 项';
  const have=supplies.filter(p=>p.brought).length;
  const need=supplies.length-have;
  const supplyLabel=have?'已选 '+have+' 项，还差 '+need+' 项':supplies.length+' 项';
  const sourceId=({旧耳机:'headphone',旧手机:'phone',旧牛仔裤:'denim',旧玩具:'toy'})[spec.item];
  const primary=sourceId==='headphone'&&!basket.has('headphone')?'stereo':sourceId;
  const used=new Set([primary,...supplies.map(p=>p.stock).filter(Boolean)]);
  const reserved=[...basket].filter(([id,name])=>name&&!used.has(id)).map(([,name])=>name);
  const aside=reserved.length?'这稿没用到'+reserved.slice(0,3).join('、')+(reserved.length>3?'等 '+reserved.length+' 件':'')+'，留给下一件作品。':'';
  return {...spec, supplies, options, kind, original:basket.has(primary)?primary:sourceId, changes,retainLabel,supplyLabel,aside, designer:text(draft?.designer,24),
    version:Number.isSafeInteger(draft?.version)&&draft.version>0?draft.version:null,
    sketch:/^data:image\/svg\+xml(?:;charset=utf-8|;utf8|;base64)*,/i.test(image)?image:'',
    picked:Boolean(draft)};
}
