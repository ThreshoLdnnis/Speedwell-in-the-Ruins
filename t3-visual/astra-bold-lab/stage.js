(() => {
  const { $,sound,reduced }=lab;
  const canvas=$('#model'), preview=!$('#view'), T=THREE;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.55));
  renderer.toneMapping=T.NeutralToneMapping;
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-5,5,5,-5,.1,60);
  camera.position.set(0,0,16);
  const studio=new T.RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(studio,.04).texture;
  scene.environmentIntensity=.59;
  studio.dispose();pmrem.dispose();
  function light(color,power,x,y,z){
    const l=new T.DirectionalLight(color,power);
    l.position.set(x,y,z);scene.add(l);
  }
  light(0xffdbb2,2.35,-5,7,4);
  light(0x9ac4ff,3.1,5,3,-4);
  light(0xff903e,2.7,-4,-2,-4);
  scene.add(new T.HemisphereLight(0xe3f1ff,0x976545,.54));
  const objects=[workshop.amber()];
  let model=objects[0],index=0,progress=0,selected=null,spin=-.42,tilt=.22;
  let width,height;
  function render(){
    const aspect=width/height;
    const size=preview?Math.max(4.95,5.35/aspect):
      Math.max((index?5.4:5.15)+progress*1.2,((index?5:7.04)+progress*(index?3.7:2.6))/aspect);
    camera.top=size/2;camera.bottom=-camera.top;
    camera.right=size*aspect/2;camera.left=-camera.right;
    camera.updateProjectionMatrix();
    model.root.rotation.set(tilt,spin-progress*(index ? .23 : .11),preview ? .19 : .025,'XYZ');
    model.parts.forEach(({group,delta},i)=>{
      const f=T.MathUtils.clamp(progress*1.15-i*.035,0,1);
      group.position.copy(delta).multiplyScalar(f*f*(3-2*f));
    });
    renderer.render(scene,camera);
    if(selected){
      const point=selected.group.localToWorld(selected.pin.clone()).project(camera);
      $('#pin').style.left=T.MathUtils.clamp((1+point.x)*width/2,76,width-76)+'px';
      $('#pin').style.top=Math.max(34,(1-point.y)*height/2)+'px';
    }
  }
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    renderer.setSize(width,height,false);render();
  }
  scene.add(model.root);
  model.adjust(10*60+15);
  if(preview){
    spin=-.59;tilt=.28;
    new ResizeObserver(resize).observe(canvas);
    resize();return;
  }
  const spread=$('#spread'), dial=$('#dial'),play=$('#play');
  const values=[615,72];
  function adjust(){
    values[index]=+dial.value;
    $('output').value=model.adjust(+dial.value);
    dial.setAttribute('aria-valuetext',$('output').value);
    document.body.style.setProperty('--power',index?dial.value*.008:.5);
  }
  function focus(part){
    selected=part;
    $('#pin').hidden=!part;
    if (part) $('#pin').textContent=(part.old?'旧物 · ':'另配 · ')+part.label;
    document.querySelectorAll('#parts button').forEach((button,i)=>button.setAttribute('aria-pressed',model.parts[i]===part));
  }
  function show(p){
    progress=p;spread.value=Math.round(1000*p);
    spread.setAttribute('aria-valuetext',Math.round(p*100)+'%');
    play.textContent=p>.5?'重新组装 ↙':'拆开看看 ↗';
    render();
  }
  let animation, destination;
  function travel(to){
    cancelAnimationFrame(animation);
    destination=to;
    const start=performance.now(),from=progress;
    const duration=reduced?0:1250*Math.abs(to-from);
    function step(now){
      const t=duration?Math.min(1,(now-start)/duration):1;
      show(from+(to-from)*t);
      if(t<1)animation=requestAnimationFrame(step);
      else { destination=undefined; sound(to?950:380) }
    }
    step(start);
  }
  function pick(part){
    sound(970);
    focus(part===selected?null:part);
    if (selected)travel(1);
    else render();
  }
  function choose(i){
    cancelAnimationFrame(animation);
    scene.remove(model.root);
    destination=undefined;index=i;
    if(i===1 && !objects[1])objects.push(workshop.woven());
    model=objects[i];scene.add(model.root);
    spin=-.42;tilt=.22;
    document.body.classList.toggle('lit',!!i);
    document.querySelectorAll('#switch button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    $('h1').textContent=i?'织光匣':'琥珀屏';
    $('#lead').textContent=i?'旧牛仔裤　→　小夜灯':'旧手机　→　桌面钟';
    $('#mode').textContent=i?'调亮度':'拨时间';
    dial.max=i?100:1439;dial.value=values[i];
    $('#parts').replaceChildren();
    for(const old of [true,false]){
      const title=document.createElement('p');
      title.textContent=old?'●  从旧物留下':'○  另配材料';
      if(!old)title.className='extra';
      $('#parts').append(title);
      for(const part of model.parts.filter(p=>p.old===old)){
        const button=document.createElement('button');
        button.innerHTML=part.label+'<small>'+part.use+'</small>';
        button.onclick=()=>pick(part);$('#parts').append(button);
      }
    }
    focus(null);adjust();progress=0;resize();show(0);
  }
  play.onclick=()=>{
    sound();focus(null);travel((destination ?? progress)>.5?0:1);
  };
  spread.oninput=()=>{
    cancelAnimationFrame(animation);destination=undefined;focus(null);show(+spread.value/1000);
    sound(380+progress*420,.04);
  };
  dial.oninput=()=>{adjust();sound(480+dial.value/dial.max*720,.05);render()};
  $('#reset').onclick=()=>{spin=-.42;tilt=.22;focus(null);travel(0)};
  document.querySelectorAll('#switch button').forEach((b,i)=>b.onclick=()=>{sound();choose(i)});
  let drag=null;
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,spin,tilt,moved:false};
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>4)drag.moved=true;
    if(drag.moved){
      spin=drag.spin+dx*.009;
      tilt=T.MathUtils.clamp(drag.tilt+dy*.008,-1.35,1.35);
      render();
    }
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onpointerup=e=>{
    if(!drag || drag.moved)return;
    const rect=canvas.getBoundingClientRect(),ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/width-1,1-2*(e.clientY-rect.top)/height),camera);
    const hits=ray.intersectObject(model.root,true).filter(h=>!h.object.material.transparent);
    if(!hits.length){focus(null);return}
    let node=hits[0].object;
    while(node.parent!==model.root)node=node.parent;
    pick(model.parts.find(p=>p.group===node));
  };
  canvas.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();
    spin+=.13*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));
    tilt=T.MathUtils.clamp(tilt+.13*((e.key==='ArrowDown')-(e.key==='ArrowUp')),-1.35,1.35);render();
  };
  choose(0);
  new ResizeObserver(resize).observe(canvas);
})();
