// User-level tests on the assembled editor and session handoff. No browser and no network.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {test,beforeEach} from 'node:test';
import {describe} from '../public/work/catalog.js';
import {combineEdits,revise,defaults} from '../public/make/edits.js';
import {makeBag} from '../public/box/selection.js';
const {JSDOM}=createRequire(import.meta.url)('jsdom');
const read=file=>readFileSync(new URL('../public/'+file,import.meta.url),'utf8');
const html=read('make/index.html');
const items=JSON.parse(read('box/items.json'));
const current=()=>JSON.parse(sessionStorage.getItem(JSON.parse(sessionStorage.getItem('speedwell.desk.now'))));
const $=q=>document.querySelector(q);
const $$=q=>[...document.querySelectorAll(q)];
const root='http://example.test';
let clock;
beforeEach(t=>{
 clock=t.mock.timers;
 clock.enable({apis:['setTimeout','setInterval']});
});
async function advance(ms){
 if(ms===undefined){
   await advance(3000); // Finish the pending reply, then its text stream.
   await advance(3000);
   return;
 }
 clock.tick(ms);
 await new Promise(r=>setImmediate(r));
}
let index=0;
async function open(path,copy=null,hist=null){
 const dom=new JSDOM(html,{url:root+path});
 const {window}=dom;
 const {document,location,history,sessionStorage,Image,Option}=window;
 const matchMedia=()=>({matches:false,addEventListener(){}});
 Object.assign(globalThis,{window,document,location,history,sessionStorage,Image,Option,matchMedia,
   ResizeObserver:class{observe(){}},fetch:async path=>{
     assert.equal(path,'/box/items.json');return{json:async()=>items};
   }});
 window.HTMLElement.prototype.animate=()=>({});
 window.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 window.HTMLDialogElement.prototype.close=function(){this.open=false};
 window.scrollTo=()=>{};
 for(const [k,v] of Object.entries(copy??{}))sessionStorage.setItem(k,v);
 if(hist)history.replaceState(hist,'',location.href);
 Object.defineProperties($('#field'),{clientWidth:{get:()=>1366},clientHeight:{get:()=>499}});
 await import('../public/make/desk.js?test='+ ++index);
 return dom;
}
function submit(q,text) {
 const t=$(q);t.value=text;t.dispatchEvent(new window.Event('input'));
 t.form.dispatchEvent(new window.Event('submit',{cancelable:true}));
}
async function send(q,text){submit(q,text);await advance()}
function tap(label,root=document){
 const node=[...root.querySelectorAll('button')].find(b=>b.textContent===label||b.getAttribute('aria-label')===label);
 assert.ok(node,'missing '+label);assert.equal(node.disabled,false);node.click();
}
function select(label){const node=$$('#plane button').find(el=>el.getAttribute('aria-label')===label);assert.ok(node);node.click()}
async function choose(label,root){tap(label,root);await advance()}
test('Quick choices show a reply, then sketching, before committing the first drawings',async()=>{
 const dom=await open('/make/?item=headphone');
 tap('床头看书');
 assert.ok($('#greet [role=status]'));
 assert.equal($('#begin').disabled,true);
 assert.equal(current().brief,'');
 await advance(1350);
 const first=$('#greet').textContent;
 assert.ok(first.length>0&&first.length<current().brief.length);
 await advance(240);
 assert.ok($('#greet').textContent.length>first.length);
 await advance();
 assert.match($('#greet').textContent,/拆/);
 tap('可以拆开');
 $('#begin').click();
 await advance(850);
 assert.match($('#greet .waiting').textContent,/草图/);
 assert.equal(current().sheets.length,0);
 await advance(1300);
 assert.equal(current().sheets.length,0);
 await advance(550);
 assert.equal(current().sheets.length,3);
 const reply=$('#log .assistant:last-child p');
 assert.ok(reply.textContent.length>0&&reply.textContent.length<current().lines.at(-1).text.length);
 await advance();
 assert.equal(reply.textContent,current().lines.at(-1).text);
 assert.equal(current().lines.filter(l=>l.text==='可以拆开').length,1);
 assert.equal($('.waiting'),null);
 dom.window.close();
});
test('A new turn finishes the previous stream without changing saved text or duplicating messages',async()=>{
 const dom=await open('/make/?item=headphone');
 await choose('直接看草图 ↗');
 select('耳语灯 v1');
 submit('#words','还要准备什么？');
 await advance(1350);
 const answer=current().lines.at(-1).text;
 const partial=$('#log .assistant:last-child p').textContent;
 assert.ok(partial.length>0&&partial.length<answer.length);
 submit('#words','光暖一点');
 assert.equal($$('#log .assistant p').at(-1).textContent,answer);
 await advance();
 assert.equal(current().lines.filter(m=>m.text===answer).length,1);
 assert.equal($('#log .assistant:last-child p').textContent,current().lines.at(-1).text);
 assert.equal($('#log').hasAttribute('aria-busy'),false);
 dom.window.close();
});
test('Pending edits stay out of history and cannot arrive after leaving the canvas',async()=>{
 const dom=await open('/make/?item=headphone');
 await choose('直接看草图 ↗');select('耳语灯 v1');
 const before=current();
 tap('光暖一点',$('#prompts'));
 assert.equal($('#log .user.direct p').textContent,'光暖一点');
 await advance(850);
 assert.match($('#log .waiting').textContent,/改/);
 assert.equal($('#pick').disabled,true);
 assert.deepEqual(current().lines,before.lines);
 $('#returnCounter').click();
 tap('接着看上次的画稿 ↗');
 await advance();
 assert.equal($('.waiting'),null);
 assert.deepEqual(current().sheets,before.sheets);
 assert.deepEqual(current().lines,before.lines);
 assert.equal($('#pick').disabled,false);
 dom.window.close();
});
test('Page action takes the chosen version straight to its recipe, with or without a canvas selection',async()=>{
 const dom=await open('/make/?item=headphone');
 const visits=[];
 dom.reconfigure({windowTop:{location:{assign:url=>visits.push(url)}}});
 const pick=$('.top #pick');
 assert.ok(pick.hidden);
 await choose('直接看草图 ↗');
 assert.equal(pick.hidden,false);
 pick.click();
 assert.ok($('#draftPicker').open);
 assert.equal($$('#draftChoices button').length,current().sheets.length);
 const second=current().sheets[1];
 $$('#draftChoices button')[1].click();
 assert.deepEqual(visits,[root+'/work/?kind='+second.kind+'#recipe']);
 assert.equal(current().active,second.id);
 assert.equal($('#draftPicker').open,false);
 select('耳语灯 v1');
 await send('#words','光暖一点');
 tap('对比');
 const before=current();
 assert.equal(before.sheets[before.active].version,2);
 assert.match(pick.title,/耳语灯 v2/);
 pick.click();
 assert.equal(visits[1],root+'/work/?kind=lamp#recipe');
 const saved=JSON.parse(sessionStorage.getItem('speedwell.pick.v1'));
 assert.equal(saved.version,2);
 assert.equal(saved.options.light,'#ffad52');
 assert.deepEqual(current().lines,before.lines);
 $('#returnCounter').click();
 assert.equal(pick.hidden,true);
 dom.window.close();
});
test('Leaving mid-reply restores the typed request and invalidates the old timer',async()=>{
 const dom=await open('/make/?item=headphone');
 const text='想保留旋钮，可以拆开';
 submit('#idea',text);
 assert.equal($('#idea').readOnly,true);
 assert.equal($('#idea').value,text);
 window.dispatchEvent(new window.PageTransitionEvent('pagehide',{persisted:true}));
 window.dispatchEvent(new window.PageTransitionEvent('pageshow',{persisted:true}));
 assert.equal($('#idea').readOnly,false);
 assert.equal($('#idea').value,text);
 await advance();
 assert.equal(current().lines.length,0);
 assert.equal(current().sheets.length,0);
 assert.equal($('.waiting'),null);
 dom.window.close();
});
test('Paper ideas and follow-up questions wait without promising a drawing',async()=>{
 const dom=await open('/make/?item=pencil');
 tap('听听建议 ↗');
 await advance(850);
 assert.doesNotMatch($('#greet .waiting').textContent,/画草图/);
 await advance();
 const lines=current().lines.length;
 submit('#words','还要准备什么？');
 assert.match($('#log .waiting').textContent,/用料/);
 assert.equal(current().lines.length,lines);
 await advance();
 assert.equal(current().lines.length,lines+2);
 assert.equal(current().sheets.length,0);
 assert.equal($('.waiting'),null);
 dom.window.close();
});
test('Which basket is owned by the visitor, including deep links and reload',async()=>{
 let dom=await open('/make/?from=box');
 assert.equal(current().example,true);
 assert.equal(sessionStorage.getItem('speedwell.bag.v1'),null);
 const bag=makeBag(items,sessionStorage);['headphone','base','moss'].forEach(id=>bag.toggle(id));
 const before=sessionStorage.getItem('speedwell.bag.v1');
 dom.window.close();
 dom=await open('/make/?item=phone',{'speedwell.bag.v1':before});
 assert.deepEqual(current().basket.map(i=>i.id),['phone']);
 assert.equal(sessionStorage.getItem('speedwell.bag.v1'),before);
 const initial={...sessionStorage},page=history.state;dom.window.close();
 dom=await open('/make/',initial,page);
 assert.deepEqual(current().basket.map(i=>i.id),['phone']);
 dom.window.close();
 dom=await open('/make/',initial);
 assert.deepEqual(current().basket.map(i=>i.id),['headphone','base','moss']);
 assert.equal(current().example,false);
 await choose('能拆，想留着旋钮');await choose('睡前在床头看书');
 assert.equal(current().sheets.length,3);
 select('耳语灯 v1');
 const t=$('#words');t.value='旋钮更大';t.dispatchEvent(new window.Event('input'));
 const all={...sessionStorage};dom.window.close();
 dom=await open('/make/#studio',all);
 assert.equal($('#words').value,'旋钮更大');
 assert.equal($('#selection').hidden,false);
 dom.window.close();
});
test('Selected edits and original are retained, every draft keeps its own shelf',async()=>{
 const dom=await open('/make/?from=box&items=headphone,base,moss');
 assert.equal(document.body.dataset.style,'box');
 assert.equal(document.body.dataset.entry,'bubble');
 assert.equal($('#switchEntry').hidden,true);
 await choose('能拆，想留着旋钮');await choose('睡前在床头看书');
 const first=current().sheets[0];
 assert.equal(first.kind,'lamp');
 select('耳语灯 v1');
 const text='我睡前会看几页书。光别那么白，灯头低一点。原来的旋钮能不能大一点？';
 await send('#words',text);
 const state=current(),second=state.sheets[3];
 assert.deepEqual(state.sheets[0],first);assert.equal(second.parent,0);
 assert.equal(second.version,2);assert.deepEqual(Object.keys(second.changes).sort(),['dial','drop','light']);
 assert.equal($$('#plane .sheet').length,4);
 assert.equal($$('#plane .sheet').at(-1).getAttribute('aria-label'),'耳语灯 v2');
 assert.equal(new Set(state.sheets.map(s=>s.x+','+s.y)).size,4);
 assert.equal($('#log .user.direct p').textContent,text);
 assert.equal($('#log .turn:last-child p').textContent,'灯头低了一点，光更暖了，旋钮也大了一圈。');
 await send('#words','还要准备哪些材料？');
 assert.equal(current().sheets.length,4);
 tap('耳语灯 v2 · 材料单 ↗');
 assert.equal($('#spec').open,true);
 assert.match($('#specBody').textContent,/水磨石底座（已带来）/);
 assert.match($('#specBody').textContent,/苔藓/);
 assert.match($('#specBody').textContent,/暖光.*灯头.*旋钮放大/);
 tap('关闭',$('#spec'));
 const {saveChoice}=await import('../public/make/state.js');
 saveChoice(state,second);
 const spec=describe('lamp',JSON.parse(sessionStorage.getItem('speedwell.pick.v1')));
 assert.equal(spec.retainLabel,'4 件');assert.equal(spec.supplyLabel,'已选 1 项，还差 4 项');
 assert.equal(spec.version,2); assert.equal(spec.options.dial,1.4);
 assert.equal(spec.options.light,'#ffad52');assert.equal(spec.options.drop,32);
 assert.equal(spec.options.brightness,.9);
 tap('全部');assert.equal($$('#plane .sheet:not([hidden])').length,4);
 tap('对比');assert.equal($('#compareArea').hidden,false);
 assert.equal($('#compareArea strong').textContent,'耳语灯 v1');
 tap('← 画布');
 await choose('旋钮大一点',$('#prompts'));assert.equal(current().sheets.at(-1).version,3);
 assert.deepEqual(current().sheets[0],first);
 dom.window.close();
});
test('No-power toy keeps the original and updates the chosen parts', async()=>{
 const dom=await open('/make/?item=toy');
 await choose('直接看草图 ↗');
 await send('#words','不想接电，只要玻璃罩和苔藓。');
 assert.equal(current().sheets.length,2);
 const [prior,next]=current().sheets;
 assert.equal(prior.options.power,true);assert.equal(next.options.power,false);
 assert.equal(next.limit,'outer');assert.equal(next.version,2);
 const spec=describe('toy',next);
 assert.ok(spec.supplies.find(i=>i.short==='木盖'));assert.ok(!spec.supplies.some(i=>i.short.includes('供电')));
 dom.window.close();
});
test('No pressure to dismantle and no fake results for unknown items',async()=>{
 let dom=await open('/make/?item=headphone');
 await send('#idea','我还想整副留着，不拆。');
 assert.equal($('#pick').hidden,true);
 assert.equal(current().sheets.length,0);assert.equal($('#useDraft').hidden,true);
 assert.match($('#empty').textContent,/整件/);
 await send('#words','只用外壳，不接电');
 assert.deepEqual(current().sheets.map(s=>s.kind),['moss']);
 dom.window.close();
 dom=await open('/make/?item=pencil');
 await choose('听听建议 ↗');assert.equal(current().sheets.length,0);
 assert.equal($('#useDraft').hidden,true);assert.match($('#empty').textContent,/铅笔/);
 dom.window.close();
});
test('Basket changes from an explicit click only and follow-up input is never discarded',async()=>{
 const dom=await open('/make/?item=headphone');
 await choose('床头看书');
 const idea=$('#idea');idea.value='只用外壳，不接电';idea.dispatchEvent(new window.Event('input'));
 await choose('先画几稿 ↗');
 assert.deepEqual(current().sheets.map(s=>s.kind),['moss']);
 $('#bagOpen').click();$('#stock button[data-id="base"]').click();$('#apply').click();
 assert.deepEqual(JSON.parse(sessionStorage.getItem('speedwell.bag.v1')).map(i=>i.id),['headphone','base']);
 dom.window.close();
});
test('Model actions complement the local reading without reversing a refusal',()=>{
 const s={kind:'lamp',options:defaults.lamp};
 const text='亮度调低，我晚上不方便找开关，灯头别动';
 const edit=combineEdits(text,revise(s,text),revise(s,'旋钮放大，灯头压低'));
 assert.deepEqual(Object.keys(edit.changes).sort(),['brightness','dial']);assert.equal(edit.options.drop,0);
});


