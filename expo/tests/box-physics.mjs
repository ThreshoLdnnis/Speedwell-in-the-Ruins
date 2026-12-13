// Node 25 + jsdom (repo devDependency) + dwebp. 模拟 DOM，只对真实 Matter 碰撞和页面状态断言。
// 不连接浏览器、网络、账号或外部服务。
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const {JSDOM} = require('jsdom');
const path = name => new URL('../public/box/'+name,import.meta.url);
const read = name => readFileSync(path(name),'utf8');
const inventory = JSON.parse(read('items.json'));
const images = new Map();
function decode(src){
  if(images.has(src)) return images.get(src);
  const input = fileURLToPath(path(new URL(src).pathname.slice(5)));
  const data = execFileSync('dwebp',['-quiet',input,'-pam','-o','-'],{maxBuffer:2e6});
  const start = data.indexOf('ENDHDR\n')+7;
  const [,w,h] = data.toString('utf8',0,start).match(/WIDTH (\d+)\nHEIGHT (\d+)\nDEPTH 4/);
  const image={data:data.subarray(start),width:Number(w),height:Number(h)};
  images.set(src,image);
  return image;
}
const {window} = new JSDOM(read('index.html'), {url:'https://speedwell.test/box/'});
const {document} = window;
const $=s=>document.querySelector(s);
let boxSize=[850,490], onResize, frameId=0, time=performance.now();
const frames=new Map();
const frame=()=>{
  time=Math.max(time,performance.now())+100;
  const list=[...frames.values()]; frames.clear();
  for(const fn of list)fn(time);
};
const settle=n=>{for(let i=0;i<n && frames.size;i++)frame()};
const media={matches:false};
Object.assign(globalThis,{
  window,document,location:window.location,Image:window.Image,sessionStorage:window.sessionStorage,
  getComputedStyle:el=>({transform:coords.get(el)||el.style.transform}),
  DOMMatrixReadOnly:class{
    constructor(transform){
      const [,tx,ty]=transform.match(/translate\((.*?)px,(.*?)px\)/);
      const [,scale]=transform.match(/scale\(([.\d]+)\)/)||[0,1];
      this.a=+scale;this.b=0;this.e=+tx;this.f=+ty;
    }
  }, MutationObserver:window.MutationObserver,
  ResizeObserver:class{constructor(fn){onResize=fn}observe(){} disconnect(){}},
  requestAnimationFrame(fn){frames.set(++frameId,fn);return frameId},
  cancelAnimationFrame(id){frames.delete(id)},
  matchMedia:()=>media, fetch:async src=>{assert.equal(src,'items.json');return {json:async()=>inventory}}
});
new Function(read('vendor/matter.min.js')).call(window);
window.HTMLImageElement.prototype.decode=async function(){
  const img=decode(this.src);
  Object.defineProperties(this,{naturalWidth:{value:img.width},naturalHeight:{value:img.height}});
};
window.HTMLCanvasElement.prototype.getContext=function(){
  let image;
  return {drawImage(img){image=decode(img.src)},getImageData(){return image}};
};
const coords=new WeakMap();
window.HTMLElement.prototype.animate=function(frames){
  coords.set(this,frames.at(-1)?.transform);
  return {finished:Promise.resolve(),cancel:()=>coords.delete(this)};
};
window.Element.prototype.getAnimations=()=>[];
window.HTMLDialogElement.prototype.showModal=function(){this.open=true};
window.HTMLDialogElement.prototype.close=function(){this.open=false;this.onclose?.()};
Object.defineProperties($('#shelf'),{clientWidth:{get:()=>boxSize[0]},clientHeight:{get:()=>boxSize[1]}});
window.HTMLElement.prototype.getBoundingClientRect=function(){
  const transform=coords.get(this) || this.style.transform;
  const [,tx,ty]=transform.match(/translate\((.*)px,(.*)px\)/)||[0,0,0];
  const [,scale]=transform.match(/scale\(([.\d]+)\)/)||[0,1];
  const width=parseFloat(this.style.width)||40,height=parseFloat(this.style.height)||40;
  const [cx,cy]=this.style.transformOrigin.split(' ').map(parseFloat);
  return {width:width*scale,height:height*scale,left:+tx+(cx||0)*(1-scale),top:+ty+(cy||0)*(1-scale)};
};
function checkPile(){
  const btns=[...document.querySelectorAll('[data-shelf]')];
  assert.equal(new Set(btns.map(b=>b.dataset.shelf)).size,btns.length);
  for (const b of btns){
    const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    assert(x >= -10 && x <= boxSize[0]+10 && y >= -10 && y <= boxSize[1]+10,
      b.dataset.shelf+' is outside the frame: '+[x,y]+' of '+boxSize);
  }
  return btns.length;
}
const bag=()=>JSON.parse(sessionStorage.getItem('speedwell.bag.v1')||'[]').map(x=>x.id);
const next=()=>new Promise(resolve=>setImmediate(resolve));

