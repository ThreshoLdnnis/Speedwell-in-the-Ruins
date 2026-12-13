// 版式依据 duet/prototypes/Side.dc.html（G）：窄侧栏、频道圆圈、单列动态、右栏推荐。
// 当前频道和打开的动态都写进地址，返回或转发时还在原处。
import {posts, objects, channels, people, handles} from './ideas.js';
import {makers} from './talk.js';
import {renderRecipes} from '../shared/recipe-list.js';

const $ = (selector, root = document) => root.querySelector(selector);
const feed = $('#feed'), query = $('.find input'), circles = $('#circles');
const detail = $('dialog'), empty = $('#empty');
const keyFor = id => 'speedwell.collection.favorite.' + id;
const channel = id => channels.find(c => c.id === id);
const inChannel = c => posts.filter(c.match);
const saved = new Set();
const start = new URLSearchParams(location.search);
let filter = 'all', open = null;

// 本机记录。存储不可用时只在当前页面有效。

function read(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value.filter(channel) : fallback;
  } catch { return fallback; }
}
function write(key, set) {
  try { localStorage.setItem(key, JSON.stringify([...set])); } catch { /* 见上 */ }
}
const FOLLOW = 'speedwell.community.follow', SEEN = 'speedwell.community.seen';
let followed = new Set(read(FOLLOW, channels.filter(c => c.followed).map(c => c.id)));
let seen = new Set(read(SEEN, []));
const suggested = channels.filter(c => !followed.has(c.id));

function readSaved() {
  try {
    for (const post of posts) {
      if (localStorage.getItem(keyFor(post.id)) === '1') saved.add(post.id);
      else saved.delete(post.id);
    }
  } catch { /* 见上 */ }
}

function address() {
  const params = new URLSearchParams();
  if (filter !== 'all') params.set('channel', filter);
  if (open) params.set('post', open.id);
  const search = params.toString();
  history.replaceState(history.state, '', location.pathname + (search ? '?' + search : ''));
}

const picture = (src, size) => Object.assign(new Image(size, size), {src, alt:'', draggable:false});
const coverOf = c => posts.find(post => post.id === c.cover).src;
function make(tag, className, text = '') {
  const element = document.createElement(tag);
  if (tag === 'button') element.type = 'button';
  element.className = className;
  element.textContent = text;
  return element;
}

// 收藏

function mark(button, post) {
  const active = saved.has(post.id);
  button.setAttribute('aria-pressed', String(active));
  button.title = active ? '取消收藏' : '收藏';
  const stars = post.stars + active;
  $('span', button).textContent = stars;
  button.setAttribute('aria-label', button.title + '「' + post.title + '」，' + stars + ' 人收藏');
}
function markAll() {
  for (const {post, button} of cards) mark(button, post);
  if (open) mark($('.save', detail), open);
}
function toggle(post) {
  if (!saved.delete(post.id)) saved.add(post.id);
  let temporary = false;
  try {
    if (saved.has(post.id)) localStorage.setItem(keyFor(post.id), '1');
    else localStorage.removeItem(keyFor(post.id));
  } catch { temporary = true; }
  markAll();
  if (filter === 'saved') {
    update();
    if (!open) $('#saved').focus({preventScroll:true});
  }
  $('#result').textContent = post.title + (saved.has(post.id) ? '已收藏' : '已取消收藏')
    + (temporary ? '，仅在本页保留' : '');
}

// 评论。访客自己写的留在这台设备上。

const SAID = 'speedwell.community.comments';
const said = new Map();
try {
  for (const [id, list] of Object.entries(JSON.parse(localStorage.getItem(SAID)) ?? {})) {
    if (Array.isArray(list)) said.set(id, list.filter(text => typeof text === 'string').slice(0, 50));
  }
} catch { /* 见上 */ }
const mineOn = post => said.get(post.id) ?? [];
function keepSaid(post, list) {
  said.set(post.id, list);
  try { localStorage.setItem(SAID, JSON.stringify(Object.fromEntries(said))); } catch { /* 见上 */ }
  count(cards.find(c => c.post === post).element, post);
  count(detail, post);
  comments(post);
}
function count(root, post) {
  const total = post.comments.length + mineOn(post).length;
  const button = $('.talk', root), peek = $('.peek', root);
  $('span', button).textContent = total;
  button.setAttribute('aria-label', '评论，' + total + ' 条');
  if (!peek) return;
  const [person, text] = post.comments[0];
  peek.replaceChildren(make('b', '', people[person]), text);
  if (total > 1) peek.append(make('small', '', '查看全部 ' + total + ' 条评论'));
}
function comments(post) {
  const row = (face, name, handle, text) => {
    const item = make('div', 'comment'), body = make('p', '', text), who = make('span', 'who', name);
    if (handle) who.append(make('span', 'handle', '@' + handle));
    body.prepend(who);
    item.append(picture(face, 28), body);
    return item;
  };
  $('#comments').replaceChildren(
    ...post.comments.map(([person, text]) => row('/designers/icons/b' + person + '.svg', people[person], handles[person], text)),
    ...mineOn(post).map((text, index) => {
      const item = row('/objects/mark-29d.svg', '我', '', text), remove = make('button', 'remove', '删除');
      remove.setAttribute('aria-label', '删除评论：' + text);
      remove.addEventListener('click', () => {
        keepSaid(post, mineOn(post).filter((_, i) => i !== index));
        $('#say input').focus({preventScroll:true});
      });
      item.append(remove);
      return item;
    }));
}

