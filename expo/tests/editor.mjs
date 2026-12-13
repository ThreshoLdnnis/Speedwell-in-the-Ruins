import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,revise} from '../public/make/edits.js';
import {products,proposals,constraint} from '../public/make/kit.js';
import {sketchURL} from '../public/make/art.js';
import {describe} from '../public/work/catalog.js';
const lamp={kind:'lamp',options:defaults.lamp};
const basket=[{id:'headphone'},{id:'moss'},{id:'base'}];
test('普通句、复合句与疑问式请求分别影响正确的零件',()=>{
 for(const text of ['把灯头压低，光别那么白，旋钮也要大一点。','我睡前会看几页书。光别那么白，灯头低一点。原来的旋钮能不能大一点？','暖一点灯头再低点旋钮大一些']){
   const e=revise(lamp,text);
   assert.deepEqual(Object.keys(e.changes).sort(),['dial','drop','light'],text);
   assert.equal(e.options.drop,32);assert.equal(e.options.dial,1.4);assert.equal(e.options.light,'#ffad52');
 }
 for(const text of ['灯光调低一点','能不能调低一点亮度','这灯有点晃眼','光太刺眼了','亮度调低一点']){
   const e=revise(lamp,text);
   assert.deepEqual(Object.keys(e.changes),['brightness'],text);assert.ok(e.options.brightness<.9);
 }
});
test('在下一分句用代词指旋钮，摸黑不是灯罩配色',()=>{
 const text='我在床上看书，灯有点晃眼，想让灯头低一些，光暖一点。夜里摸黑也能找到旋钮，能不能把它做大些？';
 const e=revise(lamp,text);
 assert.deepEqual(Object.keys(e.changes).sort(),['brightness','dial','drop','light']);
 assert.deepEqual(Object.keys(revise(lamp,'夜里想摸黑调光，旋钮做大点').changes),['dial']);
});
test('保留不想改的部件，明说去掉的才去掉',()=>{
 for(const text of ['旋钮不要比现在更大','灯头别再往下了','别把灯头调低','不想加折纸灯罩','不要去掉旋钮','不要再亮一点','旋钮大小保持原样','不要动旋钮','不要让灯头再低一些','不希望换成蓝色','别把灯头转向左边']){
   assert.deepEqual(revise(lamp,text).changes,{},text);
 }
 assert.equal(revise(lamp,'去掉音量旋钮').options.dial,0);
 assert.equal(revise(lamp,'旋钮小一点').options.dial,.65);
 assert.deepEqual(Object.keys(revise(lamp,'不要变暗，只把旋钮放大').changes),['dial']);
});
test('现场与断网都能坚持拆解边界',()=>{
 assert.deepEqual(proposals(basket,'guang','use','不要拆开','intact'),[]);
 for(const t of ['不想接电','不碰电','只用外壳','不愿意接电','不用电']){
   assert.deepEqual(proposals(basket,'guang','use',t,constraint(t)),['moss'],t);
 }
 assert.deepEqual(new Set(proposals(basket,'guang','any','保留音量旋钮')),new Set(['lamp','speaker']));
 assert.equal(proposals(basket,'guang','any','喇叭坏了').includes('speaker'),false);
 assert.equal(proposals(basket,'guang','any','不想做灯').includes('lamp'),false);
 assert.equal(proposals([{id:'pencil'}],'guang').length,0);
});
test('变更玩具为木盖后，图、用料和下一步均不含需要供电的灯盖',()=>{
 const toy={kind:'toy',options:defaults.toy};
 const edit=revise(toy,'不想接电，只要玻璃罩和苔藓');
 assert.equal(edit.options.power,false);
 const second={...toy,options:edit.options};
 assert.notEqual(sketchURL(toy),sketchURL(second));
 const d=describe('toy',second);
 assert.ok(d.supplies.some(m=>m.short==='木盖'));
 assert.ok(!d.supplies.some(m=>m.short.includes('供电')));
 assert.ok(describe('toy',toy).supplies.some(m=>m.short.includes('供电')));
});
test('材料单口径与图形边界一致',()=>{
 for(const [kind,p] of Object.entries(products)){
  const s={kind,options:defaults[kind]},edit=revise(s,p.hint);
  assert.notDeepEqual(edit.changes,{},kind);
  assert.notEqual(sketchURL(s),sketchURL({...s,options:edit.options}),kind);
  assert.ok(describe(kind,{kind,...edit}).supplies.length,kind);
 }
});
