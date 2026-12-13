import {showActions,openSources} from './journey.js';
import { works, artwork } from './works.js';
import { showVoice } from './voices.js';

const stage = document.querySelector('#stage');
const wall = document.querySelector('#wall');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mod = (n, length) => ((n % length) + length) % length;
const opening = 'D1';
const closing = 'G2';
const entry = new URLSearchParams(location.search).get('show');
const presenting = true;
const workName = id => presenting && works[id][2] === closing ? '耳语灯' : works[id][0];
let current = 0;
const favorite = document.querySelector('#favorite');
const favoriteKey = () => 'speedwell.collection.favorite.' + works[current][2];

const volatileSaves = new Set();
let persistent = true;
function isSaved(key){
  if(persistent){
    try {return localStorage.getItem(key)==='1'}
    catch {persistent=false}
  }
  return volatileSaves.has(key);
}
function syncFavorite() {
  const saved = isSaved(favoriteKey());
  favorite.setAttribute('aria-pressed', String(saved));
  favorite.dataset.tip = saved ? '取消收藏' : '收藏作品';
}
favorite.addEventListener('click', () => {
  const key = favoriteKey();
  const remove=isSaved(key);
  if(persistent){
    try {if(remove)localStorage.removeItem(key);else localStorage.setItem(key,'1')}
    catch {persistent=false}
  }
  if(remove)volatileSaves.delete(key);else volatileSaves.add(key);
  syncFavorite();
});
window.addEventListener('storage', syncFavorite);

const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const slots = [stage, previous, next];
const trio = id => [id, mod(id - 1, works.length), mod(id + 1, works.length)];
const ease = 'cubic-bezier(.2,.75,.3,1)';

function showTrio(id, moving = false) {
  const direction = id === mod(current + 1, works.length) ? 1
    : id === mod(current - 1, works.length) ? -1 : 0;
  const oldArt = stage.firstChild;
  const release = stage.style.translate || '0 0';
  stage.style.translate = '';
  stage.parentElement.removeAttribute('data-toward');
  const ids = trio(id);
  slots.forEach((slot, i) => {
    const art = artwork(ids[i], true);
    slot.replaceChildren(art);
    if (i) {
      art.alt = '';
      slot.setAttribute('aria-label', (i === 1 ? '上一件，' : '下一件，') + workName(ids[i]));
      slot.title = workName(ids[i]);
    }
  });
  current = id;
  const name = workName(id);
  stage.firstChild.alt = name;
  document.querySelector('h1').textContent = name;
  showVoice(works[id]);
  showActions(works[id][2]);
  document.querySelector("#originalItem dd").textContent=works[id][1];
  const url = new URL(location.href);
  url.searchParams.set('show', works[id][2]);
  if (url.href !== location.href) history.replaceState(null,'',url);
  syncFavorite();
  if (!moving || reduced.matches) return;
  // 主图在展签上方进出，避免从屏幕边缘穿过文字和收藏星星。
  if (direction) {
    stage.append(oldArt);
    const exit = oldArt.animate([
      {translate: release, opacity: 1},
      {translate: '0 ' + (-direction * 28) + '%', opacity: 0}
    ], {duration: 110, easing: 'ease-out'});
    exit.onfinish = () => oldArt.remove();
  }
  for (const slot of slots) {
    const y = (direction || .25) * (slot === stage ? 26 : 42);
    slot.firstChild.animate([
      {transform: 'translateY(' + y + '%) scale(.96)', opacity: 0},
      {transform: 'none', opacity: 1}
    ], {duration: 200, easing: ease});
  }
}
function fill(button, id) {
  button.dataset.work = id;
  button.setAttribute('aria-label', workName(id));
  button.replaceChildren(artwork(id, false));
}
function choose(id, moving = true) {
  // 三件展示品与四列互斥，只交换本次进出展示区的作品。
  const old = trio(current);
  const incoming = trio(id);
  const outgoing = old.filter(item => !incoming.includes(item));
  const swaps = incoming.filter(item => !old.includes(item)).map(item =>
    wall.querySelector('[data-work="' + item + '"]'));
  swaps.forEach((button, i) => fill(button, outgoing[i]));
  showTrio(id, moving);
}
function step(delta) {
  choose(mod(current + delta, works.length));
}
previous.onclick = () => step(-1);
next.onclick = () => step(1);
showTrio(current);

