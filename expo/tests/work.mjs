// Run with node expo/tests/work.mjs. Build and animate each real geometry,
// using stub 2D texture paints; browser/WebGL checks remain separate.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {describe,kinds} from '../public/work/catalog.js';
import THREE from '../public/work/model/three.min.js';

const locationOf = path => new URL('../public/work/'+path,import.meta.url);
const blank = () => {};
const textureContext = new Proxy({
  createImageData: (w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  createRadialGradient:()=>({addColorStop:blank}),
  createLinearGradient:()=>({addColorStop:blank})
}, {get:(target,key)=>target[key]??blank});
globalThis.document = {createElement:()=>({getContext:()=>textureContext})};
const lamp=describe('lamp');
assert.equal(lamp.name,'耳语灯');
assert.deepEqual(lamp.retained.map(p=>[p.short,p.quantity]),[['双耳罩',2],['金属头梁',1],['音量旋钮',1]]);
assert.ok(lamp.supplies.some(p=>p.short==='调光模块'));
assert.equal(describe('__proto__'),null);
assert.equal(describe('lamp',{kind:'clock',options:{dial:0}}).picked,false);
const malicious = describe('lamp',{kind:'lamp',name:'<script>xxx</script>',options:{shell:'url(//evil)',light:';malicious',tilt:NaN,drop:-999,brightness:'NaN'},sketch:'data:text/html,hi'});
assert.equal(malicious.options.shell,undefined);
assert.equal(malicious.name,lamp.name);
assert.equal(malicious.sketch,'');
assert.equal(malicious.options.tilt,13);
assert.equal(malicious.options.drop,-22);
const revised = describe('lamp',{kind:'lamp',basket:[{id:'base'}],options:{paper:true,dial:0,shell:'#24468e',light:'#ff823c',drop:60,tilt:43}});
assert.equal(revised.supplies.filter(p=>p.brought).length,1);
assert.equal(revised.retained.length,2);
assert.ok(revised.supplies.some(p=>p.short==='折纸灯罩'));
assert.ok(!revised.retained.some(p=>p.short==='音量旋钮'));
assert.equal(describe('moss',{kind:'moss',options:{handle:false}}).retained.length,1);
for(const kind of kinds){
  const d=describe(kind);
  assert.ok(d.steps.length && d.retained.length && d.supplies.length && d.intro && d.note);
  assert.ok(fs.existsSync(locationOf('images/'+d.image)));
  assert.ok(fs.existsSync(locationOf('images/'+kind+'-thumb.webp')));
}
const cases=[...kinds.map(k=>describe(k)).filter(d=>d.id),revised,describe('lamp',{kind:'lamp',options:{tilt:-24,drop:-22,dial:1.55,paper:true}})];
assert.equal(kinds.length,10);
assert.equal(new Set(kinds.map(k=>describe(k).id)).size,10);
for(const d of cases){
  const {default:build}=await import(locationOf('model/'+d.id+'.js'));
  assert.ok(fs.statSync(locationOf('images/'+d.id+'-3d.webp')).size>0);
  const scene = new THREE.Scene();
  const model = build(scene,d);
  const labels = model.labels.map(l=>l.short);
  for (const l of model.labels) {
    assert.ok(l.anchor && l.short && l.id && l.now);
    assert.ok((l.old?d.retained:d.supplies).some(p=>p.short===l.short),l.short);
  }
  for (const p of d.retained) assert.ok(labels.includes(p.short));
  for (const t of [0,.5,1,0]) {
    model.spread(t);
    model.illuminate?.(100*t);
    scene.updateMatrixWorld(true);
    const [w,h] = model.size(t);
    assert.ok(w>0&&h>0);
    scene.traverse(obj=>assert.ok(obj.matrixWorld.elements.every(Number.isFinite)));
    for (const label of model.labels) {
      const pin=label.anchor.localToWorld(label.pin.clone());
      assert.ok(pin.toArray().every(Number.isFinite));
    }
  }
  if(d.id==='murmur') {
    const camera = new THREE.OrthographicCamera();
    const lens = model.labels.find(l=>l.id==='led').anchor;
    const spill = lens.children.find(child=>child.isPointLight);
    const closed = lens.position.clone();
    model.illuminate(75);
    const lit = spill.intensity;
    assert.ok(lit>0);
    for (const t of [0,.5,.81,1,0]) {
      model.spread(t);
      assert.equal(spill.intensity,t===0?lit:0);
      for (let i=0;i<12;i++) {
        camera.position.setFromSphericalCoords(18,1.26,i*Math.PI/6).add(model.target);
        camera.lookAt(model.target);
        const [w,h]=model.size(t,camera);
        const inverse=camera.quaternion.clone().invert();
        for (const label of model.labels) {
          const v=label.anchor.localToWorld(label.pin.clone()).sub(model.target).applyQuaternion(inverse);
          assert.ok(Math.abs(v.x)<w/2 && Math.abs(v.y)<h/2,label.id+' outside frame');
        }
      }
    }
    assert.ok(lens.position.distanceTo(closed)<1e-6);
    assert.equal(labels.includes('音量旋钮'),d.options.dial!==0);
    assert.equal(labels.includes('折纸灯罩'),d.options.paper);
    if(d.options.dial) {
      const knob=model.labels.find(l=>l.id==='knob').anchor;
      model.illuminate(0); const off=knob.rotation.y;
      model.illuminate(100); assert.ok(knob.rotation.y>off);
      assert.equal(knob.scale.x,d.options.dial);
    }
    if (d.options.light) {
      assert.equal(model.labels.find(l=>l.id==='led').anchor.children[0].material.emissive.getHexString(),d.options.light.slice(1));
    }
  }
  console.log(d.kind,labels.join('、'));
}
console.log('Passed: '+kinds.length+' recipe routes, ten 3D assemblies and two lamp edits.');