// 一条动态

function fillBy(root, post) {
  $('.by img', root).src = post.face;
  $('.who', root).textContent = post.author;
  $('.handle', root).textContent = post.handle;
  const [role, name] = makers[post.designer], credit = $('.with', root);
  credit.textContent = 'with ' + role + ' ' + name;
  credit.href = '/make/?designer=' + post.designer;
  credit.title = '找' + name + '一起设计';
}
function fillMake(root, post) {
  const item = post.item ?? post.uses[0], link = $('.make', root);
  if(post.model){
    link.href='/gallery/?show='+post.id+'&make=1';
    link.title='我也想做，用自己的旧物试做「'+post.title+'」';
    return;
  }
  link.href = item ? '/make/?item=' + item : '/box/';
  link.title = item ? '我也想做，带上' + objects[item] + '一起设计' : '我也想做，去百宝箱挑一件旧物';
}
function card(post, index) {
  const element = $('#post').content.firstElementChild.cloneNode(true);
  fillBy(element, post);
  fillMake(element, post);
  const photo = $('.photo', element);
  photo.height = post.height;
  photo.alt = post.title;
  photo.loading = index < 2 ? 'eager' : 'lazy';
  photo.src = post.src;
  element.classList.toggle('render', !!post.model);
  $('strong', element).textContent = post.title;
  $('.text span', element).textContent = post.quote;
  $('.open', element).addEventListener('click', () => show(post));
  count(element, post);
  $('.talk', element).addEventListener('click', () => { show(post); $('#say input').focus(); });
  $('.peek', element).addEventListener('click', () => show(post));
  const button = $('.save', element);
  button.addEventListener('click', () => toggle(post));
  feed.append(element);
  return {element, button, post, keywords:
    [post.title, post.material, post.description, post.quote, post.story, post.author, post.handle, ...makers[post.designer],
      ...post.uses.map(id => objects[id]), ...channels.filter(c => c.match(post)).map(c => c.name)].join(' ').toLowerCase()};
}

// 详情

function show(post) {
  open = post;
  const photo = $('#photo');
  photo.src = post.src;
  photo.height = post.height;
  photo.alt = post.title;
  detail.classList.toggle('render', !!post.model);
  fillBy(detail, post);
  fillMake(detail, post);
  $('#title').textContent = post.title;
  $('#quote').textContent = post.quote;
  $('#story').textContent = post.story;
  $('#uses').replaceChildren(...(post.uses.length ? post.uses.map(id => {
    const item = make('span', '', objects[id]);
    item.prepend(picture('/box/objects/' + id + '.webp', 40));
    return item;
  }) : [make('span', '', post.material)]));
  const model = $('.model', detail);
  model.hidden = !post.model;
  if (post.model) model.href = '/work/?kind=' + post.model + '&from=gallery';
  mark($('.save', detail), post);
  count(detail, post);
  comments(post);
  $('#say').reset();
  const list = shown(), at = list.indexOf(post);
  $('#previous').disabled = at <= 0;
  $('#next').disabled = at < 0 || at === list.length - 1;
  address();
  if (!detail.open) detail.showModal();
  $('.sheet').scrollTop = 0;
  $('.body', detail).scrollTop = 0;
}
function turn(step) {
  const list = shown(), at = list.indexOf(open);
  const post = at < 0 ? null : list[at + step];
  if (post) show(post);
}

// 频道

const shown = () => cards.filter(({element}) => !element.hidden).map(({post}) => post);

function update() {
  const words = query.value.toLowerCase().trim().split(/\s+/);
  const current = channel(filter);
  let count = 0;
  for (const {element, post, keywords} of cards) {
    const match = current ? current.match(post) : filter === 'all' || saved.has(post.id);
    element.hidden = !(match && words.every(word => keywords.includes(word)));
    if (!element.hidden) count++;
  }
  empty.hidden = count !== 0;
  $('p', empty).textContent = filter === 'saved' && !saved.size ? '还没有收藏的作品' : '没有找到相关作品';
  $('#result').textContent = '显示 ' + count + ' 件作品';
}