// 每列只放一份作品。越过上下边界后，在视口外绕回另一端。
const lanes = [
  { speed: -1, ids: [27,22,32,8,34,16,31,4,15] },
  { speed: .68, ids: [2,24,23,6,19,11,7,28,14] },
  { speed: -.68, ids: [25,9,29,12,37,5,13,26,33,21] },
  { speed: 1, ids: [30,1,20,35,36,10,3,17,18] }
];
const onStage = trio(current);
for (const lane of lanes) {
  const strip = document.createElement('div');
  strip.className = 'lane';
  wall.append(strip);
  lane.buttons = lane.ids.filter(id => !onStage.includes(id)).map(id => {
    const button = document.createElement('button');
    button.className = 'piece';
    button.tabIndex = -1; // 上下方向键可遍历全部作品，避免焦点移到屏幕外
    fill(button, id);
    button.onclick = () => choose(Number(button.dataset.work));
    strip.append(button);
    return button;
  });
}

// 先按固定顺序排好四列，再调入指定展品，保留原来中央的作品。
function present(no, moving = true) {
  const id = works.findIndex(work => work[2] === no);
  if (id !== current) choose(id, moving);
}
if (presenting) {
  document.title = '再造作品展 · 废墟里的婆婆纳';
  present(works.some(w=>w[2]===entry)?entry:'G2', false);
  if (new URLSearchParams(location.search).has('make')) openSources();
}

let distance = 0, target = 0, pitch, middle;
let drag;
function paint() {
  for (const {buttons, speed} of lanes) {
    const cycle = buttons.length * pitch;
    buttons.forEach((button, i) => {
      const offset = (i - 3.5) * pitch + speed * distance;
      const y = middle + mod(offset + cycle / 2, cycle) - cycle / 2;
      button.style.transform = 'translate3d(0,' + y + 'px,0) translateY(-50%)';
    });
  }
}
function layout() {
  middle = wall.clientHeight / 2;
  pitch = wall.clientHeight / 6.86;
  paint();
}
new ResizeObserver(layout).observe(wall);
layout();

// 外列约 4.8 秒走过一件。手动滚动和自动巡游共用同一个位置。
let last = performance.now();
function tick(now) {
  const dt = Math.min(50, Math.max(0, now - last));
  last = now;
  if (reduced.matches) {
    target = distance;
    return;
  }
  requestAnimationFrame(tick);
  if (drag?.axis === 'y' && !drag.center) return;
  if (distance !== target) {
    distance += (target - distance) * (1 - Math.exp(-dt / 92));
    if (Math.abs(target - distance) < .15) distance = target;
  } else {
    distance += pitch * dt / 4800;
    target = distance;
  }
  paint();
}
requestAnimationFrame(tick);
reduced.addEventListener('change', () => {
  if (!reduced.matches) requestAnimationFrame(tick);
});

function scrollByPixels(delta) {
  target += delta;
  if (reduced.matches) {
    distance = target;
    paint();
  }
}
// 中央上下翻作品，左右两侧仍可独立拨动滚动墙。
let wheelDistance = 0, wheelTime = -Infinity, lastDelta = 0, switched = false, slowing = false;
window.addEventListener('wheel', e => {
  if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  // 矮窗口需要先能滚到下方的作品操作区。
  if (main.clientHeight > window.innerHeight) return;
  e.preventDefault();
  if (drag) return;
  const delta = e.deltaY * [1, 16, wall.clientHeight][e.deltaMode];
  if (e.target.closest('.lane')) {
    wheelTime = -Infinity;
    scrollByPixels(delta);
    return;
  }
  const gap = e.timeStamp - wheelTime;
  const strength = Math.abs(delta);
  const previousStrength = Math.abs(lastDelta);
  // 等幅滚轮刻度逐格翻。触控板在减速后再次发力时可以立即翻下一件。
  const notch = e.deltaMode !== 0 || (delta === lastDelta && strength >= 8 && (strength >= 32 || gap >= 35));
  const restart = slowing && strength >= 8 && strength > previousStrength * 1.5;
  if (gap > 120 || delta * lastDelta < 0 || notch || restart) {
    wheelDistance = 0;
    switched = false;
    slowing = false;
  } else if (strength < previousStrength) {
    slowing = true;
  }
  wheelTime = e.timeStamp;
  lastDelta = delta;
  if (switched) return;
  wheelDistance += delta;
  if (Math.abs(wheelDistance) >= 8) {
    step(Math.sign(wheelDistance));
    switched = true;
  }
}, { passive: false });

