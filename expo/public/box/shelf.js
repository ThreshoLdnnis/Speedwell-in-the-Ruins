// 旧物箱：像抓娃娃机的箱子，东西倒进去自己堆起来，能拨、能拎、能扔。物理用 matter-js（MIT，vendor/matter.min.js）。
// items 为已去底物件，cm 是最长边。用图像实际的透明边界计算碰撞。
const { Engine, Bodies, Body, Composite, Constraint, Query, Sleeping, Vertices, Events } = window.Matter;
const STEP = 1000 / 120, calm = matchMedia("(prefers-reduced-motion: reduce)");

async function load(item) {
  const image = new Image();
  image.src = item.src;
  await image.decode();
  const scale = Math.min(1, 700 / Math.max(image.naturalWidth, image.naturalHeight));
  const w = Math.round(image.naturalWidth * scale), h = Math.round(image.naturalHeight * scale);
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  pen.drawImage(image, 0, 0, w, h);
  const data = pen.getImageData(0, 0, w, h);
  const solid = (x, y) => data.data[(y * w + x) * 4 + 3] > 60;
  const edge = [];
  for (let y = 0; y < h; y += 2) {
    let a = 0, b = w - 1;
    while (a < w && !solid(a, y)) a += 1;
    if (a === w) continue;
    while (!solid(b, y)) b -= 1;
    edge.push({ x: a, y }, { x: b, y });
  }
  // 先在整数像素上求一次凸包。多次缩放整条边界会让共线点因为舍入误差被误判成凹点。
  const hull = Vertices.hull(edge);
  const k = Math.min(210, Math.max(72, 51 * item.cm ** .39)) / Math.max(w, h);
  return { ...item, w:w*k, h:h*k, outline:hull.map(p => ({ x:p.x*k, y:p.y*k })) };
}