function circle(c) {
  const button = make('button', 'circle');
  button.dataset.channel = c.id;
  const ring = make('span', 'ring');
  ring.append(picture(coverOf(c), 78));
  button.append(ring, make('span', 'name', c.name));
  const on = followed.has(c.id), fresh = on && !seen.has(c.id);
  button.classList.toggle('fresh', fresh);
  button.classList.toggle('more', !on);
  button.setAttribute('aria-pressed', String(filter === c.id));
  button.setAttribute('aria-label', c.name + (fresh ? '，有新动态' : on ? '' : '，未关注'));
  return button;
}

function draw() {
  const left = circles.scrollLeft;
  const inside = circles.contains(document.activeElement) && document.activeElement.dataset.channel;
  // 关注的在前；窄屏没有右栏，未关注的接在后面。
  circles.replaceChildren(...[...channels].sort((a, b) => followed.has(b.id) - followed.has(a.id)).map(circle));
  circles.scrollLeft = left;
  if (inside) $('[data-channel="' + inside + '"]', circles)?.focus({preventScroll:true});

  // 刚关注的留在原位显示「已关注」，点错了可以马上取消。
  $('#rows').replaceChildren(...suggested.map(c => {
    const row = make('div', 'row'), name = make('button', 'go'), label = make('span', '', c.name);
    label.append(make('small', '', inChannel(c).length + ' 件作品'));
    name.append(picture(coverOf(c), 60), label);
    name.addEventListener('click', () => choose(c.id));
    const on = followed.has(c.id), button = make('button', 'blue', on ? '已关注' : '关注');
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', (on ? '取消关注' : '关注') + c.name);
    button.addEventListener('click', () => {
      follow(c);
      $('#rows').children[suggested.indexOf(c)].lastChild.focus({preventScroll:true});
    });
    row.append(name, button);
    return row;
  }));
  circles.classList.toggle('picked', !!channel(filter));
  $('#saved').setAttribute('aria-pressed', String(filter === 'saved'));
  arrows();
}

function follow(c) {
  if (!followed.delete(c.id)) followed.add(c.id);
  write(FOLLOW, followed);
  draw();
  $('#result').textContent = (followed.has(c.id) ? '已关注' : '已取消关注') + c.name;
}

function choose(id) {
  filter = id;
  if (channel(id) && followed.has(id)) { seen.add(id); write(SEEN, seen); }
  draw();
  update();
  address();
  scrollTo({top:0});
}

function arrows() {
  $('#before').hidden = circles.scrollLeft < 8;
  $('#after').hidden = circles.scrollLeft > circles.scrollWidth - circles.clientWidth - 8;
}

// 开始

readSaved();
const cards = posts.map(card);

circles.addEventListener('click', event => {
  const id = event.target.closest('button')?.dataset.channel;
  if (id) choose(id === filter ? 'all' : id);
});
circles.addEventListener('scroll', arrows, {passive:true});
window.addEventListener('resize', arrows);
for (const [id, way] of [['#before', -1], ['#after', 1]]) {
  $(id).addEventListener('click', () => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    circles.scrollBy({left:way * circles.clientWidth * .8, behavior:calm ? 'auto' : 'smooth'});
  });
}
$('#saved').addEventListener('click', () => choose(filter === 'saved' ? 'all' : 'saved'));
query.addEventListener('input', update);
$('button', empty).addEventListener('click', () => {
  query.value = '';
  choose('all');
  $('button', circles).focus({preventScroll:true});
});

$('.talk', detail).addEventListener('click', () => $('#say input').focus());
$('#say').addEventListener('submit', event => {
  event.preventDefault();
  const input = $('#say input'), text = input.value.trim();
  if (!text) { input.focus(); return; }
  keepSaid(open, [...mineOn(open), text]);
  input.value = '';
  $('#comments').lastElementChild.scrollIntoView({block:'nearest'});
});
$('.close').addEventListener('click', () => detail.close());
$('#previous').addEventListener('click', () => turn(-1));
$('#next').addEventListener('click', () => turn(1));
$('.save', detail).addEventListener('click', () => toggle(open));
detail.addEventListener('click', event => { if (event.target === detail) detail.close(); });
detail.addEventListener('close', () => { open = null; address(); });
detail.addEventListener('keydown', event => {
  if (event.target.matches('input')) return;
  if (event.key === 'ArrowLeft') turn(-1);
  if (event.key === 'ArrowRight') turn(1);
});

function refresh() {
  readSaved();
  followed = new Set(read(FOLLOW, [...followed]));
  seen = new Set(read(SEEN, [...seen]));
  markAll();
  draw();
  update();
}
window.addEventListener('storage', refresh);
window.addEventListener('pageshow', refresh);

$('#suggest').hidden = !suggested.length;
const wanted = start.get('channel');
const first = posts.find(post => post.id === start.get('post'));
markAll();
choose(wanted === 'saved' || channel(wanted) ? wanted : 'all');
if (first) show(first);

function published(){
  const grid=$('#published');
  grid.replaceChildren();
  $('#shared').hidden=!renderRecipes(grid,true);
}
published();
window.addEventListener('pageshow',e=>{if(e.persisted)published()});