test('Go one step back from draft three; edits of that draft branch off two, not one',async()=>{
 const dom=await open('/make/?item=headphone');
 await choose('直接看草图 ↗');select('耳语灯 v1');
 await send('#words','旋钮大一些');await send('#words','旋钮小一点');
 const state=current(),draft=state.sheets[state.active];
 assert.equal(draft.version,3);assert.match(draft.summary,/缩小/);
 const {chosen}=await import('../public/make/state.js');
 const {snapshot,unpack}=await import('../public/make/recipe-code.js');
 const source=chosen(state,draft);
 const copy=unpack(draft.kind,snapshot(draft.kind,source));
 assert.deepEqual(copy.changes,source.changes);assert.match(copy.changes[0],/放大/);
 await send('#words','上一稿');
 assert.equal(current().sheets[current().active].version,2);
 await send('#words','第3稿');await send('#words','上一稿加折纸');
 const result=current();assert.equal(result.sheets[result.sheets[result.active].parent].version,2);
 assert.equal(result.sheets[result.active].options.paper,true);
 for(let i=0;i<7;i++)await send('#words',i%2?'灯罩改成白色':'灯罩改成墨绿');
 assert.equal(current().sheets[current().active].version,11);
 await send('#words','第 10 稿');assert.equal(current().sheets[current().active].version,10);
 dom.window.close();
});
test('Wooden cap and lighting cap agree on the originating computer and after a QR handoff',async()=>{
 const dom=await open('/make/?item=toy');
 const {chosen}=await import('../public/make/state.js');
 const {snapshot,unpack}=await import('../public/make/recipe-code.js');
 await choose('直接看草图 ↗');
 for(const [text,power] of [['不要接电',false],['加回灯盖',true]]){
    await send('#words',text);
    const s=current(),pick=chosen(s,s.sheets[s.active]);
    const copy=unpack('toy',snapshot('toy',pick));
    assert.equal(describe('toy',pick).options.power,power);
    assert.equal(describe('toy',copy).options.power,power);
    assert.deepEqual(describe('toy',copy).supplies,describe('toy',pick).supplies);
 }
 assert.equal(describe('toy',{kind:'toy',limit:'outer'}).options.power,false);
 dom.window.close();
});
test('The live canvas survives browser back when session storage is unavailable',async()=>{
 const dom=await open('/make/?item=headphone');
 const db=globalThis.sessionStorage;
 globalThis.sessionStorage={setItem(){throw Error('disabled')},getItem(){throw Error('disabled')}};
 try{
    await choose('直接看草图 ↗');select('耳语灯 v1');
    await send('#words','旋钮大一些');await send('#words','光暖一点');
    window.dispatchEvent(new window.PageTransitionEvent('pagehide',{persisted:true}));
    window.dispatchEvent(new window.PageTransitionEvent('pageshow',{persisted:true}));
    assert.equal($('#studio').hidden,false);assert.match($('#reference').textContent,/ v3/);
 }finally{globalThis.sessionStorage=db;dom.window.close()}
});

