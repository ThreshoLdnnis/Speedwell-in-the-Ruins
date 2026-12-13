const scenes={
  passport:['舍不得丢的是什么？','是头梁上那道磨痕，还是伸手就能摸到的旋钮？','/box/?passport=headphone','看旧物护照'],
  process:['把熟悉的动作留下来','第一稿用头梁撑起灯头。第二稿把旧旋钮移到灯座，睡前伸手就能摸到。','/gallery/?show=G2','看示例作品'],
  parts:['计划保留 4 件，另配 5 项','两只耳罩，一只做灯头，一只托住旋钮。头梁弯成灯臂。','/work/?kind=lamp&from=cabinet','转转看 3D'],
  supply:['从社区选一块闲置底座','选好了水磨石底座，还差灯芯、调光模块等 4 项。','/box/?ref=G2&source=mine','带上耳机试试'],
  workshop:['把设计稿变成一份询样单','把旧件照片和清单交给工坊，问问材料费、加工费和工期。','/work/?kind=lamp&from=cabinet#recipe','打开秘方']
};
const get=id=>document.getElementById(id);
const buttons=document.querySelectorAll('[data-scene]');
for(const button of buttons)button.onclick=()=>{
  const key=button.dataset.scene;
  const [title,copy,url,action]=scenes[key];
  for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));
  get('shot').src=key+'.jpg';
  get('shot').alt=button.textContent+'界面截图';
  get('title').textContent=title;
  get('copy').textContent=copy;
  get('screen').href=get('open').href=url;
  get('open').textContent=action+' ↗';
};