test('使用图片透明通道生成碰撞轮廓，选取主物件与辅材、撤销、切换货架、从相册添加物件',async()=>{
  let seed = 136901;
  Math.random=()=>((seed=(seed*16807)%2147483647)/2147483647);
  await import('../public/box/box.js');
  await next();
  assert.equal($('#shelf').getAttribute('aria-busy'),'false');
  assert(!$('#order').disabled);
  assert.equal(images.size,38);
  settle(66);
  assert.equal(checkPile(),32);
  // 模拟拖动箱框。箱框会偏离原位，松手后回正；箱内物件数量不变。
  const grips=$('.grips');
  const frameBox=$('.box-frame');
  grips.setPointerCapture=()=>{};
  grips.onpointerdown({isPrimary:true,button:0,pointerId:1,clientX:0,clientY:12,preventDefault(){}});
  grips.onpointermove({isPrimary:true,clientX:74,clientY:5});
  frame();
  assert.ok(frameBox.classList.contains('shaking'));
  assert.ok(frameBox.style.transform.includes('rotate'));
  grips.onpointerup();settle(55);
  assert(!frameBox.classList.contains('shaking'));
  assert.equal(frameBox.style.transform,'');
  assert.equal(checkPile(),32);
  // 通过碰撞框实际点选；松手紧接的 click 不能二次触发。
  const root=$('#shelf');
  root.setPointerCapture=()=>{};
  const ear=$('[data-shelf=headphone]');
  const item=ear.getBoundingClientRect(),[cx,cy]=ear.style.transformOrigin.split(' ').map(parseFloat);
  for(const type of ['pointerdown','pointerup','click']) {
    root.dispatchEvent(new window.MouseEvent(type,{bubbles:true,button:0,detail:1,clientX:item.left+cx,clientY:item.top+cy}));
  }
  assert.deepEqual(bag(),[]);
  assert.equal($('#passport').open,true);
  assert.equal($('#passName').textContent,'旧耳机');
  $('#passSelect').click();
  assert.deepEqual(bag(),['headphone']);
  assert.equal($('#shelf .thing-on[aria-pressed=true]').dataset.shelf,'headphone');
  $('#basket [data-item=headphone]').click();
  assert.equal($('#materials').hidden,true);
  ear.click(); $('#passSelect').click();
  assert.equal($('#materials').hidden,false);
  $('#materials [data-item=base]').click();
  $('#order').click();
  $('[data-shelf=phone]').click(); $('#passSelect').click();
  assert.deepEqual(bag(),['headphone','base','phone']);
  $('#basket [data-item=base]').click();
  assert.deepEqual(bag(),['headphone','phone']);
  assert.equal($('#materials [data-item=base]').getAttribute('aria-pressed'),'false');
  assert.equal($('#proceed').href,'https://speedwell.test/make/?from=box');
  assert.equal($('[data-shelf=headphone]').getAttribute('aria-pressed'),'true');
  assert.equal(checkPile(),32);
  const before=Array.from(document.querySelectorAll('[data-shelf]'),b=>[b,b.getBoundingClientRect()]);
  $('#order').click();
  for(const [b,old] of before) {
    const now=b.getBoundingClientRect();
    for (const k of ['left','top','width','height']) assert(Math.abs(now[k]-old[k])<.08, b.dataset.shelf+' 松手瞬间 '+k+' 偏移 '+(now[k]-old[k]));
  }
  settle(90);
  assert.equal(checkPile(),32);
  // 在窄屏点击相册，从相册中挑出一个原先未展示的网球。
  boxSize=[355,456]; onResize(); await next(); settle(75); assert.equal(checkPile(),32);
  $('#add').click(); assert.equal($('#sources').inert,false);
  $('#album-open').click(); assert.equal($('.album').open,true);
  media.matches=true;
  $('[data-photo=ball]').click(); await next();
  assert.equal(checkPile(),33);
  assert.equal($('.album').open,false);
  assert.equal($('#add').disabled,false);
  assert.deepEqual(bag(),['headphone','phone'],'记录新物件不会擅自选入设计');
  assert.equal($('#passport').open,true);
  assert.equal($('#passName').textContent,'网球');
  assert.equal($('#recordCount').textContent,'我添加的 1 件');
  $('#myNote').value='第一次比赛';$('#myNote').dispatchEvent(new window.Event('input'));
  $('#reused').click();
  assert.equal($('#reuseCount').textContent,'已重新用上 1 件');
  $('#closePass').click();
  $('[data-shelf=ball]').click();
  assert.equal($('#myNote').value,'第一次比赛');
  assert.ok($('#reused').checked);
  $('#passSelect').click();
  assert.deepEqual(bag(),['headphone','phone','ball']);
  assert.deepEqual(JSON.parse(sessionStorage.getItem('speedwell.album.v1')),['ball']);
  media.matches=false;
  $('#order').click(); assert.equal(checkPile(),33);
  boxSize=[710,335]; onResize(); await next(); settle(65);
  assert.equal(checkPile(),33);
  assert.equal($('[data-shelf=ball]').getAttribute('aria-pressed'),'true');
  $('#order').click(); settle(78);
  assert.equal(checkPile(),33);
  // 连点切换和重复入相册，都不应重复增加同一实物。
  for(let n=0;n<6;n++){
    $('#order').click();frame();
    $('#order').click();frame();
  }
  settle(80);
  assert.equal(checkPile(),33);
  media.matches=true;
  $('[data-photo=ball]').click(); await next();
  assert.equal(checkPile(),33);
  for (const id of ['headphone','bear','scissors','cap','racket']) {
    $('[data-photo='+id+']').click(); await next();$('#closePass').click();
  }
  assert.equal(checkPile(),38);
  assert($('[data-shelf=stereo]'));
  sessionStorage.setItem("speedwell.bag.v1",JSON.stringify([{id:"denim"}]));
  window.dispatchEvent(new window.PageTransitionEvent("pageshow",{persisted:true}));
  assert.equal($('[data-shelf=denim]').getAttribute('aria-pressed'),'true');
  assert.equal($('[data-shelf=headphone]').getAttribute('aria-pressed'),'false');
  window.close();
});
