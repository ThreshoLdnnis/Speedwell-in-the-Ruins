const flower = document.querySelector('.pressed-flower');
const stage = flower.closest('main');
const pile = stage.querySelector('.pile');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

let x, y, homeX, homeY, radius, width, height, skyline;
let vx = 0, vy = 0, angle = 0, spin = 0;
let drag, sweep, frame, lastTime;

// 在低分辨率画布上读取旧物透明轮廓。只在布局改变或图片载入时重建。
const sample = 3;
function measurePile() {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width / sample);
  canvas.height = Math.ceil(height * .48 / sample);
  const ctx = canvas.getContext('2d');
  const base = pile.getBoundingClientRect();
  const bounds = stage.getBoundingClientRect();
  const top = height - canvas.height * sample;
  for (const img of pile.children) {
    if (!img.naturalWidth) continue;
    const w = img.offsetWidth, h = img.offsetHeight;
    ctx.setTransform(1/sample, 0, 0, 1/sample, 0, 0);
    ctx.translate(base.left - bounds.left + img.offsetLeft, base.top - bounds.top + img.offsetTop + h*.7 - top);
    ctx.rotate(parseFloat(img.style.rotate) * Math.PI/180);
    ctx.drawImage(img, -w/2, -h*.7, w, h);
  }
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  skyline = new Float32Array(canvas.width).fill(height);
  for (let col = 0; col < canvas.width; col++) {
    for (let row = 0; row < canvas.height; row++) {
      if (pixels[4*(row*canvas.width + col)+3] < 120) continue;
      skyline[col] = top + row * sample;
      break;
    }
  }
}

// 花瓣轻轻搭在物件上，细花梗可以伸进缝隙。
function floorAt(cx) {
  if (!skyline) measurePile();
  let floor = height - radius;
  for (let dx = -radius*.66; dx <= radius*.66; dx += sample) {
    const edge = skyline[Math.floor((cx+dx)/sample)];
    floor = Math.min(floor, edge - Math.sqrt(radius*radius - dx*dx) + .58*radius);
  }
  return floor;
}
function paint() {
  flower.style.transform = 'translate(' + (x-homeX) + 'px,' + (y-homeY) + 'px) rotate(' + angle + 'rad)';
}
function reset() {
  cancelAnimationFrame(frame);
  frame = drag = sweep = null;
  flower.style.transform = '';
  if (!flower.offsetWidth) return;
  width = stage.clientWidth;
  height = stage.clientHeight;
  radius = flower.offsetWidth / 2;
  x = homeX = flower.offsetLeft;
  y = homeY = flower.offsetTop;
  vx = vy = angle = spin = 0;
  skyline = null;
}
function tick(now) {
  const dt = clamp((now-lastTime)/1000, 0, .032);
  lastTime = now;
  vx *= Math.exp(-1.35*dt);
  vy += height * 1.62 * dt;
  spin *= Math.exp(-1.8*dt);
  x += vx*dt;
  y += vy*dt;
  angle += spin*dt;
  if (x < radius || x > width-radius) {
    x = clamp(x, radius, width-radius);
    vx *= -.45;
    spin *= -.6;
  }
  if (y < radius) { y = radius; vy = Math.abs(vy)*.36; }
  const floor = floorAt(x);
  if (y >= floor && vy >= 0) {
    y = floor;
    vx *= .66;
    vy *= -.27;
    spin *= .42;
    if (Math.abs(vy) < 24 && Math.abs(vx) < 15) {
      paint();
      frame = null;
      return;
    }
  }
  paint();
  frame = requestAnimationFrame(tick);
}
function toss(dx,dy) {
  cancelAnimationFrame(frame);
  if (reduced.matches) return;
  const limit = Math.min(width, height);
  vx = clamp(dx, -limit*.94, limit*.94);
  vy = clamp(dy, -height*.9, height*.72);
  spin = clamp(vx/radius*.42, -9, 9);
  lastTime = performance.now();
  frame = requestAnimationFrame(tick);
}
function tap() {
  toss((x < width/2 ? 1 : -1)*height*.23, -height*.57);
}
function point(e) {
  return {x:e.clientX, y:e.clientY, time:e.timeStamp};
}
flower.addEventListener('pointerdown', e => {
  if (e.button !== 0 || drag) return;
  flower.setPointerCapture(e.pointerId);
  cancelAnimationFrame(frame);
  frame = sweep = null;
  drag = {id:e.pointerId, px:x, py:y, start:point(e), last:point(e), moved:false};
  vx = vy = 0;
});
flower.addEventListener('pointermove', e => {
  if (!drag) {
    if (e.pointerType === 'mouse' && !frame && !e.buttons) sweep ??= point(e);
    return;
  }
  if (drag.id !== e.pointerId) return;
  const dx = e.clientX - drag.start.x, dy = e.clientY - drag.start.y;
  if (Math.hypot(dx,dy) > 4) drag.moved = true;
  const seconds = Math.max(8, e.timeStamp - drag.last.time)/1000;
  const nx = clamp(drag.px+dx, radius, width-radius);
  const ny = clamp(drag.py+dy, radius, height-radius);
  vx = .4*vx + .6*(nx-x)/seconds;
  vy = .4*vy + .6*(ny-y)/seconds;
  x = nx; y = ny;
  drag.last = point(e);
  paint();
});
function release(e) {
  if (drag?.id !== e.pointerId) return;
  const {moved,last} = drag;
  drag = null;
  if (!moved && e.type === 'pointerup') return tap();
  const speed = e.type === 'pointerup' && e.timeStamp-last.time < 85 ? .58 : 0;
  toss(vx*speed, vy*speed);
}
flower.addEventListener('pointerup', release);
flower.addEventListener('lostpointercapture', release);
flower.addEventListener('click', e => { if (e.detail === 0) tap() });
// 穿过花才施力，移到花上准备抓取时不会躲开。
flower.addEventListener('pointerleave', e => {
  if (!sweep || drag || frame) return;
  const dt = Math.max(16, e.timeStamp - sweep.time);
  const dx = e.clientX - sweep.x, dy = e.clientY - sweep.y;
  sweep = null;
  if (dt < 340 && Math.hypot(dx,dy) > radius*.65) {
    const impulse = Math.min(width, height)*.54;
    toss(clamp(410*dx/dt, -impulse, impulse), 250*dy/dt - height*.21);
  }
});
pile.addEventListener('load', () => { skyline = null; }, true);
new ResizeObserver(reset).observe(stage);
window.addEventListener('hashchange', reset);
reduced.addEventListener('change', reset);
reset();
