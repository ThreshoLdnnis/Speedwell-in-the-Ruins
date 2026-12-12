import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const readWorkbench = (path) => readFileSync(new URL(`../workbench/${path}`, import.meta.url), 'utf8');
const html = readWorkbench('index.html');
const data = JSON.parse(readWorkbench('data/sample-case.json'));
const dom = new JSDOM(html, {url:'https://reform.test/workbench/',runScripts:'outside-only',pretendToBeVisual:true});
const w=dom.window, d=w.document, results=[];
let matchReply=null;
w.fetch=async(url)=>{
  if(url!=='/api/match')return {ok:true,json:async()=>data};
  if(!matchReply)throw new TypeError('offline');
  return {ok:true,json:async()=>structuredClone(matchReply)};
};
w.createImageBitmap=async()=>({width:2000,height:1000});
w.HTMLCanvasElement.prototype.getContext=()=>({fillRect(){},drawImage(){}});
w.HTMLCanvasElement.prototype.toDataURL=()=>'data:image/jpeg;base64,AAAA';
w.HTMLElement.prototype.scrollIntoView=function(){};
const blobs=[];
w.URL.createObjectURL=blob=>{blobs.push(blob);return 'blob:reform-test';};
w.URL.revokeObjectURL=()=>{};
w.HTMLAnchorElement.prototype.click=function(){};
w.eval(readWorkbench('app.js'));
await new Promise(r=>setTimeout(r,30));
const $=s=>d.querySelector(s);
const click=s=>{assert.ok($(s),s);$(s).click();};
const archive=()=>JSON.parse($('#export-preview').textContent);
const fittingStock=()=>archive().inventory.find(material=>material.id==='MAT-F01').currentQuantity;
function test(name,fn){fn();results.push({name,pass:true});}

test('initial scenario and guided steps',()=>{
  assert.match($('#meta-title').textContent,/回声岛/);
  assert.equal(d.querySelectorAll('.passport').length,6);
  assert.match($('#case-current').textContent,/声光款/);
  assert.equal($('#sum-gap').textContent,'2 件');
  assert.equal(d.querySelectorAll('.step-panels > .panel:not([hidden])').length,1);
  click('#case-next');assert.equal($('#step-2').hidden,false);
});
test('stock update refreshes passport, gap and focus',()=>{
  const input=$('#inv-MAT-F01');input.focus();input.value='8';input.dispatchEvent(new w.Event('change',{bubbles:true}));
  assert.equal($('#sum-gap').textContent,'0 件');
  assert.match(d.querySelectorAll('.passport')[3].textContent,/当前可用8 件/);
  assert.equal(d.activeElement.id,'inv-MAT-F01');
  assert.equal(fittingStock(),8);
  assert.equal(archive().changeHistory.length,1);
});
test('plan switch changes stock gap, assembly materials, and illustration',()=>{
  click('[data-scenario="initial"]');click('[data-select-plan="PLAN-B"]');
  assert.equal($('#sum-gap').textContent,'0 件');
  click('#asm-next');click('#asm-next');
  assert.ok($('#asm-svg .shape-platter'));
  assert.ok($('#asm-svg .fabric-trim'));
  assert.equal($('#asm-svg .shape-speaker'),null);
  assert.equal($('#asm-svg .shape-lens'),null);
  assert.match($('#asm-detail').textContent,/旧连接件 × 2/);
  assert.equal(archive().selectedPlan.requirements['MAT-S01'],undefined);
  for (const plan of data.plans) {
    const planned = {};
    for (const materials of plan.stepMaterials) {
      for (const [id, qty] of Object.entries(materials)) planned[id] = (planned[id] ?? 0) + qty;
    }
    assert.deepEqual(planned,plan.requirements);
  }
});
test('confirmation immediately updates archive and invalidates on inventory change',()=>{
  const cb=$('[data-confirm-step]');cb.checked=true;cb.dispatchEvent(new w.Event('change',{bubbles:true}));
  assert.equal(archive().assembly.steps[1].manuallyConfirmed,true);
  const input=$('#inv-MAT-F01');input.value='7';input.dispatchEvent(new w.Event('change',{bubbles:true}));
  assert.equal(archive().assembly.steps.some(x=>x.manuallyConfirmed),false);
  assert.match($('#asm-progress-text').textContent,/步骤 0/);
});
test('numeric boundary and reset stop playback state',()=>{
  const input=$('#inv-MAT-F01');input.value='-5';input.dispatchEvent(new w.Event('change',{bubbles:true}));
  assert.equal(fittingStock(),0);
  click('#asm-play');click('#reset-case');
  assert.equal($('#asm-play').getAttribute('aria-pressed'),'false');
  assert.equal(fittingStock(),6);
  assert.equal(archive().changeHistory.length,0);
});
test('export blob is generated and checked against displayed values',()=>{
  click('[data-scenario="complete"]');click('#export-json');click('#export-html');
  assert.equal(blobs.length,2);
  assert.equal(archive().meta.caseId,'ECHO-ISLE-001');
  assert.equal(archive().selectedPlan.gaps.length,0);
  assert.equal(archive().assembly.steps[2].plannedMaterials['MAT-L01'],1);
  assert.ok(blobs[0].size>1000);assert.ok(blobs[1].size>1000);
});
test('add two scenario adds to the current inventory',()=>{
  const input=$('#inv-MAT-F01');input.value='20';input.dispatchEvent(new w.Event('change',{bubbles:true}));
  click('[data-scenario="complete"]');
  assert.equal(fittingStock(),22);
});
test('export status describes selected plan and expires when state changes',()=>{
  click('[data-scenario="initial"]');click('[data-select-plan="PLAN-B"]');click('#export-json');
  assert.match($('#export-check').textContent,/所选方案缺口 0 件/);
  const input=$('#inv-MAT-F01');input.value='7';input.dispatchEvent(new w.Event('change',{bubbles:true}));
  assert.match($('#export-check').textContent,/重新导出校验/);
  click('[data-scenario="initial"]');
  assert.doesNotMatch($('#case-feedback').textContent,/现有 7 件/);
});
test('all internal links and image alt text resolve',()=>{
  for(const a of d.querySelectorAll('a[href^="#"]'))assert.ok(d.getElementById(a.hash.slice(1)),a.hash);
  for(const im of d.querySelectorAll('img'))assert.ok(im.alt.trim());
  const ids=[...d.querySelectorAll('[id]')].map(n=>n.id);assert.equal(new Set(ids).size,ids.length);
});

