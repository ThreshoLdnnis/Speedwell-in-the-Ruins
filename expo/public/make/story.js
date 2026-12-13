// 带着耳机和一篮材料来的人：先聊这副耳机的回忆和用处，再画草图。
// 对话沿用 t3-visual/idea-chat/scenes.js 里定下的场景，是演示用的虚构故事。
const opening=[
 {role:'user',text:'我用第一份兼职的工资买了这副耳机。那时咖啡店一打烊，我就戴着它去等末班车。坏了快两年，还是舍不得扔。'},
 {role:'assistant',text:'右边这颗旋钮，漆都磨掉一圈了。要是拆开来做件新东西，你还想留着它吗？'}
];
export function hasStory(state,objects){
 if(state.lines.length||state.brief||state.agent!=='guang')return false;
 if(objects.length!==1)return false;
 if(state.ref)return state.ref==='G2';
 return state.basket.length>1&&objects[0].id==='headphone';
}
export const begin=()=>({step:'memory',keep:'',turns:[...opening]});
export const memoryOf=tale=>tale.personal?tale.note:'我用第一份兼职的工资买了这副耳机。咖啡店打烊后，我总戴着它等末班车。';
export const replies={
 memory:['能拆，想留着旋钮','留住耳机的样子','先不拆'],
 place:['睡前在床头看书','放在窗台上','平时还想听歌'],
 intact:['可以拆，留住外形','能拆，留着旋钮']
};
export const questions={recall:'还记得一起度过的哪些时光？',direction:'想试试哪种做法？',memory:'你最想留住什么？',place:'平时最喜欢做点什么？',intact:'愿意拆开它吗？'};
const spoken={
 '能拆，想留着旋钮':'能拆。都没声音了，我一拿起它，拇指还是会去找那颗旋钮。',
 '能拆，留着旋钮':'可以拆，但想留着旋钮。',
 '可以拆，留住外形':'可以拆，但我希望一看就知道是那副耳机。',
 '留住耳机的样子':'可以拆，但我希望一看就知道是那副耳机。',
 '先不拆':'我还是舍不得拆开它。',
 '睡前在床头看书':'睡前会靠在床头看几页书。有时看到一半就睡着了。',
 '平时还想听歌':'我现在也爱听歌，回到家就想放点音乐。',
 '放在窗台上':'我喜欢在窗边坐一会儿，想在窗台上放点绿植。'
};
export const aloud=text=>Object.hasOwn(spoken,text)?spoken[text]:text;
// 返回设计师的话。聊清楚以后带上要画的三个方向。
export function hear(tale,text,basket){
 const has=id=>basket.some(i=>i.id===id);
 if(/不拆|不想拆|不能拆|不要拆|舍不得拆|原封不动/.test(text)){
   tale.step='intact';
   return {say:(has('box')?'先把耳机完整留下来。你带的木盒可以做展示托，放一张那时的照片。':'先把耳机完整留下来，摆在你看得见的地方。')+'如果愿意拆开，我们再试其他做法。'};
 }
 if(tale.step!=='place'){
   if(tale.step==='intact'&&!/能拆|可以拆|拆开/.test(text))return {say:'好，耳机先保持原样。'};
   if(!/样子|外形|头梁|轮廓|耳罩|耳机的样|旋钮|拧|音量|按键|磨损/.test(text))return {say:'你更想留住它戴在头上的样子，还是每天伸手拧旋钮的习惯？'};
   tale.keep=/样子|外形|头梁|轮廓|耳罩|耳机的样/.test(text)?'shape':'dial';tale.step='place';
   return {say:(tale.keep==='shape'?'那就留住头梁的弧度和两只耳罩，一眼还能认出它。':'那就让它还能拧。磨掉漆的那一圈，咱们也留着。')+'现在晚上回到家，你喜欢做些什么？'};
 }
 if(!/台灯|灯|床|书|看|阅读|睡|窗|花|植物|多肉|绿植|不接电|音乐|听歌|音箱|桌/.test(text))return {say:'做出来以后，你想在床边用它、放在窗台上，还是接着听音乐？'};
 const first=/窗|花|植物|多肉|绿植|不接电/.test(text)?'moss':/音乐|听歌|音箱/.test(text)?'speaker':'lamp';
 const lead={
   lamp:tale.keep==='shape'?'睡前可以用它照亮书页。把头梁和耳罩都留下，两只耳罩中间也能藏一盏灯。':'把那颗旋钮装在床头灯上吧。以前等末班车，拧它调音量。以后看书犯困了，伸手就能调光。',
   moss:'把两只耳罩翻过来，在窗台上养一对小盆栽。'+(has('moss')?'你带的苔藓正好一边铺一小片。':'里面各放一个能取出的小内盆。'),
   speaker:'等车时常听的那几首歌，以后回家也能放。要是喇叭还能用，'+(has('box')?'就装进你带的木盒里，头梁做提手。':'可以做个小音箱，拿头梁当提手。')
 };
 return {say:lead[first],kinds:[first,...['lamp','moss','speaker'].filter(k=>k!==first)]};
}