window.addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey || drag) return;
  if (e.key === 'ArrowUp') step(-1);
  else if (e.key === 'ArrowDown') step(1);
  else if (presenting && e.key === 'Home') present(opening);
  else if (presenting && e.key === 'End') present(closing);
  else return;
  e.preventDefault();
});

// 轻点交给原来的作品按钮。移动超过阈值再捕获指针，锁定本次手势方向。
const main = document.querySelector('main');
main.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0 || e.target.closest('a:not(#unfold),.actions')) return;
  const lane = e.target.closest('.lane');
  // 把点击交给按下时的小件，即使它在松手前已滚出光标范围。
  e.target.closest('.piece')?.setPointerCapture(e.pointerId);
  const speed = lane && lanes[Array.from(wall.children).indexOf(lane)].speed;
  drag = { center: !lane, id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, speed, velocity: 0 };
});
window.addEventListener('pointermove', e => {
  if (e.pointerId !== drag?.id) return;
  const dx = e.clientX - drag.x;
  const dy = e.clientY - drag.y;
  if (!drag.axis) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < (e.pointerType === 'mouse' ? 4 : 6)) return;
    drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    main.setPointerCapture(e.pointerId);
    main.classList.add('dragging');
  }
  if (drag.axis !== 'y') {
    if (Math.abs(dy) <= Math.abs(dx)) return;
    drag.axis = 'y';
  }
  if (drag.center) {
    if (!reduced.matches) {
      const limit = stage.clientHeight * .16;
      const offset = limit * Math.tanh(dy / limit);
      stage.style.translate = '0 ' + offset + 'px';
      stage.parentElement.dataset.toward = dy < 0 ? 'next' : 'previous';
    }
    return;
  }
  const delta = dy / drag.speed;
  const dt = Math.max(e.timeStamp - drag.time, 8);
  drag.velocity = .45 * drag.velocity + .55 * delta / dt;
  drag.time = e.timeStamp;
  drag.y = e.clientY;
  distance += delta;
  target = distance;
  paint();
});
function finishDrag(e) {
  if (e.pointerId !== drag?.id) return;
  const { axis, center, y, velocity, time } = drag;
  drag = null;
  main.classList.remove('dragging');
  if (axis !== 'y') return;
  if (center) {
    const dy = e.clientY - y;
    const start = stage.style.translate;
    if (e.type === 'pointerup' && Math.abs(dy) >= (e.pointerType === 'mouse' ? 10 : 16)) {
      step(dy < 0 ? 1 : -1);
    } else if (start) {
      stage.style.translate = '';
      stage.parentElement.removeAttribute('data-toward');
      stage.animate([{translate: start}, {translate:'0px 0px'}], {duration: 180, easing: 'ease-out'});
    }
  } else if (e.type === 'pointerup' && !reduced.matches && e.timeStamp - time < 85) {
    scrollByPixels(Math.max(-4, Math.min(4, velocity)) * 105);
  }
}
window.addEventListener('pointerup', finishDrag);
window.addEventListener('pointercancel', finishDrag);
// 触屏会先由按下的子元素隐式捕获，转给 main 时手势仍在继续。
main.addEventListener('lostpointercapture', e => {
  if (e.target === main) finishDrag(e);
});

document.body.dataset.sheet = 'paper';