export async function mountShelf(root, { items, onPick = () => {}, isPicked = () => false }) {
  const loaded = (await Promise.all(items.map((item) => load(item).catch(() => null)))).filter(Boolean);
  let motion, world, frame = 0, hover = null, grab = null, pointer = null, dead = false;
  root.classList.add("shelf");

  function build() {
    motion?.reset();
    release(false);
    hover = pointer = null;
    stop();
    root.innerHTML = `<span class="tag" aria-hidden="true"></span>
      <svg class="claw" aria-hidden="true" width="64" height="44" viewBox="0 0 64 44" fill="none" stroke="#1C1F26" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M26 2h12v9H26zM28 11C14 13 8 24 13 38l7-4M36 11c14 2 20 13 15 27l-7-4M32 11v22"/></svg>
      <i class="rope"></i>`;
    const W = root.clientWidth, H = root.clientHeight;
    root.insertAdjacentHTML("beforeend", sketch(W, H));
    const engine = Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 });
    world = { engine, W, H, things: [], tag: root.querySelector(".tag"), claw: root.querySelector(".claw"), rope: root.querySelector(".rope") };
    const wall = { isStatic: true, friction: .5 };
    // 上面敞开，留出很高的墙，倒下来的时候不会漏到外面
    Composite.add(engine.world, [Bodies.rectangle(W / 2, H + 34, W + 200, 80, wall), Bodies.rectangle(-33, H / 2 - 1500, 80, H + 3200, wall), Bodies.rectangle(W + 33, H / 2 - 1500, 80, H + 3200, wall)]);
    // 箱口只允许还没进箱的物品通过。进入之后，晃动时也会撞到上边框。
    Composite.add(engine.world, Bodies.rectangle(W / 2, -34, W + 200, 80,
      { ...wall, collisionFilter: { category: 1, mask: 1 } }));
    Events.on(engine, "beforeUpdate", limit);
    // 像把一箱东西倒进来：倒的位置左右晃，有先有后，有时几件挤在一起下来
    // 按箱子大小统一缩放：堆到大半箱，上面留出拎东西的地方
    const bulk = loaded.reduce((sum, item) => sum + item.w * item.h, 0);
    world.scale = Math.min(1.1, Math.sqrt(W * H * .6 / bulk));
    const order = loaded.filter(item => !item.reserved).map((item) => sized(item, world.scale)).map((item) => [item, Math.random() - Math.sqrt(item.w * item.h) / 260]).sort((a, b) => a[1] - b[1]).map(([item]) => item);
    // 四个常用案例最后落下，便于在物堆表面辨认和挑选。
    const featured = ["toy", "denim", "phone", "headphone"];
    order.sort((a,b) => featured.indexOf(a.id) - featured.indexOf(b.id));
    let when = 0, spout = W * (.3 + Math.random() * .4), drift = Math.random() < .5 ? -1 : 1;
    world.queue = order.map((item) => {
      when += (Math.random() < .35 ? 4 : 10 + Math.random() * 24) * Math.min(1, 16 / loaded.length);
      spout += drift * W * (.06 + Math.random() * .2);
      if (spout < W * .12 || spout > W * .88) { drift *= -1; spout = Math.max(W * .12, Math.min(W * .88, spout)); }
      if (featured.includes(item.id)) {
        const x = W * {toy:.14,denim:.83,phone:.36,headphone:.61}[item.id];
        return {item,when,x,y:-item.h-35,angle:item.id==="headphone" ? .14 : -.2,push:0,spin:(Math.random()-.5)*.026};
      }
      return { item, when, x: spout + (Math.random() - .5) * W * .16, y: -item.h - 40 - Math.random() * 160, angle: Math.random() * 6.28, push: (Math.random() - .5) * 7, spin: (Math.random() - .5) * .16 };
    });
    world.clock = 0;
    if (calm.matches) { while (world.queue.length || world.clock < 2400) step(); draw(); } else run();
  }

  const sized = (item, k) => ({ ...item, w: item.w * k, h: item.h * k, outline: item.outline.map((point) => ({ x: point.x * k, y: point.y * k })) });

  function put(item, x, y, angle) {
    const hull = item.outline, centre = Vertices.centre(hull);
    const body = Bodies.fromVertices(x, y, [hull], { friction: .45, frictionStatic: .8, frictionAir: .012, restitution: .12, density: .0012, slop: .6, sleepThreshold: 40 });
    body.collisionFilter.category = 2;
    Body.setAngle(body, angle);
    const button = document.createElement("button");
    button.className = "thing-on"; button.type = "button"; button.dataset.shelf = item.id; button.setAttribute("aria-haspopup","dialog"); button.setAttribute("aria-label", item.name);
    button.setAttribute("aria-pressed", String(isPicked(item.id)));
    button.style.cssText = `width:${item.w}px;height:${item.h}px;transform-origin:${centre.x}px ${centre.y}px`;
    button.innerHTML = `<img src="${item.src}" alt="">`;
    root.append(button);
    const thing = { item, body, button, centre, scale:1 };
    Composite.add(world.engine.world, body);
    world.things.push(thing);
    return thing;
  }

  function scaleThing(thing, scale) {
    const ratio = scale / thing.scale;
    Body.scale(thing.body, ratio, ratio);
    thing.scale = scale;
  }

  function step() {
    world.clock += 1;
    while (world.queue[0]?.when <= world.clock) {
      const { item, x, y, angle, push, spin } = world.queue.shift(), { body } = put(item, Math.max(item.w/2+8, Math.min(world.W-item.w/2-8, x)), y, angle);
      Body.setVelocity(body, { x: push, y: 4 + Math.random() * 5 });
      Body.setAngularVelocity(body, spin);
    }
    for (const thing of world.things) {
      const {body, fall} = thing;
      if (!fall || world.clock < fall.start) continue;
      const age = world.clock - fall.start;
      if (age === 0) {
        Sleeping.set(body,false);
        Body.setVelocity(body,{x:(Math.random()-.5)*2.8,y:Math.random()});
        Body.setAngularVelocity(body,(Math.random()-.5)*.12);
      }
      // 趁刚起落时，把图像和碰撞轮廓一起恢复到箱子里的尺寸。
      const p = Math.min(1, age / 36);
      scaleThing(thing, fall.scale + (1-fall.scale)*p*(2-p));
      if (p===1) thing.fall = null;
    }
    motion?.step(world, STEP / 1000);
    Engine.update(world.engine, STEP);
  }

  // 手画的框：一笔画完再描一遍，线有点抖，角上收不齐
  function sketch(W, H) {
    const line = (gap, shake) => {
      const l = gap, t = gap, r = W - gap, b = H - gap, c = 20, jig = () => (Math.random() - .5) * shake;
      const side = (x1, y1, x2, y2) => {
        const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 130)); let d = "";
        for (let i = 1; i <= n; i += 1) {
          const at = (k) => [x1 + (x2 - x1) * k + jig(), y1 + (y2 - y1) * k + jig()], [mx, my] = at((i - .5) / n), [x, y] = at(i / n);
          d += `Q${mx.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
        }
        return d;
      };
      const bend = (cx, cy, x, y) => `Q${(cx + jig()).toFixed(1)} ${(cy + jig()).toFixed(1)} ${x} ${y}`;
      return `M${l + c - 9 + jig()} ${t + jig()}${side(l + c, t, r - c, t)}${bend(r, t, r, t + c)}${side(r, t + c, r, b - c)}${bend(r, b, r - c, b)}${side(r - c, b, l + c, b)}${bend(l, b, l, b - c)}${side(l, b - c, l, t + c)}${bend(l, t, l + c + 12, t - 2)}`;
    };
    return `<svg class="frame" aria-hidden="true" width="${W}" height="${H}" fill="none" stroke="#1C1F26" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" stroke-width="2.2" d="${line(5, 5)}"/><path pathLength="1" stroke-width="1.1" opacity=".6" d="${line(6.5, 7)}"/></svg>`;
  }

  function limit() {
    for (const { body } of world.things) {
      if (body.isSleeping) continue;
      if (body.bounds.min.y >= 6) body.collisionFilter.category = 1;
      if (body.speed > 18) Body.setVelocity(body, { x: body.velocity.x * 18 / body.speed, y: body.velocity.y * 18 / body.speed });
      if (Math.abs(body.angularVelocity) > .14) Body.setAngularVelocity(body, Math.sign(body.angularVelocity) * .14);
    }
  }

  function draw() {
    motion?.draw();
    for (const thing of world.things) {
      const { body, button, centre } = thing;
      // 定格只影响新物品的绘制。碰撞和手势仍按每秒 120 步计算。
      if (thing.nextFrame > world.clock) continue;
      if (thing.landing) thing.nextFrame = world.clock + 10;
      if (isPicked(thing.item.id)) button.style.setProperty("--undo-tilt", (-body.angle).toFixed(4)+"rad");
      button.style.transform = `translate(${(body.position.x - centre.x).toFixed(2)}px,${(body.position.y - centre.y).toFixed(2)}px) rotate(${body.angle.toFixed(4)}rad) scale(${thing.scale})`;
    }
    const shown = hover;
    if (shown) {
      const { min, max } = shown.body.bounds, tag = world.tag, half = tag.offsetWidth / 2;
      const x = Math.max(half + 12, Math.min(world.W - half - 12, (min.x + max.x) / 2));
      const lifted = grab && grab.moved >= 6, y = lifted ? Math.min(world.H - 48, max.y + 10) : Math.max(8, min.y - 46);
      tag.style.transform = `translate(${x - half}px,${y}px)`;
    }
    // 拎起来的时候，从箱顶放下一只爪子
    if (grab && grab.moved >= 6) {
      const { min } = grab.body.bounds, x = grab.constraint.pointA.x, y = Math.max(6, Math.min(min.y + 8, world.H - 60));
      world.claw.style.transform = `translate(${x - 32}px,${y - 34}px)`;
      world.rope.style.cssText = `transform:translateX(${x}px);height:${Math.max(0, y - 32)}px`;
    }
  }
  function label(thing, isPicked) {
    const tag = world.tag;
    tag.classList.toggle("on", Boolean(thing));
    if (thing) { tag.textContent = thing.item.name; tag.classList.toggle("picked", isPicked); }
  }
  function run() {
    cancelAnimationFrame(frame);
    let last = performance.now(), rest = 0, owed = 0;
    const tick = (now) => {
      if (dead || !root.isConnected) return stop();
      // 固定小步长：扔得快也不会穿过别的东西，不同刷新率手感一样
      owed = Math.min(130, owed + now - last); last = now;   // 窗口不在前台时帧数会掉，这样不会变成慢动作
      while (owed >= STEP) { step(); owed -= STEP; }
      draw();
      rest = !motion?.active && !grab && !world.queue.length && world.things.every((thing) => !thing.fall && thing.body.isSleeping) ? rest + 1 : 0;
      frame = rest > 10 ? 0 : requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  function stop() { cancelAnimationFrame(frame); frame = 0; if (world) { Events.off(world.engine); Engine.clear(world.engine); } }
  const wake = () => { for (const thing of world.things) Sleeping.set(thing.body, false); if (!frame) run(); };

  const at = (event) => { const box = root.getBoundingClientRect(); return { x: event.clientX - box.left - root.clientLeft, y: event.clientY - box.top - root.clientTop }; };
  // 叠在一起时取最上面那件
  const under = (point) => { const hits = Query.point(world.things.map((thing) => thing.body), point); return world.things.findLast((thing) => hits.includes(thing.body)) ?? null; };
  function choose(thing) {
    onPick(thing.item, thing.button);
    label(hover, isPicked(thing.item.id));
    draw();
  }

  const listeners = {
    pointermove(event) {
      const point = at(event), before = pointer; pointer = point;
      if (grab) {
        grab.moved += Math.hypot(point.x - before.x, point.y - before.y);
        if (grab.moved >= 6) root.classList.add("lifting");
        grab.constraint.pointA = { x: Math.max(30, Math.min(world.W - 30, point.x)), y: Math.max(40, Math.min(world.H - 20, point.y)) };
        return;
      }
      const thing = under(point);
      root.classList.toggle("can-grab", Boolean(thing));
      if (thing !== hover) { hover = thing; label(thing, thing && isPicked(thing.item.id)); draw(); }
      if (!thing || !before || calm.matches || event.pointerType === "touch") return;
      const cap = (n) => Math.max(-26, Math.min(26, n)), dx = cap(point.x - before.x), dy = cap(point.y - before.y);
      if (Math.hypot(dx, dy) < 3) return;
      wake();
      Body.applyForce(thing.body, point, { x: dx * thing.body.mass * 2.8e-4, y: dy * thing.body.mass * 2.8e-4 });
    },
    pointerdown(event) {
      const point = at(event), thing = event.button ? null : under(point);
      if (!thing) return;
      event.preventDefault();
      pointer = point;
      const dx = point.x - thing.body.position.x, dy = point.y - thing.body.position.y;
      grab = { thing, body: thing.body, moved: 0, constraint: Constraint.create({ pointA: point, bodyB: thing.body, pointB: { x: dx, y: dy }, length: 0, stiffness: .06, damping: .1 }) };
      root.setPointerCapture(event.pointerId);
      root.classList.add("grabbing");
      if (!calm.matches) { wake(); Composite.add(world.engine.world, grab.constraint); }
    },
    pointerup() { release(true); },
    pointercancel() { release(false); },
    pointerleave() { if (grab) return; hover = null; pointer = null; label(null); },
    click(event) {
      // 键盘回车触发的 click 没有坐标，鼠标的点选已经在 pointerup 里处理
      const button = event.target.closest("[data-shelf]");
      if (button && (event.detail === 0 || root.closest(".tidy"))) { event.stopPropagation(); choose(world.things.find((thing) => thing.button === button)); }
    }
  };
  function release(click) {
    if (!grab) return;
    const { thing, constraint, moved } = grab;
    Composite.remove(world.engine.world, constraint);
    root.classList.remove("grabbing", "lifting");
    grab = null;
    if (moved >= 6) { world.things.push(...world.things.splice(world.things.indexOf(thing), 1)); root.append(thing.button); }   // 拎过的放到最上面
    else if (click) choose(thing);
  }
  for (const [name, handler] of Object.entries(listeners)) root.addEventListener(name, handler);
  const resize = new ResizeObserver(() => {
    if (Math.abs(root.clientWidth - world.W) > 2 || Math.abs(root.clientHeight - world.H) > 2) build();
  });
  resize.observe(root);
  build();

  return {
    // 即使在开场物件还未全部落入时点货架，也能一次看到所有物件。
    showAll() {
      while (world.queue.length) step();
      draw();
    },
    attachMotion(controller) { motion = controller; motion.connect(wake); },
    // 从相册取出一件。再次点同一张照片时，让同一件重新落下。
    async drop(item, onLand) {
      let ready = loaded.find(entry => entry.id === item.id);
      if (!ready) {
        ready = await load(item);
        if (dead || !root.isConnected) return;
        loaded.push(ready);
      }
      ready.reserved = false;
      const old = world.things.find(thing => thing.item.id === item.id);
      if (old) {
        Composite.remove(world.engine.world, old.body);
        old.button.remove();
        world.things.splice(world.things.indexOf(old), 1);
      }
      world.queue = world.queue.filter(entry => entry.item.id !== item.id);
      hover = null; label(null);
      const piece = sized(ready, world.scale);
      // 优先从靠近中间、能容下整件物品的空隙落下。
      const clearance = x => world.things.reduce((top, {body:{bounds}}) =>
        bounds.max.x < x-piece.w/2 || bounds.min.x > x+piece.w/2 ? top : Math.min(top,bounds.min.y), world.H);
      const candidates = [.52,.40,.64,.27,.74,.17,.83].map(r => world.W*r);
      const x = candidates.find(x => clearance(x) > piece.h+32) ??
        candidates.reduce((a,b) => clearance(a) >= clearance(b) ? a : b);
      const thing = put(piece, x, -piece.h * .56, -.21);
      Body.setAngularVelocity(thing.body, .008);
      if (calm.matches) {
        for (let i = 0; i < 320; i++) step();
        draw();
        return;
      }
      const engine = world.engine;
      thing.landing = true;
      function contact({ pairs }) {
        const pair = pairs.find(p => p.bodyA === thing.body || p.bodyB === thing.body);
        if (!pair) return;
        Events.off(engine, "collisionStart", contact);
        thing.landing = false;
        thing.nextFrame = 0;
        onLand(thing.button);
      }
      Events.on(engine, "collisionStart", contact);
      draw();
      wake();
    },
    // 直接从画面这一帧的货架姿态松开。切换途中点第二次也不需要移到箱外重排。
    scatter() {
      if (calm.matches) return;
      Engine.clear(world.engine);
      Composite.setModified(world.engine.world, true);
      for (const thing of world.things) {
        const {button, body, centre} = thing;
        const m = new DOMMatrixReadOnly(getComputedStyle(button).transform);
        const scale = Math.hypot(m.a,m.b);
        const x = centre.x+m.e, y = centre.y+m.f;
        Body.setPosition(body,{x,y});
        Body.setAngle(body,Math.atan2(m.b,m.a));
        scaleThing(thing,scale);
        body.collisionFilter.category = body.bounds.min.y >= 6 ? 1 : 2;
        Sleeping.set(body,true);
        const delay = Math.round(Math.max(0, 1-y/world.H)*18 + Math.random()*7);
        thing.fall = {scale, start:world.clock+1+delay};
      }
      hover = pointer = null;
      label(null);
      draw();
      run();
    },
    destroy() { dead = true; motion?.reset(); stop(); resize.disconnect(); for (const [name, handler] of Object.entries(listeners)) root.removeEventListener(name, handler); }
  };
}
