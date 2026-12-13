// Contract test: the make editor, parts basket and take-home models must agree.
// Exercise the real demo hints, not a second set of recorded replies.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {products} from '../public/make/kit.js';
import {defaults,revise} from '../public/make/edits.js';
import {sketchURL} from '../public/make/art.js';
import {describe,kinds} from '../public/work/catalog.js';

const items=JSON.parse(readFileSync(new URL('../public/box/items.json',import.meta.url)));
assert.deepEqual(new Set(kinds),new Set(Object.keys(products)));
for(const [kind,p] of Object.entries(products)){
  const initial=defaults[kind];
  const {options,changes}=revise({kind,options:initial},p.hint);
  assert.ok(Object.keys(changes).length,kind+' hint should change the drawing');
  const basket=items.filter(i=>[p.src,...p.parts].includes(i.id));
  const sketch=sketchURL({kind,options});
  const d=describe(kind,{kind,version:2,designer:'侧光',options,changes:Object.values(changes),basket,sketch});
  assert.equal(d.version,2);
  assert.equal(d.name,p.name);
  assert.equal(d.sketch,sketch);
  assert.equal(Boolean(d.id),Boolean(p.model));
  assert.doesNotMatch(decodeURIComponent(sketch),/undefined|NaN/);
  assert.deepEqual(d.changes,Object.values(changes));
  assert.deepEqual(new Set(d.supplies.filter(s=>s.brought).map(s=>s.stock)),new Set(p.parts));
  for(const [key,val] of Object.entries(options)){
    if(key!=='ray')assert.equal(d.options[key],val,kind+' '+key);
  }
}
for(const kind of ['moss','toy','frame','clock','garden']) {
  const options={...defaults[kind],bloom:null};
  if(kind==='toy')options.power=false;
  const d=describe(kind,{kind,options,limit:'outer'});
  assert.ok(!d.supplies.some(s=>s.short.includes('花')),kind);
  if(kind==='toy'){
    assert.equal(d.options.power,false);
    assert.ok(!d.supplies.some(s=>s.short.includes('电')||s.short.includes('灯')));
  }
}
console.log('All Make hints, changes, basket matches, sketch URLs, and 3D routes agree with DIY.');
