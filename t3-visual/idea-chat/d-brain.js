// 对话规则摘自 talk.js，D 版单独用一份，互不影响。
import {constraint,interest} from '/make/kit.js';
export const designs={
  lamp:{top:'头梁做灯臂',side:'耳罩做灯头',agent:'guang',role:'灯具设计师',
    description:'用水磨石托住头梁，耳罩里另配一颗灯。\n原来的音量旋钮可以接上调光模块。'},
  moss:{top:'留下头梁',side:'耳罩里种苔藓',agent:'sen',role:'植物设计师',
    description:'取出耳罩里的电子件，放进两只小内盆。\n留着弧形头梁，两片苔藓就连在一起了。'},
  speaker:{top:'头梁做提手',side:'留下小喇叭',agent:'fang',role:'音响设计师',
    description:'用木盒做箱体，先检查原来的喇叭能不能响。\n用头梁做提手，两只耳罩做音箱面框。'}
};
const reading='把灯头压低些，让光落在书上。\n耳机上有什么想保留的地方吗？';
export const questions={
 start:['想放在床头看书','不想接电','看看其他做法'],
 read:['保留音量旋钮','想留住外形','换个做法'],
 lamp:['想放在床头看书','保留音量旋钮','换个做法'],
 knob:['光暖一点','想留住外形','换个做法'],
 moss:['想留住外形','看看小音箱','还是做灯吧'],
 speaker:['喇叭坏了','保留音量旋钮','还是做灯吧'],
 options:['试试耳语灯','想养苔藓','做个小音箱'],
 intact:['可以拆开','只用外壳','再想想']
};
export function answer(t,{kind,step}){
 const say=(type,next,text,sketch=false)=>({kind:type,step:next,text,sketch});
 const limit=constraint(t);
 if(limit==='intact')return say(kind,'intact','可以先整副留着。现在这三种做法都得拆开，\n要不要看看只用外壳的方案？');
 if(step==='intact'&&!limit)return say(kind,'intact','好，先不拆。如果愿意拆开，再来看草图。');
 if(limit==='outer'||/喇叭坏|不通电|不想做灯|不要接电|不要灯|不用电/.test(t))return say('moss','moss','那就不接电。取出电子件，把两只耳罩翻过来，\n各放一小盆苔藓，头梁也可以留下。',true);
 if(/换个做法|其他做法|别的做法|旧耳机能/.test(t))return say(kind,'options','耳罩能种苔藓，木盒能装小喇叭。\n也可以继续做灯。你更喜欢哪一个？');
 if(/外形|样子|头梁/.test(t))return say('moss','moss','我会留着整道头梁和两只耳罩。放进苔藓，\n远远看过去，还是你熟悉的那副耳机。',true);
 if(/旋钮|音量/.test(t)){
  if(kind==='speaker')return say('speaker','speaker','好，把旋钮装在木盒侧面，还是用它调音量。',true);
  return say('lamp','knob','留着它。把旧旋钮装在底座上，配一个调光模块，\n以后拧它就能调亮度了。',true);
 }
 if(/床头|看书|阅读/.test(t))return say('lamp','read',reading);
 if(/暖|光线|亮度/.test(t))return say('lamp','lamp','可以选暖光灯珠，再用原来的旋钮调亮度。\n读完书，伸手就能调暗。',true);
 const match=/木盒/.test(t)?'speaker':/水磨石/.test(t)?'lamp':interest(t,Object.keys(designs));
 if(match||limit==='full'||/拆开/.test(t)){
  const type=match||kind;
  return say(type,type,designs[type].description,true);
 }
 return say(kind,'options','这句我还没听懂。可以先聊聊这副耳机，\n你最想留住哪一部分？');
}