async function uploadPhoto(){
  const input=$('#ai-file');
  Object.defineProperty(input,'files',{configurable:true,value:[{}]});
  input.dispatchEvent(new w.Event('change'));
  await new Promise(r=>setTimeout(r,10));
}
const stockOf=id=>archive().inventory.find(material=>material.id===id).currentQuantity;

click('[data-scenario="initial"]');
await uploadPhoto();
test('failed recognition leaves the stock alone and shows no result',()=>{
  assert.match($('#ai-status').textContent,/这次没连上/);
  assert.equal($('#ai-result').hidden,true);
  assert.equal(fittingStock(),6);assert.equal(stockOf('MAT-C01'),1);
  assert.equal($('#ai-upload').disabled,false);
});
matchReply={recognized:[{materialId:'MAT-C01',why:'圆形玻璃',confidence:.9},{materialId:'MAT-F01',why:'<b>金属件</b>',confidence:.4}],inventory:{'MAT-C01':1,'MAT-F01':3},plans:[{planId:'PLAN-B',why:'用到镜头'}],model:'test-model',durationMs:1234};
await uploadPhoto();
test('recognition replaces the stock, refreshes gaps and is recorded in the archive',()=>{
  assert.equal(stockOf('MAT-C01'),1);assert.equal(fittingStock(),3);assert.equal(stockOf('MAT-P01'),0);
  assert.match($('[data-plan="PLAN-B"] .plan-state').textContent,/6 件缺口/);
  assert.match($('.ai-plans').textContent,/缺 6 件/);
  assert.match($('#ai-result').textContent,/AI 识别，请核对/);
  assert.equal($('#ai-result b'),null);
  assert.ok(archive().changeHistory.some(x=>/AI 识别照片（test-model）/.test(x.label)));
});
test('recognized items can be removed, plans opened, and the previous stock restored',()=>{
  click('[aria-label="删除识别结果：旧连接件"]');
  assert.equal(fittingStock(),0);assert.equal(d.querySelectorAll('.ai-found li').length,1);
  click('.ai-plans [data-select-plan="PLAN-B"]');
  assert.equal(archive().selectedPlan.id,'PLAN-B');assert.equal($('#step-3').hidden,false);
  [...d.querySelectorAll('.ai-found > .btn')].at(-1).click();
  assert.equal(fittingStock(),6);assert.equal(stockOf('MAT-P01'),1);assert.equal($('#ai-result').hidden,true);
});
matchReply={...matchReply,recognized:[],inventory:{},plans:[]};
await uploadPhoto();
test('a photo without listed materials changes nothing',()=>{
  assert.match($('#ai-status').textContent,/没有找到清单上的材料/);assert.equal(fittingStock(),6);
});

console.log(`${results.length} integration checks passed`);
w.close();
