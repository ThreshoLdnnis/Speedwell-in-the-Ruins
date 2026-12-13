import assert from 'node:assert/strict';
import test from 'node:test';
import {unpack,snapshot,shareURL,qrGrid} from '../public/work/share.js';
import {defaults,revise} from '../public/make/edits.js';
import {sketchURL} from '../public/make/art.js';
import {products} from '../public/make/kit.js';
import {describe} from '../public/work/catalog.js';
import catalog from '../public/box/items.json' with {type:'json'};
const basket=[{id:'headphone',name:'私人备注'},{id:'base',name:'私人备注'},{id:'moss'},{id:'not-in-catalog'}];
const baked=(kind,text,version=2)=>{
 const edit=revise({kind,options:defaults[kind]},text);
 return {kind,version,basket,designer:'侧光',options:edit.options,edited:Object.keys(edit.changes),changes:Object.values(edit.changes),text,sketch:sketchURL({kind,options:edit.options})};
};
test('A public link carries only chosen options and known IDs, never typed text, input file, or a model session',()=>{
 const msg='我睡前会看几页书。光别那么白，灯头低一点。原来的旋钮能不能大一点？';
 const pick=baked('lamp',msg);
 const target=shareURL('lamp',pick);
 assert.equal(target.split('#')[0],'https://speedwell.yaobii.com/work/?kind=lamp');
 const token=target.split('~').at(-1);
 assert.doesNotMatch(Buffer.from(token.slice(3),'base64url').toString(),/私人|睡前|svg|secret|not-in-catalog/);
 const payload=unpack('lamp',token);
 assert.equal(payload.sketch,pick.sketch);assert.equal(payload.version,2);
 assert.deepEqual(payload.changes,pick.changes);assert.equal(payload.basket[0].name,'旧耳机');
 assert.deepEqual(payload.basket.map(i=>i.id),['headphone','base','moss']);
 const d=describe('lamp',payload);assert.equal(d.retainLabel,'4 件');assert.equal(d.supplyLabel,'已选 1 项，还差 4 项');
 assert.equal(shareURL('lamp',payload),target);
 assert.equal(shareURL('lamp',null),'https://speedwell.yaobii.com/work/?kind=lamp&from=gallery#recipe');
});
test('Every illustrated design round-trips offline, including the entire material list',()=>{
 for(const [k,p] of Object.entries(products)){
   const edited=baked(k,p.hint,4);
   const token=snapshot(k,{...edited,basket:catalog});
   const copy=unpack(k,token);assert.ok(copy,k);
   assert.deepEqual(copy.basket.map(i=>i.id),catalog.map(i=>i.id));
   assert.deepEqual(copy.options,edited.options,k);
   assert.equal(copy.sketch,edited.sketch,k);
   const q=qrGrid(shareURL(k,copy));
   assert.ok(q.size>21&&q.size<100);assert.equal(q.get(0,0),1);
 }
 for(const [k,msg] of [['lamp','旋钮去掉，灯头朝右、加折纸灯罩、灯光改成冷白光、亮一点'],['toy','不想接电，去掉花'],['moss','去掉提手，苔藓改墨绿'],['lamp','灯头低一点，亮度调低']]){
    const pick={...baked(k,msg),basket:catalog};const copy=unpack(k,snapshot(k,pick));
    assert.deepEqual(copy.options,pick.options);
    assert.deepEqual(describe(k,copy).supplies,describe(k,pick).supplies);
 }
});
test('An incomplete code never restores an unrelated draft',()=>{
 const code=snapshot('lamp',baked('lamp','灯头低一点'));
 assert.equal(unpack('lamp',code.slice(0,-8)),null);
 assert.equal(unpack('lamp',''),null);
 assert.equal(unpack('moss',code),null);
 assert.equal(unpack('moos',code),null);
});