test('Only the materials actually picked count, including a lamp panel without its diffuser',async()=>{
 const dom=await open('/make/?from=box&items=headphone,panel,clip,moss');
 await choose('直接看草图 ↗');
 select('耳语灯 v1');
 await send('#words','还要准备什么？');
 const item=current().lines.at(-1);
 assert.equal(item.spec,0);
 assert.match(item.text,/灯片和灯头卡扣/);
 assert.match(item.text,/柔光片/);
 assert.match(item.text,/紧固件/);
 tap('耳语灯 v1 · 材料单 ↗');
 const sheet=$('#specBody').textContent;
 assert.match(sheet,/灯片（已带来）/);
 assert.match(sheet,/柔光片/);
 assert.doesNotMatch(sheet,/柔光灯芯（已带来）|卡扣和紧固件（已带来）/);
 tap('关闭',$('#spec'));
 await send('#words','我需要暖光');
 assert.equal(current().sheets.at(-1).options.light,'#ffad52');
 await send('#words','只用外壳，不接电');
 await send('#words','还要准备哪些材料？');
 assert.equal(current().lines.at(-1).text,'苔藓已经选了。还要准备防水内盆和小石子。');
 dom.window.close();
});

test('从画廊再进设计室跟着新选的旧物，从我的作品回到原来的稿子',async()=>{
 let dom=await open('/make/?from=box&items=headphone&ref=G2');
 await choose('直接看草图 ↗');
 select('耳语灯 v1');
 const data={...sessionStorage,'speedwell.bag.v1':JSON.stringify([{id:'phone'}]),'speedwell.bag.ref':'G2'};
 dom.window.close();
 dom=await open('/make/?from=navigation#studio',data);
 assert.deepEqual(current().basket.map(item=>item.id),['phone']);
 assert.equal(current().ref,'');
 assert.equal(current().sheets.length,0);
 const next={...sessionStorage};dom.window.close();
 dom=await open('/make/?resume=headphone&ref=G2&kind=lamp&sheet=0&version=1#studio',next);
 assert.equal(current().sheets[current().active].kind,'lamp');
 dom.window.close();
});
test('护照故事经本人确认后再发送，先问回忆再画三版床头灯',async()=>{
 const note='第一份兼职赚的钱买的耳机，留个纪念。';
 const dom=await open('/make/?from=box&items=stereo&passport=stereo',{'speedwell.passport.stereo':JSON.stringify({note})});
 assert.equal($('#idea').value,'');
 tap('从旧物护照带入故事');
 assert.equal($('#idea').value,note);
 assert.equal(current().lines.length,0);
 await send('#idea',note);
 assert.equal(current().tale.step,'recall');
 await choose('戴着它熬夜看书');
 assert.equal(current().tale.step,'direction');
 assert.equal(current().sheets.length,0);
 await choose('做一盏床头灯');
 const sketches=current().sheets;
 assert.deepEqual(sketches.map(s=>s.kind),['lamp','lamp','lamp']);
 assert.equal(new Set(sketches.map(s=>JSON.stringify(s.options))).size,3);
 assert.equal(sketches[2].options.paper,true);
 dom.window.close();
});

