// Run from a checkout with jsdom available. No network, native UI, or changes to the deployment.
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {kinds} from '../public/work/catalog.js';
const require=createRequire(import.meta.url);
const {JSDOM}=require('jsdom');
const html=readFileSync(new URL('../public/work/index.html',import.meta.url),'utf8');
const waitFor=async fn=>{
  for(let i=0;i<100;i++){
    if(fn())return;
    await new Promise(r=>setTimeout(r,5));
  }
  assert.fail('Timed out waiting for DOM');
};
const htmlWords='<b>第3稿</b>';
const draft='data:image/svg+xml,'+encodeURIComponent('<svg viewBox="0 0 300 270"><path d="M5 8"/></svg>');
for(const kind of [...kinds,'missing','lamp&from=gallery','clock&from=cabinet']) {
  const dom=new JSDOM(html,{url:'https://example.test/work/?kind='+kind});
  const {window}=dom;
  const {document,location,sessionStorage,Image}=window;
  const $=q=>document.querySelector(q);
  const matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});
  Object.assign(globalThis,{window,document,location,sessionStorage,Image,matchMedia});
  window.scrollTo=()=>{};
  sessionStorage.setItem('speedwell.pick.v1',JSON.stringify({kind:kind.split('&')[0],version:3,designer:htmlWords,changes:[htmlWords],sketch:draft,options:{paper:true},basket:[{id:'base'}]}));
  let downloaded='',printed=false;
  const mockCanvas={measureText:t=>({width:t.length*29})};
  const painted = [];
  window.HTMLCanvasElement.prototype.getContext=function(type){
    if(type==='webgl2')return null;
    return new Proxy(mockCanvas,{get:(t,k)=>t[k]??(()=>{})});
  };
  window.HTMLCanvasElement.prototype.toBlob=function(fn){
    painted.push([this.width,this.height]);
    fn(new Blob([],{type:'image/png'}));
  };
  const follow=window.HTMLAnchorElement.prototype.click;
  window.HTMLAnchorElement.prototype.click=function() {
    if(this.download) downloaded=this.download;
    else follow.call(this);
  };
  window.HTMLImageElement.prototype.decode=()=>Promise.resolve();
  document.fonts={ready:Promise.resolve()};
  window.print=()=>{printed=true};
  await import('../public/work/work.js?test='+kind);
  if(kind==='missing'){
    assert.match($('.waiting').textContent,/还没有/);
    assert.equal($('#pick').hidden,true);
    dom.window.close();
    continue;
  }
  assert.equal($('#share').hidden,false,kind+' 在本机也能扫码带走秘方');
  assert.equal($('sw-stem').hidden,kind.includes('&from='),'浏览展品不显示制作进度');
  const hasModel=kinds.includes(kind.split('&')[0]);
  assert.equal($('#viewer').hidden,!hasModel);
  if(hasModel){
    await waitFor(()=>$('#poster'));
    assert.match($('#poster').src,/images\/\w+-3d\.webp/);
    assert.equal($('sw-stem').getAttribute('step'),'4');
    assert.equal($('#pick').hidden,false);
    assert.equal($('#fallback').hidden,false);
    location.hash='#recipe';
    await waitFor(()=>!$('#recipe').hidden);
  }
  assert.equal($('sw-stem').getAttribute('step'),'5');
  assert.ok($('#take')&&!$('#take').hidden);
  assert.equal($('#viewer').hidden,true);
  assert.equal($('#share').hidden,false,kind+' 在本机也能扫码带走秘方');
  assert.equal($('sw-stem').hidden,kind.includes('&from='));
  const gallery=kind.includes('&');
  if (kind.includes('from=cabinet')){
    const links=document.querySelectorAll('#exhibits a');
    assert.equal(links.length,kinds.length);
    assert.equal($('#exhibits a[aria-current]').title,'琥珀屏');
    assert.deepEqual([...links].map(a=>new URL(a.href).searchParams.get('kind')),kinds);
  }
  assert.equal($('#sketch').hidden,gallery);
  if(!gallery){
    assert.equal($('#authorship').querySelector('b'),null);
    assert.equal($('#revision').textContent,htmlWords);
    assert.match(decodeURIComponent($('#sketch').src),/xmlns=/);
  }else {
    assert.ok(!$('#authorship').textContent.includes(htmlWords));
  }
  if(kind==='lamp'){
    assert.match($('#retained').textContent,/耳罩 × 2/);
    assert.match($('#supplies').textContent,/折纸灯罩/);
    assert.equal($('#supplies em').textContent,'已选');
  }
  assert.equal(document.querySelectorAll('#steps li').length,3);
  $('#print').click();
  assert.equal(printed,true);
  const old=globalThis.setTimeout;
  globalThis.setTimeout=(fn,d,...args)=>old(fn,d>=2000?0:d,...args);
  await $('#save').onclick();
  globalThis.setTimeout=old;
  assert.equal(downloaded,$('#recipe h1').textContent+' · DIY 秘方.png');
  assert.equal(painted[0][0],1080);
  assert.ok(painted[0][1]>1100);
  if(hasModel){
    assert.equal($('#seeParts').getAttribute('href'),'#parts');
    $('#seeParts').click();
    await waitFor(()=>!$('#viewer').hidden);
    assert.equal($('.back').getAttribute('href'),'#recipe');
    $('.back').click();
    await waitFor(()=>!$('#recipe').hidden);
    location.hash='#structure';
    await waitFor(()=>$('#recipe').hidden);
    assert.equal($('#viewer').hidden,false);
    assert.equal($('sw-stem').getAttribute('step'),'4');
  }
  assert.equal($('.back').getAttribute('href'),gallery?'../gallery/?show='+(kind.startsWith('clock')?'F4':'G2'):'../make/#studio');
  console.log(kind, downloaded,painted[0]);
  dom.window.close();
}
