import {navigation} from '../shared/places.js';
import {sessionEntries} from '../shared/archive.js';
import {renderRecipes,tile} from '../shared/recipe-list.js';
import {works} from '../gallery/works.js';
import {posts} from '../community/ideas.js';
import {products} from '../make/kit.js';
import {sketchURL} from '../make/art.js';

document.body.prepend(navigation('mine'));
const $=selector=>document.querySelector(selector);
function render(){
  const drafts=$('#drafts'),recipes=$('#recipes'),stars=$('#stars');
  for(const grid of [drafts,recipes,stars])grid.replaceChildren();
  renderRecipes(recipes);
  for(const state of sessionEntries('speedwell.desk.')){
    if(!Array.isArray(state?.sheets)||!state.sheets.length||!Array.isArray(state.basket))continue;
    const current=state.sheets[state.active]??state.sheets.at(-1);
    if(!Object.hasOwn(products,current.kind))continue;
    const query=new URLSearchParams({resume:state.basket.map(it=>it.id).join(',')});
    if(state.example)query.set('example','1');
    if(state.ref)query.set('ref',state.ref);
    drafts.append(tile('/make/?'+query+'#studio',sketchURL(current),products[current.kind].name,
      state.basket.map(it=>it.name).join('、')+'（'+state.sheets.length+' 张画稿）'));
  }
  const entries=new Map(works.map(([name,,code])=>[code,[name,'/gallery/art/'+code+'.webp','/gallery/?show='+code]]));
  for(const post of posts){
    if(!entries.has(post.id))entries.set(post.id,[post.title,'/community/'+post.src,'/community/?post='+post.id]);
  }
  for(const [code,[name,src,url]] of entries){
    try{
      if(localStorage.getItem('speedwell.collection.favorite.'+code)==='1')stars.append(tile(url,src,name));
    }catch{break}
  }
  for(const grid of [drafts,recipes,stars])grid.parentElement.hidden=!grid.childElementCount;
  const hasWork=!!(drafts.childElementCount||recipes.childElementCount);
  $('#empty').hidden=hasWork;
  $('#notice').hidden=!hasWork;
}
render();
window.addEventListener('pageshow',e=>{if(e.persisted)render()});
window.addEventListener('storage',render);
