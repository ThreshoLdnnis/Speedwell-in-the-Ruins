import {galleryItems,galleryLink} from './shared/journey.js';
// 每件旧物的横向中心、埋入底边的深度、宽度和倾角。以整堆宽度的 1% 为单位。
const objects = [
  ['cap', 4, 4, 18, 22], ['flask', 23, 3, 22, 22],
  ['tape', 35, 2, 12, -24], ['mug', 57, 4, 15, 23],
  ['disk', 69, 1, 12, -18], ['racket', 90, -1, 17, 22],
  ['clock', 18, 3, 17, -21], ['bear', 77, 1, 18, 30],
  ['phone', 28, 3, 8, 32], ['toy', 98, 0, 13, -17],
  ['cassette', 45, 1, 16, -13], ['cube', 7, 1, 13, -21],
  ['scissors', 30, 4, 19, -8], ['calculator', 90, 5, 10, 40],
  ['ball', 63, 1, 10, 12], ['glasses', 75, 4, 19, -12],
  ['pliers', 51, 4, 17, -14]
];
const pile = document.querySelector('.pile');
for (const [name,x,depth,width,tilt] of objects) {
  const img = new Image();
  img.src = 'objects/' + name + '.webp';
  img.alt = '';
  img.draggable = false;
  img.className = name;
  img.style.setProperty('--x', x+'%');
  img.style.setProperty('--base', -depth+'cqw');
  Object.assign(img.style, {width:width+'%', rotate:tilt+'deg'});
  pile.append(img);
}

// 开场按旧物轮播。同一件旧物的第二种设计留在画廊里。
export const subjects = galleryItems.map(row=>[
  row.kind==='toy'?'旧玩具':row.kind==='denim'?'牛仔裤':row.material,
  row.kind==='denim'?'jeans':row.item,new URL(galleryLink(row),location.origin).href
]);
const hero = document.querySelector('.hero');
const welcome = hero.querySelector('.welcome');
const noun = hero.querySelector('.noun');
const photo = hero.querySelector('.photo');
const turn = hero.querySelector('.turn');
const question = hero.querySelector('.question');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pictures = subjects.map(([,id], i) => {
  if (!i) return photo.firstElementChild;
  const img = new Image();
  img.hidden = true;
  img.alt = '';
  img.draggable = false;
  img.src = '/box/objects/' + (id==='jeans'?'denim':id) + '.webp';
  photo.append(img);
  return img;
});
let index = 0;
let timer;
let hovering = false;

// 字母逐个让位，随后在同一行展开旧物名、小图和问句。
function enter() {
  clearTimeout(timer);
  hovering = false;
  hero.getAnimations({subtree:true}).forEach(animation => animation.cancel());
  display(0);
  welcome.hidden = document.body.dataset.layout !== '3' || reduced.matches;
  if (welcome.hidden) return schedule();
  for (const [i, letter] of [...welcome.querySelector('svg').children].entries()) {
    letter.animate([
      {opacity:0, translate:'0 7px', scale:.86},
      {opacity:1, translate:'0 0', scale:1}
    ], {duration:320, delay:i*36, fill:'backwards', easing:'ease-out'});
  }
  timer = setTimeout(() => {
    for (const [i, letter] of [...welcome.querySelector('svg').children].entries()) {
      letter.animate([{opacity:1}, {opacity:0, translate:'0 -12px', scale:.72}],
        {duration:250, delay:i*24, fill:'forwards', easing:'ease-in'});
    }
    timer = setTimeout(reveal, 380);
  }, 1750);
}
function reveal() {
  const focused = document.activeElement === welcome;
  welcome.hidden = true;
  if (focused) turn.focus({preventScroll:true});
  if (!reduced.matches) {
    [...noun.children, photo, ...question.querySelectorAll('.phrase span, svg')].forEach((el,i) => {
      el.animate([{opacity:0, transform:'translateY(24%) scale(.85)'}, {opacity:1, transform:'none'}],
        {duration:360, delay:34*i, fill:'backwards', easing:'cubic-bezier(.2,.7,.2,1)'});
    });
    noun.animate([{scale:'0 1'}, {scale:'1 1'}],
      {pseudoElement:'::after', duration:420, delay:110, fill:'backwards', easing:'ease-out'});
  }
  schedule();
}

function display(next) {
  pictures[index].hidden = true;
  index = next;
  const [name,id,url] = subjects[index];
  hero.dataset.item = id;
  pictures[index].hidden = false;
  noun.replaceChildren(...Array.from(name, char => {
    const glyph = document.createElement('span');
    glyph.textContent = char;
    return glyph;
  }));
  question.href = url;
  hero.setAttribute('aria-label', name + '能做什么？');
  question.setAttribute('aria-label', name + '能做什么？');
  turn.setAttribute('aria-label', name + '，换一件旧物');
}
function cycle() {
  display((index + 1) % subjects.length);
  if (!reduced.matches) {
    for (const target of [noun, pictures[index]]) {
      target.getAnimations().forEach(a => a.cancel());
      target.animate([{opacity:0,translate:'0 .07em'}, {opacity:1,translate:'0 0'}],
        {duration:320,easing:'ease-out'});
    }
  }
  schedule();
}
function schedule() {
  if (!welcome.hidden) return;
  clearTimeout(timer);
  if (!document.hidden && !mainLeaving() && !hovering && !reduced.matches && !question.matches(':focus-visible')) {
    timer = setTimeout(cycle, 3000);
  }
}
function mainLeaving() {
  return document.body.classList.contains('leaving');
}
window.addEventListener('boarding-transition', schedule);
welcome.addEventListener('click', reveal);
turn.addEventListener('click', cycle);
question.addEventListener('pointerenter', e => { hovering = e.pointerType === 'mouse'; schedule() });
question.addEventListener('pointerleave', () => { hovering = false; schedule() });
hero.addEventListener('focusin', schedule);
hero.addEventListener('focusout', () => queueMicrotask(schedule));
document.addEventListener('visibilitychange', schedule);
reduced.addEventListener('change', () => {
  if (reduced.matches && !welcome.hidden) reveal();
  else schedule();
});
enter();

// 纸标签共用已有便签，鼠标或键盘移到栏目时说明去处。
const purpose=document.querySelector('.purpose');
const welcomeNote=[...purpose.childNodes];
const destinations={
  gallery:['逛逛画廊和社区','看旧物能变成什么'],
  box:['收好手边的旧物','挑几件一起改造'],
  make:['和设计师聊想法','一起画草图、改设计'],
  mine:['接着改上次的画稿','找收藏和制作秘方']
};
for(const link of document.querySelectorAll('nav [data-page]')){
  const [first,second]=destinations[link.dataset.page];
  const explain=()=>purpose.replaceChildren(first,document.createElement('br'),second);
  const reset=()=>purpose.replaceChildren(...welcomeNote);
  link.addEventListener('pointerenter',explain);
  link.addEventListener('focus',explain);
  link.addEventListener('pointerleave',reset);
  link.addEventListener('blur',reset);
}
