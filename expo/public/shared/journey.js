// 这些展品有可编辑的草图和可拆解的模型，编号沿用画廊和分享链接。
export const exhibits = [
  {code:'G2',kind:'lamp',item:'headphone',material:'旧耳机',unit:'副',name:'耳语灯',face:'11',
    wish:'这副耳机是我用第一份兼职赚的钱买的。现在坏了，想留个纪念。',
    first:{dial:0}, change:'把旋钮装在灯座上。以前拧它调音量，现在拧它调亮度。',
    offer:'左耳没声音了，头梁和两只耳罩还在。'},
  {code:'F4',kind:'clock',item:'phone',material:'旧手机',unit:'部',name:'琥珀屏',face:'21',
    wish:'想把第一部手机的主板留下来，放在书桌上。',
    first:{bloom:null},change:'在主板旁边压一朵小花，给时钟留出位置。',
    offer:'换下来的旧手机，屏幕裂了，主板还在。'},
  {code:'J2',kind:'denim',item:'denim',material:'旧牛仔裤',unit:'条',name:'织光匣',face:'31',
    wish:'这条裤子穿了好多年，最喜欢的是后袋上的明线。',
    first:{light:'#d7e9ff'},change:'留下能插照片的后袋，把透出来的光调暖一点。',
    offer:'裤脚磨坏了，两个后袋和明线都还好。'},
  {code:'F6',kind:'toy',item:'toy',material:'铁皮玩具',unit:'个',name:'星穹舱',face:'12',
    wish:'想让掉了漆的小机器人住进一个小花园。',
    first:{bloom:null},change:'在苔藓上添朵小花，给发条柄留一点转动的空间。',
    offer:'小机器人发条卡住了，铁皮外壳还完整。'},
  {code:'J1',kind:'accordion',item:'headphone',material:'旧耳机',unit:'副',name:'耳机风琴灯',face:'22',
    wish:'想在两只耳罩之间藏一盏能拉开的纸灯。',first:{light:'#c7edff'},
    change:'换成暖光，纸褶一层一层亮起来。',offer:'耳机的头梁还能活动，两只耳罩也都留着。'}
];
// 展柜中的其他模型没有画廊展签，仍可带着这件作品去选物。
const otherModels=[
  ['moss','headphone','耳罩苔藓盆'],['speaker','headphone','耳罩小音箱'],
  ['garden','phone','手机壳微景盒'],['nightlight','phone','手机屏小夜灯'],['frame','phone','手机屏相框']
].map(([kind,item,name])=>{
  const {material,unit,face,offer}=exhibits.find(row=>row.item===item);
  return {kind,item,name,material,unit,face,offer,code:kind,modelOnly:true};
});
export const designs=[...exhibits,...otherModels];
export const exhibit = code => designs.find(row => row.code === code);
export const family = id => id==='stereo'?'headphone':id;
export const matches = (row,items) => Boolean(row && items.some(it=>family(it.id)===row.item));
export const galleryItems = exhibits.filter((row,i)=>exhibits.findIndex(r=>r.item===row.item)===i);
export const galleryLink = row => row.modelOnly?'/work/?kind='+row.kind+'&from=cabinet':'/gallery/?show='+row.code;
export const boxLink = (row,source) => '/box/?ref=' + row.code + '&source=' + source;
export const sharingLink = row => '/community/sharing.html?show=' + row.code;
