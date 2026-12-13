// 真正从百宝箱来的对话，从用户说过的话开始。独立展台样例仍沿用 story.js。
export function recall(text,greeting){
  const earned=/兼职|打工|工资/.test(text)&&/买/.test(text);
  return {personal:true,step:'recall',keep:'',turns:[
    {role:'assistant',text:greeting},
    {role:'user',text},
    {role:'assistant',text:(earned?'是自己挣钱买的，难怪舍不得。':'那就给这副耳机留个位置。')+'你最怀念戴着它做什么的时候？'}
  ],note:earned?'这是我用自己赚的钱买的耳机。现在坏了，想留个纪念。':'舍不得扔掉这副耳机，想换个方式把它留下来。'};
}
export function nextMemory(tale,text,basket){
  if(/原封不动|不拆|不能拆|不想拆|舍不得拆|不要拆/.test(text)){
    tale.step='intact';
    return {say:'那我们先不动它。可以把耳机完整地放在展示架上，旁边摆一张那时的照片。'};
  }
  if(tale.step==='intact'&&!/能拆|可以拆|愿意拆/.test(text))return {say:'先完整地留着。想拆开再做的时候，告诉我就好。'};
  if(tale.step!=='direction'){
    const reading=/看书|夜读|阅读|自习|复习|读书|写作业/.test(text);
    const rememberDial=/拧|旋钮|音量/.test(text);
    const shell=/只用外壳|不接电|不通电/.test(text);
    tale.step='direction';tale.shell=shell;
    if(reading)tale.note+=' 以前戴着它看书，现在想让它照亮书页。';
    if(rememberDial)tale.keep='dial';
    const light=reading?'以前它陪你看书，以后让它替你照亮书页，好吗？':rememberDial?'手指还记得拧旋钮的感觉。我们可以留着它，改用来调灯光。':'想让它继续陪在手边，可以做一盏床头灯，或用耳罩种一小盆苔藓。';
    return {say:shell?'只留下外壳的话，可以把两只耳罩做成一对苔藓盆。':light+'愿意拆开的话，你想试哪种做法？'};
  }
  const noPower=tale.shell||/只用外壳|不接电|不通电/.test(text);
  const kind=noPower||/盆|植物|多肉|苔藓/.test(text)?'moss':/音响|音箱|听歌/.test(text)?'speaker':/灯|书|床|旋钮|光|照明/.test(text)?'lamp':null;
  if(!kind)return {say:'这次想试试做灯、种点绿植，还是继续用它听歌？'};
  if(kind==='lamp')tale.keep='dial';
  const has=id=>basket.some(it=>it.id===id);
  return {kinds:[kind],say:{
    lamp:'我画了三盏灯，都留着原来的旋钮。第一盏沿用头梁的弧度，第二盏把灯头压低，第三盏加了折纸罩。你想接着改哪盏？',
    moss:has('moss')?'你带的苔藓正好可以种在两只耳罩里。':'给每只耳罩配一个小内盆，先试试放在窗边。',
    speaker:has('box')?'木盒可以做箱体，头梁用来提。':'先看看木盒音箱的草图。喇叭还能不能用，需要先确认。'
  }[kind]};
}
