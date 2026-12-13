// 执行 node --test expo/tests/box.mjs，检查跨页数据、小屏货架和可公开资源。
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {makeBag, shelfLayout, bagKey} from '../public/box/selection.js';
const path = name => new URL('../public/box/'+name,import.meta.url);
const read = name => readFileSync(path(name),'utf8');
const items = JSON.parse(read('items.json'));
const ids = new Set(items.map(i => i.id));
test('旧物、可补材料和相册资源完整，保留来源', () => {
  assert.equal(ids.size,items.length);
  const credits=read('credits.html');
  for (const {src,name,id,cm} of items) {
    assert.equal(src,'/box/objects/'+id+'.webp');
    assert.ok(existsSync(path('objects/'+id+'.webp')));
    assert.ok(cm>0);
    assert.ok(credits.includes(name));
  }
  for (const id of ['headphone','phone','denim','toy','stereo','box','bluetooth','clip','base','moss','stone','panel']) assert(ids.has(id));
  for (const id of ['headphone','bear','ball','cap','racket','scissors']) assert(existsSync(path('album/'+id+'.webp')));
  for (const file of ['index.html','box.js','box.css','box-album.js','selection.js']) assert.doesNotMatch(read(file),/localhost|127\.0\.0\.1|\/Users\/|app\.js/);
  assert.ok(read('index.html').includes('../make/?from=box'));
});
test('多选、取消、从 Make 返回和删除都同步，保持所选次序', () => {
  let storage = null;
  const session = {getItem(k){assert.equal(k,'speedwell.bag.v1');return storage}, setItem(k,value){assert.equal(k,bagKey);storage=value}};
  const bag = makeBag(items,session);
  assert.deepEqual(bag.list(),[]);
  for(const id of ['headphone','moss','phone','denim','toy','stereo']) bag.toggle(id);
  assert.deepEqual(bag.list().map(i=>i.id),['headphone','moss','phone','denim','toy','stereo']);
  bag.toggle('moss');
  const restored = makeBag(items,session);
  assert.deepEqual(restored.list().map(i=>i.id),['headphone','phone','denim','toy','stereo']);
  assert.deepEqual(JSON.parse(storage)[0],{id:'headphone',name:'旧耳机',src:'/box/objects/headphone.webp'});
  storage = JSON.stringify([{id:'phone',name:'旧手机',src:'wrong'}, {id:'phone'}, {id:'other'}]);
  bag.restore();
  assert.deepEqual(bag.list(),[{id:'phone',name:'旧手机',src:'/box/objects/phone.webp'}]);
  bag.toggle('phone');
  assert.deepEqual(JSON.parse(storage),[]);
});
test('无法使用会话存储时多选仍能继续', () => {
  const bag=makeBag(items,{getItem(){return 'broken'},setItem(){throw Error('denied')}});
  bag.toggle('headphone'); bag.toggle('stone');
  assert.deepEqual(bag.list().map(i=>i.id),['headphone','stone']);
  assert.equal(bag.saved,false);
});
test('整理后物件在框内互不遮挡，耳机在第一排', () => {
  for(const [w,h] of [[285,315],[360,490],[550,450],[600,340],[830,456],[850,510]]) {
    const sizes=items.filter(i=>!i.material).map((item,i)=>({id:item.id,w:40+(i*29)%115,h:40+(i*11)%95}));
    const {rows,placed}=shelfLayout(sizes,w,h);
    assert.equal(placed.length,sizes.length);
    assert.equal(placed.find(p=>p.id==='headphone').row,0);
    for(let row=0;row<rows;row++){
      const pieces=placed.filter(p=>p.row===row);
      assert(pieces.length);
      for(const [i,p] of pieces.entries()){
        assert(p.x>=10 && p.x+p.w*p.scale<=w-9);
        assert(p.y>=5 && p.y+p.h*p.scale<=h-5);
        if(i){const other=pieces[i-1];assert(p.x>other.x+other.w*other.scale);}
      }
    }
  }
});
