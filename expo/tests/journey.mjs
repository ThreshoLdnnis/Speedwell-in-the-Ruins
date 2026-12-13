import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {exhibits,exhibit,boxLink,galleryLink} from '../public/shared/journey.js';
import {recipes,storeRecipe} from '../public/shared/archive.js';
import {products} from '../public/make/kit.js';
import {defaults} from '../public/make/edits.js';
import {sketchURL} from '../public/make/art.js';
import {works} from '../public/gallery/works.js';
import {snapshot,unpack} from '../public/make/recipe-code.js';

test('四件开场旧物和画廊、模型、回放、相册共用同一件作品',()=>{
  const items=JSON.parse(readFileSync(new URL('../public/box/items.json',import.meta.url)));
  assert.equal(new Set(exhibits.map(row=>row.item)).size,4);
  assert.equal(exhibit('J1').kind,'accordion');
  for(const row of exhibits){
    const product=products[row.kind];
    assert.equal(product.photo,row.code);
    assert.equal(product.name,row.name);
    assert.equal(works.find(w=>w[2]===row.code)[0],row.name);
    assert.equal(product.src,row.item);
    assert(product.model && items.some(it=>it.id===row.item));
    assert.notEqual(sketchURL({kind:row.kind,options:defaults[row.kind]}),
      sketchURL({kind:row.kind,options:{...defaults[row.kind],...row.first}}));
    assert.equal(galleryLink(row),'/gallery/?show='+row.code);
    assert.equal(boxLink(row,'album'),'/box/?ref='+row.code+'&source=album');
  }
  assert.equal(exhibit('unknown'),undefined);
});
test('秘方保留两稿，重复查看不撤销分享，新标签页不显示上一位的秘方',()=>{
  const tab=()=>new JSDOM('',{url:'https://demo.test/'}).window.sessionStorage;
  Object.defineProperty(globalThis,'sessionStorage',{configurable:true,writable:true,value:tab()});
  const first=snapshot('lamp',{kind:'lamp',version:1});
  const next=snapshot('lamp',{kind:'lamp',version:2,options:{dial:1.2}});
  storeRecipe('lamp',first);
  storeRecipe('lamp',next,true);
  storeRecipe('lamp',next);
  assert.equal(recipes().length,2);
  const shared=recipes().find(r=>r.share);
  assert.equal(unpack(shared.kind,shared.code).version,2);
  assert.equal(unpack(shared.kind,shared.code).options.dial,1.2);
  globalThis.sessionStorage=tab();
  assert.deepEqual(recipes(),[]);
});

test('只逛百宝箱和灵感页时不创建制作进度',async()=>{
  const {navigation}=await import('../public/shared/places.js');
  const dom=new JSDOM('<body></body>',{url:'https://demo.test/box/'});
  const old=globalThis.document;
  globalThis.document=dom.window.document;
  try{
    for(const place of ['box','gallery','mine']){
      const nav=navigation(place);
      assert.equal(nav.querySelector('[aria-current]').dataset.place,place);
      assert.deepEqual([...nav.querySelectorAll('[data-place]')].map(a=>a.textContent),['找灵感','我的百宝箱','一起设计','我的作品']);
      assert.equal(nav.querySelector('sw-stem'),null);
    }
    for(const file of ['box/index.html','shared/visit.js','gallery/index.html','mine/index.html','community/sharing.html']){
      assert.doesNotMatch(readFileSync(new URL('../public/'+file,import.meta.url),'utf8'),/sw-stem/);
    }
  }finally{globalThis.document=old;dom.window.close()}
});

test('画廊仅在有对应模型时让主图直达这件作品的 3D 拆解',async()=>{
  const html=readFileSync(new URL('../public/gallery/index.html',import.meta.url),'utf8');
  const dom=new JSDOM(html,{url:'https://demo.test/gallery/'});
  const old=globalThis.document;
  const doc=globalThis.document=dom.window.document;
  try{
    const {showActions}=await import('../public/gallery/journey.js');
    const link=doc.querySelector('#unfold');
    for (const row of exhibits){
      showActions(row.code);
      assert.equal(link.hidden,false);
      const url=new URL(link.href);
      assert.equal(url.pathname,'/work/');
      assert.equal(url.searchParams.get('kind'),row.kind);
      assert.equal(url.searchParams.get('from'),'cabinet');
      assert.ok(link.getAttribute('aria-label').includes(row.name));
    }
    showActions('D1');
    assert.equal(link.hidden,true);
    assert.equal(doc.querySelector('#cabinetTab').pathname,'/work/models.html');
  }finally{globalThis.document=old;dom.window.close()}
});

test('开场按旧物去重，十个模型都能带着原物回到设计室',async()=>{
  const {galleryItems,designs,matches}=await import('../public/shared/journey.js');
  assert.deepEqual(galleryItems.map(row=>row.code),['G2','F4','J2','F6']);
  assert.equal(designs.length,10);
  assert.deepEqual(new Set(designs.map(row=>row.kind)),new Set(Object.keys(products)));
  for(const row of designs){
    assert.equal(products[row.kind].src,row.item);
    assert.equal(products[row.kind].name,row.name);
    assert(matches(row,[{id:row.item}]));
    assert.equal(matches(row,[{id:'stereo'}]),row.item==='headphone');
  }
});
