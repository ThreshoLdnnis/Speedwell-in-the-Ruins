// Only a matching material family can open an illustrated design.
// Extra objects stay in the conversation; a suggestion is not a finished drawing.
export const designers = {
 guang: ['Nora','灯具设计师','我喜欢留一点侧光，看清材质的纹理。'],
 sen: ['Iris','花艺设计师','顺着旧物原来的形状，看看哪里适合长一点绿。'],
 fang: ['Miles','音响设计师','先找找还能用的开关、旋钮和喇叭。'],
 weave: ['Tess','布艺设计师','磨白的边、口袋和原来的针脚，我都想先留下。'],
 fold: ['June','纸艺设计师','先折出一个纸样，看看光怎么穿过去。'],
 drift: ['Otto','产品设计师','我喜欢让里面的零件露出来。']
};
export const products = {
 lamp: {name:'耳语灯',src:'headphone',photo:'G2',model:true,parts:['base','clip','panel'],use:'床头灯',feature:'保留音量旋钮，配一个调光模块。',hint:'灯头低一点，光暖一些'},
 moss: {name:'耳罩苔藓盆',src:'headphone',photo:'work-moss',model:true,parts:['moss','stone'],use:'种苔藓',feature:'耳罩各放一只内盆，保留头梁的弧线。',hint:'加几朵粉色小花，盆改成米白'},
 speaker:{name:'耳罩小音箱',src:'headphone',photo:'work-speaker',model:true,parts:['box','bluetooth'],use:'听歌',feature:'旧喇叭装进木盒，头梁变成提手。',hint:'箱体换成深蓝，留一个音量旋钮'},
 clock:{name:'琥珀屏',src:'phone',photo:'F4',model:true,parts:[],use:'桌面钟',feature:'把主板和一朵压花放进同一个钟面。',hint:'边框用胡桃木色，花换成粉色'},
 garden:{name:'手机壳微景盒',src:'phone',photo:'work-garden',model:true,parts:['stone','moss'],use:'养苔藓',feature:'用空壳做浅盘，留一条石子小路。',hint:'苔藓换成墨绿，点几朵黄花'},
 nightlight:{name:'手机屏小夜灯',src:'phone',photo:'work-nightlight',model:true,parts:['panel'],use:'照明',feature:'保留手机边框，屏幕的位置放柔光片。',hint:'外壳改银色，灯光暖些'},
 frame:{name:'手机屏相框',src:'phone',photo:'work-frame',model:true,parts:['box'],use:'放照片',feature:'沿用旧屏的比例，给一张照片做个木框。',hint:'边框改成原木色，加一朵白花'},
 denim:{name:'织光匣',src:'denim',model:true,photo:'J2',parts:['panel'],use:'口袋夜灯',feature:'把有明线的后袋留在灯罩上，正好能插张照片。',hint:'布料换深蓝，光暖一点'},
 accordion:{name:'耳机风琴灯',src:'headphone',photo:'J1',model:true,parts:['panel'],use:'折纸灯',feature:'拉开两只耳罩，让灯光从纸褶间透出来。',hint:'耳罩换成墨绿，光再暖一点'},
 toy:{name:'星穹舱',src:'toy',model:true,photo:'F6',parts:['moss','stone'],use:'微景观',feature:'让铁皮机器人站在一层苔藓上，保留掉漆的地方。',hint:'底座换墨绿，种上白色小花'}
};
export const nameFor = kind=>products[kind].name;
export const imageFor = kind=>{
 const photo=products[kind].photo;
 return photo.startsWith('work-')?'/work/images/'+photo+'.jpg':'/gallery/art/'+photo+'.webp';
};
export const supports = (basket,kind)=>basket.some(item=>(item.id==='stereo'?'headphone':item.id)===products[kind].src);
const specialty={
 guang:['lamp','nightlight','denim','clock'],sen:['moss','garden','toy'],fang:['speaker','clock','lamp'],
 weave:['denim','speaker','frame'],fold:['lamp','frame','denim'],drift:['clock','toy','garden']
};
const purpose={use:['speaker','lamp','denim','clock','nightlight'],look:['moss','garden','frame','toy','clock']};
const prefer=[
 ['accordion',/风琴灯|耳罩.*纸褶/],
 ['speaker',/音箱|音响|听歌|音乐|喇叭|扬声器/],['frame',/相框|装照片/],
 ['clock',/桌钟|时钟|压花|主板|看时间|闹钟/],['denim',/裤|布料|口袋|缝纫/],
 ['toy',/玩具|铁皮|玻璃罩|机器人|星穹/],['nightlight',/手机.*灯|灯.*手机/],
 ['garden',/手机.*(花|绿|苔|草|景)|微景盒/],['moss',/苔|种花|植物|绿植|盆栽|绿意/],
 ['lamp',/台灯|灯|照明|亮度|调光|旋钮|床头|看书|阅读|夜读/]
];
export function interest(text,possible){
 const clean=text.replace(/(?:不想|不要|不用|不能|不做|别做)[^，。；、,]*/g,'');
 return prefer.find(([kind,re])=>possible.includes(kind)&&re.test(clean))?.[0];
}
export function constraint(text,prior=''){
 if(/不想拆|整副留|原封|不拆|不要拆|不能拆|舍不得拆|别拆|不愿意拆|不舍得拆|^(?:保持|保留)原样[。！]?$/.test(text)&&!/只拆|不拆(线|钮|梁|耳罩|喇叭)/.test(text))return 'intact';
 if(/不(?:想|要|去|愿意|能)?(?:接|通|用|碰|带|连)电|不要电|只拆外壳|只用外壳|别接电|只用空壳|不带任何电/.test(text))return 'outer';
 if(/允许拆|可以拆|全拆|都能拆|能拆开|愿意拆|可以接电|加回灯盖|换成灯盖|恢复供电|都可以拆|拆到内部|随便拆|拆开看看/.test(text))return 'full';
 return prior
}
export function keepKnob(text){
 return /(?:留住|保留|留下|想要|还要|舍不得扔|继续用)[^，。；,]{0,9}(?:旋钮|音量键)|(?:旋钮|音量键)[^，。；,]{0,6}(?:别扔|留着|留下|不丢|不要去掉|保留)/.test(text)&&!/不(?:要|想)?(?:留|保留)/.test(text);
}
export function proposals(basket,who,mood='any',text='',limit=''){
 const present=new Set(basket.map(i=>i.id));
 const possible=Object.keys(products).filter(k=>supports(basket,k))
   .filter(k=>!keepKnob(text)||['lamp','speaker'].includes(k))
   .filter(k=>limit!=='intact' && (limit!=='outer'||['moss','garden','toy','frame'].includes(k)))
   .filter(k=>!(/(?:不要|不想|不做|别做)(?:要|做|用|弄|这|那|个|一|盏|台|床头|夜){0,4}灯(?!罩|头|光)/.test(text)&&['lamp','nightlight','denim','accordion'].includes(k)))
   .filter(k=>!(/(?:不要|不想|不做|别做|坏了).{0,4}(?:音箱|音响|音乐|喇叭)|(?:喇叭|扬声器).{0,3}(坏|没声|不响|不能用)/.test(text)&&k==='speaker'))
   .filter(k=>!(/(?:不想|不要|不养|别放|不种|不喜欢).{0,4}(?:植物|苔藓|绿植|养花)/.test(text)&&['garden','moss'].includes(k)));
 const intent=interest(text,possible);
 const score=k=>{
   const info=products[k];
   const style=specialty[who].indexOf(k);
   return (k===intent?150:0)+(purpose[mood]?.includes(k)?48:0)
    +(style>=0?21-style*5:0)+info.parts.filter(id=>present.has(id)).length*16
    +(info.model?5:0)+(/头梁/.test(text)&&['moss','lamp'].includes(k)?22:0)
    +(/手机/.test(text)&&info.src==='phone'?27:0);
 };
 return possible.sort((a,b)=>score(b)-score(a));
}
// The question and its nearby answers are one decision, based on what is on the counter.
export function welcome(basket,who){
 const has=id=>basket.some(i=>i.id===id);
 const k=proposals(basket,who)[0];
 if(!k){
   const names=basket.slice(0,2).map(i=>i.name).join('和');
   return [names+'，你想让它派上用场，还是留作纪念？','日常用','留作纪念','先听个想法'];
 }
 const pair={
   accordion:['你想从两只耳罩之间拉开一盏什么样的灯？','纸褶透暖光','耳罩换个颜色','都想看看'],
   lamp:[has('base')?'水磨石托住头梁，耳罩朝下就能做灯头。你想把它放在哪儿？':
     has('moss')?'耳罩朝下能做灯头，翻过来能放苔藓。想摆在哪儿？':
     who==='fold'?'给耳罩加一圈折纸，试试光从褶子里透出来的样子。你想把灯放在哪儿？':
     '这副耳机的头梁立起来，正好是一道灯臂。你想把它放在哪儿？','床头看书','书桌上摆着','都想看看'],
   speaker:[has('box')?'你带的木盒可以当音箱。耳机里的喇叭还能响吗？':'耳机里的喇叭还能响吗？能用的话，我想试试做个小音箱。','还能响','喇叭坏了','还不确定'],
   moss:[has('moss')?'一只耳罩养一片苔藓，能在桌上摆一对。你更想看哪种做法？':'两只耳罩可以当盆，也能做灯。你想先看哪一种？','想做盏灯','想养苔藓','都想看看'],
   clock:['旧手机主板的纹路很好看。想把它放进一只桌钟，还是只留一件摆设？','做桌钟','留作摆件','都想看看'],
   frame:['手机边框刚好围住一张照片。你想拿它装照片，还是做件日常用的东西？','日常用','放张照片','都想看看'],
   garden:['手机空壳不深，正好铺一层苔藓。想试试小花园，还是想做点实用的？','日常用','养点苔藓','都想看看'],
   nightlight:['把旧屏的位置留给柔光片，可以做个小夜灯。你想放在哪儿？','放床头','摆在书桌上','都想看看'],
   denim:['这条裤子我想留下后袋。给它换个地方，你还想往里面放什么？','便签','一张照片','没想好'],
   toy:['这只小机器人可以住在玻璃罩里。你更想看哪种？','有盏小灯','只铺苔藓','先看看']
 };
 return pair[k];
}
export function greet(basket,agent){return welcome(basket,agent)[0]}
export function promptsFor(basket){
 const supported=Object.keys(products).filter(k=>supports(basket,k));
 const all={
  accordion:'想把两只耳罩做成一盏风琴灯。',lamp:'想放在床头，睡前看几页书。',moss:'不想接电，想在桌上种点绿。',speaker:'想做个小音箱，留住原来的喇叭。',
  garden:'想把手机壳做成一个小花园。',nightlight:'想用旧手机做盏小夜灯。',frame:'想把旧手机做成相框。',clock:'我想留下主板，做一个能看时间的摆件。',
  denim:'口袋不要剪掉，能做灯罩吗？',toy:'想把小时候的机器人做成微景观。'
 };
 return supported.length?supported.map(k=>all[k]):['我想做一件每天用得上的东西。','想保留外形，放在桌上欣赏。'];
}
