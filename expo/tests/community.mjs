// 灵感页的旧物必须和百宝箱目录同名同图，否则「我也想做」会带错东西。
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync,readFileSync} from 'node:fs';
import {posts,objects,channels,people,handles} from '../public/community/ideas.js';
import {makers,talk} from '../public/community/talk.js';
const file=path=>new URL('../public'+path,import.meta.url);
const items=JSON.parse(readFileSync(file('/box/items.json'),'utf8'));

test('旧物名称和图片与百宝箱一致，每件至少有一条灵感',()=>{
  for(const [id,name] of Object.entries(objects)){
    const item=items.find(i=>i.id===id);
    assert.equal(item?.name,name,id);
    assert(existsSync(file('/box/objects/'+id+'.webp')),id);
    assert(posts.some(p=>p.uses.includes(id)),id);
  }
});

test('24 条灵感不重复，图片都在，用到的旧物都能筛选',()=>{
  assert.equal(posts.length,24);
  assert.equal(new Set(posts.map(p=>p.id)).size,24);
  for(const p of posts){
    assert(existsSync(file(p.src.startsWith('/')?p.src:'/community/'+p.src)),p.src);
    for(const id of p.uses)assert(Object.hasOwn(objects,id),p.id+' '+id);
  }
});

test('每个频道都有动态，封面出自本频道，每条动态都有归属频道',()=>{
  for(const c of channels){
    const inside=posts.filter(c.match);
    assert(inside.length>=2,c.id);
    assert(inside.some(p=>p.id===c.cover),c.id);
  }
  for(const p of posts){
    assert(channels.some(c=>c.id===p.type),p.id);
    assert.match(p.handle,/^@[\w.]+$/);
  }
});

test('每条作品都有设计师、收藏数和评论，评论作者是社区用户',()=>{
  assert.deepEqual(Object.keys(talk).sort(),posts.map(p=>p.id).sort());
  for(const p of posts){
    assert(makers[p.designer],p.id);
    assert(Number.isInteger(p.stars)&&p.stars>0&&p.stars<100,p.id);
    assert(p.comments.length,p.id);
    for(const [person,text] of p.comments){assert(people[person]&&handles[person],p.id);assert(text.length>1)}
  }
});
