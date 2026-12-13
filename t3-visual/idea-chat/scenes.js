// Fictional conversation for the demonstration. The shared objects are examples,
// separate from the five things the visitor already has.
export const goods={headphone:'旧耳机',base:'水磨石底座',box:'木盒',stone:'小石子',bluetooth:'蓝牙板'};
export const names={lamp:'床头台灯',plant:'小多肉盆栽',speaker:'桌面音箱',murmur:'耳语灯',fold:'耳机风琴灯'};
export const drawings={lamp:'lamp.svg',plant:'succulent.svg',speaker:'speaker.svg',murmur:'/gallery/art/G2.webp',fold:'/gallery/art/J1.webp'};
export const offers={
 panel:['灯片','G2','两款灯都可考虑，尺寸和供电规格待核。'],
 clip:['灯头卡扣','cube-lamp','让耳罩朝下，需试配头梁接头。'],
 paper:['折纸灯罩','book-lamp','褶面放在两侧耳罩之间，材质和散热间距待确认。']
};
export const opening=[
 {user:true,text:'我用第一份兼职的工资给自己买了这副耳机。它坏了快两年了，一直舍不得扔。能帮我把它留下来，做个纪念吗？'},
 {text:'还记得第一次戴着它去哪儿了吗？'},
 {user:true,text:'那天在咖啡店上晚班。后来每次打烊去等末班车，我都戴着它听歌。右边那个旋钮都被我拧得掉漆了。'},
 {text:'那圈掉漆的地方，倒是只有你这副才有。要是拆开来做件新东西，你最想留住什么？'}
];
export const options={
 memory:['能拆，想留着旋钮','留住耳机的样子','先不拆'],
 place:['睡前在床头看书','放在窗台上','平时还想听歌'],
 intact:['可以拆，留住外形','能拆，留着旋钮'],
 ideas:['做台灯','小多肉盆栽','桌面音箱'],
 lamps:['看耳语灯的 3D','看看风琴灯','换个方向'],
 murmur:['看看社区材料','换款台灯','换个方向'],
 fold:['看看社区材料','换款台灯','换个方向'],
 plant:['看看台灯','换个方向'],
 speaker:['看看台灯','换个方向']
};
export function start(){
 return {step:'memory',keep:'',place:'',messages:[...opening],saved:[],draft:''};
}
export const matches=plan=>plan==='fold'?['panel','paper']:['panel','clip'];
export function shortlist(s){
 const first=s.place==='plant'?'plant':s.place==='speaker'?'speaker':'lamp';
 return [first,...['lamp','plant','speaker'].filter(k=>k!==first)];
}
export function plans(s){
 return s.keep==='shape'&&s.place!=='lamp'?['fold','murmur']:['murmur','fold'];
}
export function prompts(s){
 return s.step==='ideas'?shortlist(s).map(id=>names[id]):options[s.step];
}
const spoken={
 '能拆，想留着旋钮':'可以拆。我想留着那颗旋钮，最好还能拧。',
 '能拆，留着旋钮':'可以拆，但想留着旋钮。',
 '留住耳机的样子':'可以拆，但我希望一看就知道是那副耳机。',
 '先不拆':'我还是舍不得拆开它。',
 '睡前在床头看书':'最近睡前会靠在床头看几页书。',
 '平时还想听歌':'我现在也爱听歌，回到家就想放点音乐。',
 '放在窗台上':'我喜欢在窗边坐一会儿，想在窗台上放点绿植。',
 '床头台灯':'我想做台灯，晚上看书正好用得上。',
 '做台灯':'我想做台灯，晚上看书正好用得上。',
 '桌面音箱':'我想试试桌面音箱，还能放以前的歌。',
 '小多肉盆栽':'小多肉盆栽挺可爱的，能怎么做？',
 '耳语灯':'我喜欢耳语灯。能看看里面是什么样吗？',
 '耳机风琴灯':'耳机风琴灯挺像原来的样子，想看看这款。',
 '换款台灯':'再对比一下两款灯吧。',
 '换个方向':'我想再看看其他方向。'
};
export function choose(s,text,ref){
 const previous=s.step;
 const reply=(step,line)=>{
   s.step=step;
   s.messages.push({text:Object.hasOwn(spoken,text)?spoken[text]:text,user:true,ref},{text:line,step});
 };
 if(/不拆|不想拆|不能拆|不要拆|舍不得拆|原封不动/.test(text)){
   return reply('intact','先把耳机完整留下来。你带的木盒可以做展示托，放一张那时的照片。如果愿意拆开，我们再试其他做法。');
 }
 if(previous==='memory'||previous==='intact'){
   if(previous==='intact'&&!/能拆|可以拆|拆开/.test(text))return reply('intact','好，耳机先保持原样。木盒和耳机的尺寸还得比一下。');
   if(!/样子|外形|头梁|轮廓|耳罩|耳机的样|旋钮|拧|音量|按键|磨损/.test(text))return reply('memory','你更想留住它戴在头上的样子，还是每天伸手拧旋钮的习惯？');
   s.keep=/样子|外形|头梁|轮廓|耳罩|耳机的样/.test(text)?'shape':'dial';
   return reply('place',(s.keep==='shape'?'那就留住头梁的弧度和两只耳罩，一眼还能认出它。':'那就让这颗旧旋钮还能拧，连磨掉的漆也留着。')+'你现在下班回家，最喜欢做点什么？');
 }
 if(previous==='place'||/换个方向|重新选方向/.test(text)){
   if(previous==='place'&&!/台灯|灯|床|书|看|阅读|睡|窗|花|植物|多肉|绿植|不接电|音乐|听歌|音箱|桌/.test(text))return reply('place','做出来以后，你想在床边用它、放在窗台上，还是接着听音乐？');
   if(previous==='place')s.place=/窗|花|植物|多肉|绿植|不接电/.test(text)?'plant':/音乐|听歌|音箱/.test(text)?'speaker':'lamp';
   const lead={
    lamp:s.keep==='shape'?'睡前可以用它照亮书页。把头梁和耳罩都留下，两只耳罩中间也能藏一盏灯。':'试试床头灯吧。以前等车时拧它调音量，以后睡前拧它调灯光。',
    plant:'窗台上可以摆一对小多肉。耳罩做外盆，刚好能用上你带的小石子。',
    speaker:'那就让它接着放歌。你带了蓝牙板和木盒，可以试试做个小音箱。'
   };
   return reply('ideas',lead[s.place]+'我把三种做法画在右边了，你想先看哪种？');
 }
 if(/多肉|盆栽|窗台|花盆|不接电/.test(text))return reply('plant','两只耳罩里各放一个可取出的小内盆，小石子铺在表面。头梁和磨旧的旋钮都留在外面。还要再找两株多肉和带排水孔的内盆。');
 if(/音箱|听歌|音乐/.test(text))return reply('speaker','木盒做箱体，头梁做提手，右边的旧旋钮继续调音量。先看看原来的喇叭还能不能响，再核对蓝牙板能不能用。');
 if(previous!=='ideas'&&/风琴|折纸/.test(text))return reply('fold','风琴灯保留两边耳罩，中间加一层折纸灯罩。旋钮还在你熟悉的右手边。社区示例里有灯片和折纸灯罩，得先核对尺寸。');
 if(previous!=='ideas'&&/耳语|3[Dd]|三维|拆解/.test(text))return reply('murmur','右边可以转动、拆开看。底座上的就是原来的旋钮，下面还需要另配调光模块。电气和结构都要让工坊确认。');
 if(/台灯|做灯|床头灯|盏灯|灯具|^灯$|阅读灯|耳语灯|风琴灯/.test(text)){
   return reply('lamps',(s.keep==='shape'?'风琴灯最像原来的耳机。想看书的话，耳语灯能把光集中在书页上。':'两款都保留那颗旋钮。耳语灯用你带的水磨石做底座，适合看书。风琴灯保留耳机的轮廓，光更散。')+'\n我也按两款灯缺的部件，找了几件社区共享材料。');
 }
 return reply(previous,'我还没听明白。这次可以先选下方的一种做法，我们接着聊。');
}
