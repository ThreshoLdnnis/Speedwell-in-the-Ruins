(() => {
  const { $,sound }=lab;
  const notes=[
    ['耳罩 → 灯头和底座外壳','一个托住柔光灯芯，另一个嵌进水磨石底座。'],
    ['金属头梁 → 灯臂','弧度还和以前一样，这回撑起了灯头。'],
    ['音量旋钮 → 调光旋钮','手指还是那个动作。以前调音量，现在调亮度。']
  ];
  const moods=[
    [18,.57,'把灯芯调到 18%，让光只落在枕边。半夜伸手就能摸到原来的旋钮。'],
    [65,1,'保留耳罩上的磨痕，装一颗暖光灯芯。想让它陪你读书，还是陪你入睡？'],
    [95,1.17,'把灯芯调到 95%，让书页亮起来。读完再把旋钮拧回去。']
  ];
  function bind(selector,initial,change){
    const buttons=document.querySelectorAll(selector);
    function select(i){
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
      change(i);
    }
    buttons.forEach((b,i)=>b.onclick=()=>{sound(440+i*190);select(i)});
    select(initial);
  }
  bind('.pin',2,i=>{
    $('#partNo').textContent='0'+(i+1);
    [$('#partName').textContent,$('#partUse').textContent]=notes[i];
  });
  bind('.choices button',1,i=>{
    const [level,exposure,reply]=moods[i];
    document.body.style.setProperty('--glow',level/100);
    document.body.style.setProperty('--exposure',exposure);
    $('#level').textContent='暖光　'+level+'%';
    $('#reply').textContent=reply;
  });
  const dialog=$('dialog'),form=$('form'),inputs=[...form.querySelectorAll('input')];
  let weights=['','',''];
  function sum(){
    return inputs.reduce((total,input)=>total+Math.round(input.valueAsNumber*10),0)/10;
  }
  function update(){
    $('output').textContent=inputs.every(input=>input.validity.valid)?'预计少丢 '+sum()+' 克旧件':'等三组称重';
  }
  $('#impact').onclick=()=>{
    inputs.forEach((input,i)=>input.value=weights[i]);
    update();dialog.showModal();
  };
  form.oninput=update;
  form.onsubmit=()=>{
    weights=inputs.map(input=>input.value);
    $('#weigh').textContent='预计少丢 '+sum()+' 克 · 看清单 →';
    sound(790,.32);
  };
  $('#cancel').onclick=()=>dialog.close();
})();
