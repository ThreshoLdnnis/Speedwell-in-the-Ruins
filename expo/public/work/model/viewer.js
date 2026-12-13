import THREE from './three.min.js';
import {cyanotype} from './cyanotype.js';

// Use the same annotated assembly and source model as the exhibition.
export function mount(source, build) {
  const main = document.querySelector('#viewer');
  const $ = selector => main.querySelector(selector);
  const {id, name, item, to, options} = source;
  const develop = ['amber','woven','toy'].includes(id);
  const lamp = id === 'murmur';
  const hasDial = lamp && options.dial !== 0;
  document.title = name+' · 3D 拆解 | 废墟里的婆婆纳';
  main.innerHTML = `
    <header>
      <div class="title">
        <h1>${name}</h1>
        <p>${item} <span>⟶</span> ${to}${source.version?'<span class="edition"> v'+source.version+'</span>':''}</p>
      </div>
      <div class="tools" role="group" aria-label="视图工具">
        <button id="orbit" aria-pressed="false" aria-label="环绕查看" title="环绕查看">
          <svg viewBox="0 0 24 24"><path d="M4 9C-1 16 17 20 21 13C23 10 19 7 14 7M4 5v5h5"/><path d="M12 3v18" stroke-dasharray="2 3"/></svg>
        </button>
        ${develop ? `<button id="develop" aria-label="重新显影" title="重新显影">
          <svg viewBox="0 0 24 24"><circle cx="5" cy="5" r="1"/><circle cx="12" cy="5" r="1.4"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="12" r=".5"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="2"/><circle cx="5" cy="19" r=".5"/><circle cx="12" cy="19" r="1"/><circle cx="19" cy="19" r="1.6"/></svg>
        </button>` : ''}
        <button id="switchLight" aria-label="开关灯" title="开关灯" hidden>
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>
        </button>
        <button id="out" aria-label="缩小" title="缩小"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>
        <button id="in" aria-label="放大" title="放大"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg></button>
        <button id="reset" aria-label="复位视角" title="复位视角">
          <svg viewBox="0 0 24 24"><path d="M4 10a8.25 8.25 0 1 1 1.5 7M4 4v6h6"/></svg>
        </button>
      </div>
    </header>
    <section id="stage" aria-label="${name}三维结构示意">
      <canvas id="model" tabindex="0" aria-label="${name}。拖动或按方向键旋转，滚轮缩放，右键拖动平移。${hasDial ? '左右拖动旋钮调光。' : ''}"></canvas>
      <canvas id="paper" aria-hidden="true" hidden></canvas>
      <svg id="leaders" aria-hidden="true"></svg>
      ${hasDial ? '<span id="turnCue" aria-hidden="true" hidden>拧一拧</span><span id="dialMeter" aria-hidden="true" hidden></span>' : ''}
    </section>
    <div id="labels" role="group" aria-label="部件与用途"></div>
    <div class="legend">
      <span><b class="old"></b>计划保留 ${source.retainLabel}</span>
      <span><b></b>另配 ${source.supplyLabel}</span>
    </div>
    <button id="inspectParts" type="button" aria-expanded="false" aria-controls="labels">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/></svg>
      <span>拆开看旧件去向</span>
    </button>
    <p id="fallback" hidden>${source.changes.length?'当前设备显示原型对照图，未套用改稿。':'当前设备显示静态对照图。'}<a download="${id}-3d.webp">保存原图</a></p>`;

  const canvas = $('#model');
  const stage = $('#stage');
  const inspect = $('#inspectParts');
  const switchLight = $('#switchLight');
  let brightness = 80;
  const compact = matchMedia('(max-width: 760px) and (min-height: 540px), (max-width: 559px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const svg = $('#leaders');
  const list = $('#labels');
  function fallback() {
    main.className = 'static';
    $('#fallback').hidden = false;
    const img = new Image();
    img.id = 'poster';
    img.src = 'images/'+id+'-3d.webp';
    img.alt = name+'组装与拆解对照。'+[...source.retained,...source.supplies].map(p => p.short+'，'+p.now).join('。');
    $('#fallback a').href = img.src;
    stage.append(img);
  }
  if (!canvas.getContext('webgl2',{antialias:true,alpha:true})) {
    fallback();
    return;
  }
  const T = THREE;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-5,5,5,-5,.1,100);
  const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = .91;
  const studio = new T.RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio,.035);
  scene.environment = environment.texture;
  scene.environmentIntensity = .7;
  studio.dispose();
  pmrem.dispose();
  const key = new T.DirectionalLight(0xfff4e5,1.92);
  key.position.set(-6,9,5);
  const rim = new T.DirectionalLight(0xe0edff,2.05);
  rim.position.set(4,5,-6);
  scene.add(key,rim,new T.HemisphereLight(0xe6ebff,0xffefd9,.33));
  const model = build(scene,source);
  switchLight.hidden = !model.illuminate || !options.power || hasDial;
  renderer.shadowMap.enabled = true;
  key.castShadow = true;
  key.target.position.copy(model.target);
  scene.add(key.target);
  Object.assign(key.shadow.camera,{left:-6,right:6,top:8,bottom:-8,near:.1,far:28});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(1024,1024);
  key.shadow.bias = -.00025;
  key.shadow.normalBias = .011;
  key.shadow.radius = 3;
  model.root.traverse(obj => {
    if (obj.isMesh && !obj.material.transparent) obj.castShadow = obj.receiveShadow = true;
  });
  camera.position.copy(model.eye);
  const controls = new T.OrbitControls(camera,canvas);
  controls.target.copy(model.target);
  controls.minZoom = .65;
  controls.maxZoom = 3.6;
  controls.minPolarAngle = 0;
  controls.maxPolarAngle = Math.PI-controls.minPolarAngle;
  controls.rotateSpeed = .76;
  controls.update();
  controls.saveState();
  let selected, hover, drag, width, height, animation, frame, stopPrint;
  let progress = 0, goal = 0, printNext = false;
  const orbit = $('#orbit');
  const cue = $('#turnCue');
  const meter = $('#dialMeter');
  let orbitTime = null, cueReady = false, lastLight = 80;
  main.style.setProperty('--rows',Math.ceil(model.labels.length/2));

  function svgNode(type,parent) {
    const element = document.createElementNS('http://www.w3.org/2000/svg',type);
    parent.append(element);
    return element;
  }
  for (const label of model.labels) {
    const {short,was,now,old} = label;
    const button = document.createElement('button');
    button.className = 'part '+label.side+(old?' old':'');
    button.dataset.part = label.id;
    button.innerHTML = `<strong><b></b>${short}</strong><small>${now}</small>`;
    button.setAttribute('aria-label',[short,old?item+'保留':'另配材料',was?'原来'+was+'，现在'+now:now].join('，'));
    button.setAttribute('aria-pressed','false');
    button.onclick = () => { stopOrbit(); select(label.id); };
    button.onpointerenter = event => {
      if (event.pointerType==='mouse') highlight(label.id);
    };
    button.onpointerleave = () => highlight(null);
    const group = svgNode('g',svg);
    if (old) group.classList.add('old');
    const path = svgNode('path',group);
    const dot = svgNode('circle',group);
    list.append(button);
    Object.assign(label,{button,group,path,dot});
  }
  const knob = model.labels.find(label => label.id==='knob');
  const meshParts = [];
  for (const group of model.root.children) {
    if (!group.userData.id && !group.userData.pick) continue;
    group.traverse(object => {
      if (!object.isMesh || object.userData.shadow) return;
      meshParts.push({object,id:group.userData.id,material:object.material});
    });
  }
  const tinted = new Map();
  const ink = new T.Color(getComputedStyle(document.documentElement).getPropertyValue('--blue').trim());
  function highlight(id) {
    hover = id;
    const active = hover || selected;
    for (const {object,id,material} of meshParts) {
      if (!id || id !== active) {
        object.material = material;
        continue;
      }
      if (!tinted.has(material)) {
        const tint = material.clone();
        tint.onBeforeCompile = material.onBeforeCompile;
        tint.color.lerp(ink,.58);
        tint.emissive?.add(ink);
        if (tint.transparent) tint.opacity = Math.min(1,tint.opacity+.14);
        tinted.set(material,tint);
      }
      object.material = tinted.get(material);
    }
    for (const {id,button,group} of model.labels) {
      button.classList.toggle('active',id===active);
      group.classList.toggle('active',id===active);
      button.setAttribute('aria-pressed',String(selected===id));
    }
    main.classList.toggle('focused',!!active);
    schedule();
  }
  function select(id) {
    selected = selected===id ? null : id;
    highlight(null);
  }
  function layout() {
    if (!stage.clientWidth || !stage.clientHeight) return;
    width = stage.clientWidth;
    height = stage.clientHeight;
    renderer.setSize(width,height,false);
    svg.setAttribute('viewBox','0 0 '+width+' '+height);
    if (!compact.matches) for (const {row,button} of model.labels) {
      button.style.top = 100*row+'%';
    }
    schedule();
  }
  const point = new T.Vector3();
  const project = label => label.anchor.localToWorld(point.copy(label.pin)).project(camera);
  function placeLabels() {
    if (meter) {
      meter.hidden = drag?.id!=='knob' && hover!=='knob';
      if (!meter.hidden) {
        project(knob);
        meter.style.left = (1+point.x)*50+'%';
        meter.style.top = (1-point.y)*50+'%';
        meter.style.setProperty('--angle', (brightness*2.6)+'deg');
        const radius = options.dial*.56*height*camera.zoom/(camera.top-camera.bottom);
        meter.style.width = Math.max(90,radius*2+40)+'px';
      }
    }
    if (cue) {
      cue.hidden = !cueReady || progress>0 || !!animation || !!drag || !!hover || !!selected || orbitTime!==null;
      if (!cue.hidden) {
        project(knob);
        cue.style.left = (1+point.x)*50+'%';
        cue.style.top = (1-point.y)*50+'%';
      }
    }
    if (progress<.36) return;
    const bounds = stage.getBoundingClientRect();
    for (const label of model.labels) {
      const {id,button,side,group,path,dot} = label;
      const active = id===(hover || selected);
      project(label);
      const x = width*(1+point.x)/2, y = height*(1-point.y)/2;
      const outside = x<0 || x>width || y<0 || y>height;
      const concealed=progress<label.reveal;
      // A hidden component gets a callout only when the assembly exposes it.
      // The narrow layout uses a separate parts list, always accessible by touch.
      button.hidden=concealed&&!compact.matches;
      group.style.display = outside || concealed || (compact.matches && !active) ? 'none' : '';
      if (group.style.display==='none') continue;
      dot.setAttribute('cx',x);
      dot.setAttribute('cy',y);
      dot.setAttribute('r',active?6:4.5);
      if (compact.matches) { path.setAttribute('d',''); continue; }
      const start = button.querySelector('b').getBoundingClientRect();
      const sign = side==='left' ? 1 : -1;
      const x0 = start.left-bounds.left+start.width/2+sign*12;
      const y0 = start.top-bounds.top+start.height/2;
      const elbow = x-sign*Math.min(Math.abs(y-y0), Math.max(0,Math.abs(x-x0)-18));
      path.setAttribute('d','M'+x0+' '+y0+' H'+elbow+' L'+x+' '+y);
      if ((x-x0)*sign<0) group.style.display = 'none';
    }
  }
  function render(now) {
    frame = null;
    if (main.classList.contains('static') || !width || !height) return;
    if (orbitTime!==null) {
      turn(controls.getAzimuthalAngle()+Math.min(64,now-orbitTime)*.00055);
      orbitTime = now;
      schedule();
    }
    if (animation) {
      animation.start ??= now;
      const t = T.MathUtils.clamp((now-animation.start)/animation.duration,0,1);
      const ease = t*t*(3-2*t);
      if (animation.home) turn(homeAngle-.92*(1-ease));
      setSpread(t===1 ? goal : animation.from+(goal-animation.from)*ease);
      if (t>=1) pause();
      else schedule();
    }
    const [w,h] = model.size(progress,camera);
    const space = compact.matches || lamp ? width*.94 : width-2*list.offsetLeft-40;
    const span = Math.max(h,w*height/Math.max(1,space));
    camera.top = span/2;
    camera.bottom = -camera.top;
    camera.right = camera.top*width/height;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    for (const [original,tint] of tinted) tint.emissiveIntensity = original.emissiveIntensity;
    renderer.render(scene,camera);
    placeLabels();
    if (printNext) {
      printNext = false;
      main.classList.add('printing');
      stopPrint = cyanotype(canvas,$('#paper'),project(model.seed),() => {
        stopPrint = null;
        main.classList.remove('printing');
        schedule();
      });
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function setSpread(value) {
    progress = value;
    model.spread(progress);
    main.classList.toggle('assembled',progress<.36);
  }
  function setLight(value) {
    brightness = T.MathUtils.clamp(Math.round(value),0,100);
    if (brightness>0) lastLight = brightness;
    switchLight.setAttribute('aria-pressed',String(brightness>0));
    model.illuminate(brightness);
    schedule();
  }
  switchLight.onclick = () => setLight(brightness ? 0 : lastLight);
  const homeAngle = controls.getAzimuthalAngle();
  function turn(angle) {
    camera.position.setFromSphericalCoords(controls.getDistance(),controls.getPolarAngle(),angle).add(controls.target);
    controls.update();
  }
  function stopOrbit() {
    if (orbitTime===null) return;
    orbitTime = null;
    orbit.setAttribute('aria-pressed','false');
    schedule();
  }
  orbit.onclick = () => {
    if (orbitTime!==null) return stopOrbit();
    cueReady = false;
    if (animation) animation.home = false;
    orbitTime = performance.now();
    orbit.setAttribute('aria-pressed','true');
    schedule();
  };
  function pause() {
    stopOrbit();
    printNext = false;
    if (stopPrint) {
      stopPrint();
      stopPrint = null;
      main.classList.remove('printing');
    }
    animation = null;
  }
  function animate(end,home=false) {
    pause();
    goal = end;
    inspect.setAttribute('aria-expanded',String(!!end));
    inspect.querySelector('span').textContent=end?'合起来看成品':'拆开看旧件去向';
    if (reduced.matches || progress===goal) {
      setSpread(end);
      pause();
    } else {
      const duration = home ? 1550 : lamp ? (end ? 1350 : 1100) : 1650;
      animation = {home,from:progress,duration:Math.max(260,duration*Math.abs(end-progress))};
    }
    schedule();
  }
  function gather() {
    pause();
    controls.reset();
    select(null);
    // Start the invitation with room to turn up the light. This is a preview only.
    if (hasDial) setLight(Math.min(40,Math.round(100*(options.brightness ?? .8))));
    cueReady = hasDial;
    setSpread(reduced.matches ? 0 : 1);
    animate(0,true);
  }
  function inspectAssembly(open) {
    select(null);
    if (open || hasDial) controls.reset();
    cueReady = !open && hasDial;
    animate(open?1:0);
  }
  inspect.onclick = () => inspectAssembly(!goal);
  if (develop) $('#develop').onclick = () => {
    pause();
    controls.reset();
    select(null);
    setSpread(0);
    animate(0);
    printNext = !reduced.matches;
    schedule();
  };
  function zoom(factor) {
    handleOrbit();
    camera.zoom = T.MathUtils.clamp(camera.zoom*factor,controls.minZoom,controls.maxZoom);
    camera.updateProjectionMatrix();
    controls.update();
    schedule();
  }
  $('#in').onclick = () => zoom(1.2);
  $('#out').onclick = () => zoom(1/1.2);
  $('#reset').onclick = () => {
    handleOrbit();
    controls.reset();
    select(null);
    cueReady = hasDial;
    schedule();
  };
  controls.addEventListener('change',schedule);
  function handleOrbit() {
    if (stopPrint) pause();
    cueReady = false;
    stopOrbit();
    if (animation) animation.home = false;
    schedule();
  }
  controls.addEventListener('start',handleOrbit);
  canvas.addEventListener('keydown',event => {
    const delta = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[event.key];
    if (!delta) return;
    event.preventDefault();
    handleOrbit();
    const azimuth = controls.getAzimuthalAngle()+delta[0]*.14;
    const polar = T.MathUtils.clamp(controls.getPolarAngle()+delta[1]*.14,controls.minPolarAngle,controls.maxPolarAngle);
    camera.position.setFromSphericalCoords(controls.getDistance(),polar,azimuth).add(controls.target);
    controls.update();
  });
  const ray = new T.Raycaster();
  const pointer = new T.Vector2();
  const meshes = meshParts.map(entry => entry.object);
  function hit(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.set((event.clientX-rect.left)/width*2-1,1-(event.clientY-rect.top)/height*2);
    ray.setFromCamera(pointer,camera);
    // Through the bottle, prefer the robot. Select glass on its clear margins.
    const hits = ray.intersectObjects(meshes,false);
    let object = (hits.find(h => !h.object.userData.through) || hits[0])?.object;
    while (object && !object.userData.id && !object.userData.pick) object = object.parent;
    return object?.userData.id || object?.userData.pick;
  }
  canvas.addEventListener('pointerdown',event => {
    if (!event.isPrimary || event.button !== 0 || event.ctrlKey || event.shiftKey) {
      if (drag) drag.moved = true;
      return;
    }
    handleOrbit();
    const id = hit(event);
    highlight(null);
    drag = {pointer:event.pointerId, x:event.clientX, y:event.clientY, id, light:brightness};
    if (id === 'knob') {
      controls.enabled = false;
      canvas.setPointerCapture(event.pointerId);
    }
  },true);
  canvas.addEventListener('pointermove',event => {
    if (drag?.pointer === event.pointerId) {
      const dx = event.clientX-drag.x, dy = event.clientY-drag.y;
      if (Math.hypot(dx,dy)>4) drag.moved = true;
      if (drag.id === 'knob' && drag.moved) setLight(drag.light+(dx-dy)*.6);
    } else if (!stopPrint && event.pointerType === 'mouse' && !event.buttons ) {
      const id = hit(event);
      canvas.style.cursor = id === 'knob' ? 'ew-resize' : id && progress>=.36 ? 'pointer' : 'grab';
      const focus = progress<.36 && id!=='knob' ? null : id;
      if (hover !== focus && !animation && orbitTime===null) highlight(focus);
    }
  });
  function release(event) {
    if (drag?.pointer !== event.pointerId) return;
    if (!drag.moved && event.type==='pointerup') {
      if (drag.id==='knob') setLight(drag.light ? 0 : lastLight);
      else if (progress>=.36) select(drag.id);
    }
    controls.enabled = true;
    drag = null;
    if (meter) schedule();
  }
  canvas.addEventListener('pointerup',release);
  canvas.addEventListener('pointercancel',release);
  canvas.addEventListener('lostpointercapture',release);
  canvas.addEventListener('pointerleave',() => highlight(null));
  function lost(event) {
    event.preventDefault();
    pause();
    fallback();
  }
  canvas.addEventListener('webglcontextlost',lost);
  canvas.addEventListener('webglcontextrestored',() => location.reload());
  const observer = new ResizeObserver(() => {
    if (width!==stage.clientWidth || height!==stage.clientHeight) {
      if (stopPrint) pause();
      layout();
    }
  });
  observer.observe(stage);
  function motionChange() {
    pause();
    setSpread(goal);
    schedule();
  }
  reduced.addEventListener('change',motionChange);
  layout();
  if (model.illuminate) setLight(Math.round(100 * (options.brightness ?? .8)));
  setSpread(0);
  pause();
  printNext = develop && !reduced.matches;
  cueReady = hasDial;

  // The souvenir uses this exact revision, including edits and the current
  // brightness. Frame the assembled object without the hover overlay.
  function portrait() {
    if (main.classList.contains('static') || !width || !height) return null;
    pause();
    const selectedBefore = selected;
    selected = null;
    highlight(null);
    model.spread(0);
    try {
      const [w,h] = model.size(0);
      const half = Math.max(w,h)/2;
      const side = Math.min(canvas.width,canvas.height);
      const rx = half*canvas.width/side, ry = half*canvas.height/side;
      const photo = new T.OrthographicCamera(-rx,rx,ry,-ry,.1,100);
      photo.position.copy(model.eye);
      photo.lookAt(model.target);
      renderer.render(scene,photo);
      const output = document.createElement('canvas');
      output.width = output.height = Math.min(1200,side);
      output.getContext('2d').drawImage(canvas,(canvas.width-side)/2,(canvas.height-side)/2,
        side,side,0,0,output.width,output.height);
      return output.toDataURL('image/png');
    } finally {
      model.spread(progress);
      selected = selectedBefore;
      highlight(null);
    }
  }
  function dispose() {
    pause();
    cancelAnimationFrame(frame);
    observer.disconnect();
    reduced.removeEventListener('change',motionChange);
    canvas.removeEventListener('webglcontextlost',lost);
    controls.dispose();
    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  return {portrait,dispose,pause,inspectAssembly,get expanded(){return goal || progress},gather:lamp ? gather : undefined};
}
