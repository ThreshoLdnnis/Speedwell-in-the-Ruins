// In the single-file set, a hash switch replaces the current viewer in-place.
// Individual pages use plain links and the same rendering path.
(() => {
  const {mode,work} = document.body.dataset;
  let dispose;
  function open() {
    const current = mode==='set' && location.hash.slice(1);
    const source = CASES.find(c=>c.id===current) || CASES.find(c=>c.id===work);
    dispose?.();
    document.body.dataset.work = source.id;
    dispose = mount(source,mode);
  }
  if (mode==='set') window.addEventListener('hashchange',open);
  open();
})();

function mount(source,mode) {
  const $ = selector => document.querySelector(selector);
  const {id,name,item,to} = source;
  const main = $('main');
  main.className = '';
  const allowLight = id !== 'amber';
  const nav = CASES.map(c => {
    const link = mode === 'set' ? '#'+c.id : c.id+'.html';
    return `<a href="${link}" ${c === source ? 'aria-current="page"' : ''}>${c.name}</a>`;
  }).join('');
  document.title = name+' · 3D 拆解 | 废墟里的婆婆纳';
  main.innerHTML = `
    <header>
      <div class="title">
        <h1>${name}</h1>
        <p>${item} <span>⟶</span> ${to}</p>
      </div>
      ${mode === 'single' ? '' : '<nav aria-label="切换作品">'+nav+'</nav>'}
      <div class="tools" role="group" aria-label="视图工具">
        <button id="develop" aria-label="重新显影" title="重新显影">
          <svg viewBox="0 0 24 24"><circle cx="5" cy="5" r="1"/><circle cx="12" cy="5" r="1.4"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="12" r=".5"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="2"/><circle cx="5" cy="19" r=".5"/><circle cx="12" cy="19" r="1"/><circle cx="19" cy="19" r="1.6"/></svg>
        </button>
        <button id="tags" aria-pressed="true" aria-label="零件标注" title="显示或隐藏标注">
          <svg viewBox="0 0 24 24"><path d="M3 5h8l10 10-7 7L3 11z"/><circle cx="7.5" cy="9" r="1.25"/></svg>
        </button>
        <button id="out" aria-label="缩小" title="缩小"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>
        <button id="in" aria-label="放大" title="放大"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg></button>
        <button id="reset" aria-label="复位视角" title="复位视角">
          <svg viewBox="0 0 24 24"><path d="M4 10a8.25 8.25 0 1 1 1.5 7M4 4v6h6"/></svg>
        </button>
      </div>
    </header>
    <section id="stage" aria-label="${name}三维结构示意">
      <canvas id="model" tabindex="0" aria-label="${name}。拖动或按方向键旋转，滚轮缩放，右键拖动平移。${id === 'murmur' ? '左右拖动旋钮调光。' : ''}"></canvas>
      <canvas id="paper" aria-hidden="true" hidden></canvas>
      <svg id="leaders" aria-hidden="true"></svg>
    </section>
    <div id="labels" role="group" aria-label="部件与用途"></div>
    <div class="legend">
      <span><b class="old"></b>${item}保留</span>
      <span><b></b>另配材料</span>
    </div>
    <p class="note">外观按案例重建 · 尺寸和电气未核对</p>
    <footer>
      <div class="gestures">拖动旋转 · 滚轮缩放 · ${id==='murmur' ? '拖旋钮调光' : '右键平移'}</div>
      <div class="transport">
        <button id="play" aria-label="播放拆解">
          <svg viewBox="0 0 24 24"><path class="play" d="M7 4 20 12 7 20Z"/><path class="pause" d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>
        </button>
        <button id="whole">合上</button>
        <input id="spread" type="range" min="0" max="100" value="0" aria-label="拆开程度">
        <button id="apart">拆开</button>
      </div>
      <label class="dim" ${allowLight ? '' : 'hidden'}>
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>
        <input id="light" type="range" min="0" max="100" value="80" aria-label="灯光亮度">
        <output for="light">80%</output>
      </label>
    </footer>
    <p id="fallback" hidden>当前显示静态对照图，三维交互需要 WebGL 2。<a download="${id}-3d.png">保存原图</a></p>`;

  const canvas = $('#model');
  const stage = $('#stage');
  const range = $('#spread');
  const light = $('#light');
  const play = $('#play');
  const compact = matchMedia('(max-width: 760px) and (min-height: 540px), (max-width: 559px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const svg = $('#leaders');
  const list = $('#labels');
  function fallback() {
    main.className = 'static';
    $('#fallback').hidden = false;
    const img = new Image();
    img.id = 'poster';
    img.src = $('#still-'+id)?.textContent || 'shots/'+id+'-3d.png';
    img.alt = name+'组装与拆解对照。'+source.mats.map(p => p.short+'，'+p.now).join('。');
    $('#fallback a').href = img.src;
    stage.append(img);
  }
  if (!window.THREE || !canvas.getContext('webgl2',{antialias:true,alpha:true})) {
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
  const builders = {murmur:window.makeMurmur,amber:window.makeAmber,woven:window.makeWoven,toy:window.makeToy};
  const model = builders[id](scene,source);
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
  controls.minPolarAngle = .18;
  controls.maxPolarAngle = Math.PI-.18;
  controls.rotateSpeed = .76;
  controls.update();
  controls.saveState();
  let selected, hover, drag, width, height, animation, frame, intro, stopPrint;
  let progress = 0, goal = 1, printNext = false;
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
    button.innerHTML = `<strong><b></b>${short}</strong>` +
      (was ? `<small><span>原来</span> ${was}</small><small><span>现在</span> ${now}</small>` : `<small>${now}</small>`);
    button.setAttribute('aria-label',[short,old?item+'保留':'另配材料',was?'原来'+was+'，现在'+now:now].join('，'));
    button.setAttribute('aria-pressed','false');
    button.onclick = () => { pause(); select(label.id); };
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
    if (id && list.hidden) showLabels(true);
    selected = selected===id ? null : id;
    highlight(null);
    const part = model.labels.find(p => p.id===selected);
    if (part?.reveal && progress<part.reveal) animate(1);
  }
  function layout() {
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
    if (list.hidden) return;
    const bounds = stage.getBoundingClientRect();
    for (const label of model.labels) {
      const {id,button,side,group,path,dot} = label;
      const active = id===(hover || selected);
      project(label);
      const x = width*(1+point.x)/2, y = height*(1-point.y)/2;
      const outside = x<0 || x>width || y<0 || y>height;
      group.style.display = outside || progress<label.reveal || (compact.matches && !active) ? 'none' : '';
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
    if (animation) {
      const t = T.MathUtils.clamp((now-animation.start)/animation.duration,0,1);
      setSpread(t===1 ? goal : animation.from+(goal-animation.from)*(t*t*(3-2*t)));
      if (t>=1) pause();
      else schedule();
    }
    const [w,h] = model.size(progress);
    const space = compact.matches || list.hidden ? width*.94 : width-2*list.offsetLeft-40;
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
        intro = setTimeout(() => animate(1),1150);
      });
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function fill(input) {
    input.style.setProperty('--amount',input.value+'%');
    input.setAttribute('aria-valuetext',input.value+'%');
  }
  function setSpread(value) {
    progress = value;
    // Reserve both endpoint readings for the frame that ends playback.
    range.value = value===0 || value===1 ? value*100 : T.MathUtils.clamp(Math.round(value*100),1,99);
    fill(range);
    model.spread(progress);
    $('#whole').setAttribute('aria-pressed',String(value===0));
    $('#apart').setAttribute('aria-pressed',String(value===1));
  }
  function setLight(value) {
    light.value = value;
    fill(light);
    $('output').textContent = light.value+'%';
    model.illuminate(Number(light.value));
    schedule();
  }
  function pause() {
    printNext = false;
    clearTimeout(intro);
    if (stopPrint) {
      stopPrint();
      stopPrint = null;
      main.classList.remove('printing');
    }
    animation = null;
    play.classList.remove('running');
    play.setAttribute('aria-label',progress>=1 || (progress>0 && goal===0) ? '播放合拢' : '播放拆解');
  }
  function animate(end) {
    pause();
    goal = end;
    if (reduced.matches || progress===goal) {
      setSpread(end);
      pause();
    } else {
      animation = {from:progress,start:performance.now(),duration:Math.max(260,1650*Math.abs(end-progress))};
      play.classList.add('running');
      play.setAttribute('aria-label','暂停');
    }
    schedule();
  }
  play.onclick = () => {
    if (animation) pause();
    else animate(progress>=1 ? 0 : progress<=0 ? 1 : goal);
  };
  $('#whole').onclick = () => animate(0);
  $('#apart').onclick = () => animate(1);
  range.onpointerdown = pause;
  range.oninput = () => {
    pause();
    const value = Number(range.value)/100;
    goal = value>progress ? 1 : 0;
    setSpread(value);
    pause();
    schedule();
  };
  light.oninput = () => { pause(); setLight(light.value); };
  function showLabels(on) {
    list.hidden = !on;
    svg.style.display = on?'':'none';
    main.classList.toggle('bare',!on);
    $('.legend').hidden = !on;
    $('#tags').setAttribute('aria-pressed',String(on));
    layout();
  }
  $('#tags').onclick = () => {
    pause();
    showLabels(list.hidden);
    select(null);
  };
  $('#develop').onclick = () => {
    pause();
    controls.reset();
    select(null);
    setSpread(0);
    goal = 1;
    pause();
    printNext = !reduced.matches;
    schedule();
  };
  function zoom(factor) {
    pause();
    camera.zoom = T.MathUtils.clamp(camera.zoom*factor,controls.minZoom,controls.maxZoom);
    camera.updateProjectionMatrix();
    controls.update();
    schedule();
  }
  $('#in').onclick = () => zoom(1.2);
  $('#out').onclick = () => zoom(1/1.2);
  $('#reset').onclick = () => {
    pause();
    controls.reset();
    select(null);
    schedule();
  };
  controls.addEventListener('change',schedule);
  controls.addEventListener('start',pause);
  canvas.addEventListener('keydown',event => {
    const delta = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[event.key];
    if (!delta) return;
    event.preventDefault();
    pause();
    const azimuth = controls.getAzimuthalAngle()+delta[0]*.14;
    const polar = T.MathUtils.clamp(controls.getPolarAngle()+delta[1]*.14,.18,Math.PI-.18);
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
    pause();
    const id = hit(event);
    highlight(null);
    drag = {pointer:event.pointerId, x:event.clientX, y:event.clientY, id, light:Number(light.value)};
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
    } else if (!stopPrint && event.pointerType === 'mouse' && !event.buttons && !list.hidden) {
      const id = hit(event);
      canvas.style.cursor = id === 'knob' ? 'ew-resize' : id ? 'pointer' : 'grab';
      if (hover !== id) highlight(id);
    }
  });
  function release(event) {
    if (drag?.pointer !== event.pointerId) return;
    if (!drag.moved && event.type==='pointerup') select(drag.id);
    controls.enabled = true;
    drag = null;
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
  reduced.addEventListener('change',pause);
  layout();
  if (model.illuminate) setLight(light.value);
  setSpread(0);
  pause();
  printNext = !reduced.matches;

  return () => {
    pause();
    cancelAnimationFrame(frame);
    observer.disconnect();
    reduced.removeEventListener('change',pause);
    canvas.removeEventListener('webglcontextlost',lost);
    controls.dispose();
    environment.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