test('耳语灯从画廊进来，兼职和末班车的故事一直讲到选灯',async()=>{
 const dom=await open('/make/?from=box&ref=G2&items=headphone');
 assert.match($('#told').textContent,/兼职.*末班车/);
 await choose('能拆，想留着旋钮');
 assert.equal(current().sheets.length,0);
 await choose('睡前在床头看书');
 assert.deepEqual(current().sheets.map(s=>s.kind),['lamp','moss','speaker']);
 assert.match($('#log').textContent,/兼职.*末班车.*调音量.*调光/);
 await choose('做台灯',$('#prompts'));
 assert.match(current().lines.at(-1).text,/旋钮.*书页/);
 assert.ok(current().sheets.some(s=>s.kind==='accordion'));
 tap('看看耳机风琴灯',$('#prompts'));
 assert.equal(current().sheets[current().active].kind,'accordion');
 dom.window.close();
});

test('示例直接看草图也保留原话，选稿时能带走同一段回忆',async()=>{
 const dom=await open('/make/?from=navigation#studio');
 const opening=current().tale.turns;
 await choose('直接看草图 ↗');
 assert.deepEqual(current().lines.slice(0,opening.length),opening);
 assert.match(current().lines.at(-1).text,/旋钮/);
 select('耳语灯 v1');
 const {saveChoice}=await import('../public/make/state.js');
 saveChoice(current(),current().sheets[0]);
 assert.match(JSON.parse(sessionStorage.getItem('speedwell.pick.v1')).keepsake,/兼职.*末班车/);
 dom.window.close();
});

test('篮子里有别的旧物或耳机已有自己的故事时，不替用户编回忆',async()=>{
 let dom=await open('/make/?from=box&items=headphone,phone,base,box');
 assert.ok(!current().tale);
 dom.window.close();
 const note='毕业那年姐姐送我的耳机，想留个纪念。';
 dom=await open('/make/?from=box&ref=G2&items=headphone,base',{'speedwell.passport.headphone':JSON.stringify({note})});
 assert.ok(!current().tale);
 assert.doesNotMatch($('#brief').textContent,/末班车|姐姐/);
 tap('从旧物护照带入故事');
 assert.equal($('#idea').value,note);
 dom.window.close();
});
