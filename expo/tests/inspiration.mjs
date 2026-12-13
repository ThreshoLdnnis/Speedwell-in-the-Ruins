// Node + jsdom. 只加载本地文件，纸条不能更改选择篮或其它工作台。
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { inspirations, showInspiration } from '../public/make/inspiration.js';
const {JSDOM}=createRequire(import.meta.url)('jsdom');
const source = name=>new URL('../public'+name,import.meta.url);
const items = JSON.parse(readFileSync(source('/box/items.json'),'utf8'));
const other = items.filter(i=>!['headphone','phone','stereo','toy','denim'].includes(i.id));
const bag=(...ids)=>ids.map(id=>items.find(i=>i.id===id));
const covered = new Set();

test('不抢有画稿的物件，不信任外部输入路径',()=>{
  assert.deepEqual(inspirations([]),[]);
  assert.deepEqual(inspirations(bag('headphone','phone','stereo','toy','denim')),[]);
  for(const id of ['bad','__proto__','constructor','toString']) assert.deepEqual(inspirations([{id}]),[]);
});

test('所有旁支物件有不同建议，清单齐全，参考图实际存在',()=>{
  for(const item of other){
    const rows=inspirations([item]);
    assert(rows.length >= (item.material?1:2), item.id);
    assert.equal(rows.length,new Set(rows.map(i=>i.title)).size);
    for(const row of rows){
      assert.equal(row.piece,item.name);
      for(const field of ['title','text','first','check','needs']){
        assert.equal(typeof row[field],'string',field);
        assert.ok(row[field].length>1,item.id+' '+field);
      }
      if(row.src){
        assert.match(row.src,/^\/(gallery\/art|community\/ideas)\/[A-Za-z0-9-]+\.webp$/);
        assert(existsSync(source(row.src)),row.src);
        covered.add(row.src);
      }
    }
  }
  assert(covered.size>=12);
  for(const id of ['D2','I5','H6']) assert(covered.has('/gallery/art/'+id+'.webp'));
  assert(!inspirations(bag('racket')).some(i=>i.src||i.text.includes('拍线')));
});

test('多选时优先能合用的想法，不把没带来的配件说成已齐',()=>{
  for (const [ids, pattern] of [
    [['mug','moss'],/苔藓/],[['key','spoon'],/木勺/],[['sock','mug'],/袜/],
    [['key','ball'],/钥匙/],[['stone','moss'],/石/],[['cassette','box'],/木盒/]
  ]) {
    const input=bag(...ids),copy=structuredClone(input);
    const rows=inspirations(input);
    assert.match(rows[0].text,pattern);
    assert.deepEqual(input,copy);
    assert.equal(rows.length,new Set(rows.map(i=>i.title)).size);
    assert.deepEqual(rows,inspirations([...input,...input]));
  }
});

test('穷举双选物品，另备清单不重复，图源与题名不重复',()=>{
  const singles = new Set(other.flatMap(i=>inspirations([i])).map(i=>i.title));
  const combinations = new Set();
  for (const [j,item] of other.entries()) {
    for(const second of other.slice(j+1)){
      const rows=inspirations([item,second]);
      assert(rows.length>=2);
      assert.equal(rows.length,new Set(rows.map(r=>r.title)).size);
      const photos=rows.map(row=>row.src).filter(Boolean);
      assert.equal(photos.length,new Set(photos).size);
      for(const note of rows) {
        if(!singles.has(note.title))combinations.add(note.title);
        for(const present of [item.name,second.name]){
          assert(!note.needs.split('、').includes(present),note.title+' 已有 '+present);
        }
      }
    }
  }
  assert(combinations.size>=28);
});

test('在空画布内切换、下载、返回、无图时展示旧物，触屏不拖动画布',async()=>{
  const {window}=new JSDOM('<main id="field"><div id="empty" hidden></div></main>',{url:'https://example.test/make/'});
  const {document}=window;
  const container=document.querySelector('#empty');
  const state=[{id:'key',name:'<b>错误输入</b>',src:'https://example.test/evil.jpg'}];
  let downloaded,dragged=false;
  window.URL.createObjectURL=blob=>{downloaded=blob;return 'blob:test'};
  window.URL.revokeObjectURL=()=>{};
  window.HTMLAnchorElement.prototype.click=function(){assert.match(this.download,/\.txt$/)};
  document.querySelector('#field').onpointerdown=()=>{dragged=true};
  let current=0;
  const choose=i=>{current=i;showInspiration(container,state,current,choose)};
  choose(0);
  assert(!container.hidden);
  assert(!container.querySelector('b'));
  assert.match(container.textContent,/灵感 · /);
  assert.equal(container.querySelector('a').getAttribute('href'),'/box/');
  const button=name=>container.querySelector('[aria-label="'+name+'"]');
  button('下一个想法').dispatchEvent(new window.Event('pointerdown',{bubbles:true}));
  assert(!dragged);
  button('下一个想法').click();
  assert.equal(current,1);
  button('上一个想法').click();assert.equal(current,0);
  button('上一个想法').click();assert.equal(current,inspirations(state).length-1);
  button('下一个想法').click();assert.equal(current,0);
  button('下载灵感纸条').click();
  assert(downloaded);
  const reader=new window.FileReader();
  const content=await new Promise(resolve=>{reader.onload=()=>resolve(reader.result);reader.readAsText(downloaded)});
  for(const field of ['piece','title','first','check','needs','text'])assert(content.includes(inspirations(state)[0][field]));
  assert(!content.includes('错误输入'));
  showInspiration(container,bag('racket'),0,()=>{});
  assert.match(container.textContent,/旧物原貌/);
  assert.match(container.querySelector('img').src,/\/box\/objects\/racket\.webp$/);
  assert.equal(showInspiration(container,[],0,()=>{}),null);
  window.close();
});
