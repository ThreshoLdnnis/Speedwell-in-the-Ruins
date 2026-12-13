import {mountPassports} from './passport.js';
import {exhibit, exhibits, family, matches, galleryLink, sharingLink} from '../shared/journey.js';
import {navigation} from '../shared/places.js';
import {mountShelf} from "./shelf.js";
import {boxShake} from "./box-shake.js";
import {selectItems, connectAlbum} from "./box-album.js";
import {makeBag, shelfLayout} from "./selection.js";

const $ = selector => document.querySelector(selector);
const box = $("#shelf"), room = $(".box-room"), basket = $("#basket");
const order = $("#order"), materials = $("#materials"), proceed = $("#proceed");
const quiet = matchMedia("(prefers-reduced-motion: reduce)");

// 从 Boarding 的花海过场进来时离开预览框，让工作台拥有独立的浏览历史。
if (window.top !== window) {
  proceed.addEventListener("click", event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.top.location.assign(new URL(proceed.href, location.href).href);
  });
}

const params = new URLSearchParams(location.search);
function storedReference(){
  try{return sessionStorage.getItem("speedwell.bag.ref")}catch{return null}
}
const reference = exhibit(params.get("ref") || storedReference());
const source = params.get("source");
const nav = navigation("box");
document.body.prepend(nav);
const designLink = nav.querySelector('[data-place="make"]');
designLink.href = proceed.href;
function updateGuide(selected, objects) {
  const main=selected.find(item=>!objects.get(item.id).material);
  const matched=matches(reference,selected);
  const sample=matched ? reference : exhibits.find(row=>row.item===family(main?.id));
  const link=$("#inspired");
  link.href=sample?galleryLink(sample):"/gallery/";
  link.textContent=matched?"回看「"+sample.name+"」 ↗":
    sample?"看看"+sample.material+"能做什么 ↗":"逛逛画廊 ↗";
  const find=$("#findItems");
  find.href=sample?sharingLink(sample):"/community/sharing.html";
  find.textContent=sample?"去社区找材料 ↗":"去社区找旧物 ↗";
  $("#selectionHint").textContent = !selected.length ?
    "点开旧物护照，记下它的故事和新用途。" :
    matched ? "参考「"+sample.name+"」，带上这 "+selected.length+" 件一起设计。" :
    "选了 "+selected.length+" 件，想和设计师一起做点什么？";
  return matched?reference.code:"";
}
function mainPassport(selected){
  return selected.find(it=>it.id===params.get("passportItem") || it.id===params.get("passport"))?.id;
}
function setupStorage(bag, items) {
  const objects = new Map(items.map(item => [item.id, item]));
  function draw() {
    const selected = bag.list();
    for (const piece of box.querySelectorAll("[data-shelf]"))
      piece.setAttribute("aria-pressed", String(bag.has(piece.dataset.shelf)));
    for (const choice of materials.querySelectorAll("[data-item]"))
      choice.setAttribute("aria-pressed", String(bag.has(choice.dataset.item)));
    materials.hidden = !selected.length;
    basket.replaceChildren();
    for (const {id} of selected) {
      const item = objects.get(id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.item = id;
      btn.title = "放回" + item.name;
      btn.setAttribute("aria-label", btn.title);
      const img = new Image();
      img.src = item.src;
      img.alt = "";
      img.draggable = false;
      if (item.material) img.className = "material";
      btn.append(img);
      btn.onclick = () => {
        const index = Array.from(basket.children).indexOf(btn);
        toggle(item);
        (basket.children[index] ?? basket.lastElementChild ?? order).focus({preventScroll:true});
      };
      basket.append(btn);
    }
    const ref=updateGuide(selected,objects);
    try{sessionStorage.setItem("speedwell.bag.ref",ref)}catch{}
    const label = selected.length ? "带上选好的 " + selected.length + " 件物品一起设计" : "用示例材料开始设计";
    proceed.setAttribute("aria-label", label);
    proceed.title = label;
    proceed.querySelector("span").textContent = selected.length ? "一起设计" : "用示例设计";
    proceed.href="../make/?from=box"+(ref?"&ref="+ref:"")+(bag.saved || !selected.length?"":"&items="+selected.map(i=>i.id).join(","));
    const passport=mainPassport(selected);
    if(passport)proceed.href+="&passport="+passport;
    designLink.href = proceed.href;
  }
  function toggle({id}, piece) {
    const start = piece?.getBoundingClientRect();
    bag.toggle(id);
    draw();
    const picked = bag.has(id);
    $("#live").textContent = (picked ? "已选" : "放回") + objects.get(id).name + "，共选 " + bag.list().length + " 件";
    if (!picked) return;
    basket.scrollLeft = basket.scrollWidth;
    if (!start || quiet.matches) return;
    const thumb = basket.lastElementChild.querySelector("img");
    const to = thumb.getBoundingClientRect();
    const dx = start.left + start.width/2 - to.left - to.width/2;
    const dy = start.top + start.height/2 - to.top - to.height/2;
    const copy = thumb.cloneNode();
    copy.setAttribute("aria-hidden", "true");
    copy.style.cssText = `pointer-events:none;position:fixed;object-fit:contain;z-index:15;left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px`;
    document.body.append(copy);
    const frames = [
      {translate:dx+"px "+dy+"px", scale:Math.max(1,start.height/to.height), rotate:"-10deg"},
      {translate:"0 0", scale:1, rotate:"0deg"}
    ];
    const remove = () => copy.remove();
    copy.animate(frames, {duration:340,easing:"cubic-bezier(.37,.05,.21,1)"}).finished.then(remove,remove);
    thumb.animate([{opacity:0},{opacity:1}],{duration:120,delay:220,fill:"backwards"});
  }
  for (const item of items.filter(item => item.material)) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.item = item.id;
    const img = new Image();
    img.src = item.src;
    img.alt = "";
    img.draggable = false;
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = ({base:"水磨石",clip:"卡扣"})[item.id] ?? item.name;
    btn.setAttribute("aria-label",item.name);
    btn.title = item.name;
    btn.append(img, name);
    btn.onclick = () => toggle(item, img);
    materials.append(btn);
  }
  draw();
  window.addEventListener("pageshow", e => {
    if (!e.persisted) return;
    bag.restore();
    draw();
  });
  return toggle;
}

function setupGrid(shelf, album) {
  const ink = $(".boards-ink"), name = $("#box-label");
  const animations = new Map();
  let tidy = false;
  function arrange() {
    // 旋转设备或刚加载时，先把等候进场的旧物也摆齐。
    shelf.showAll();
    const buttons = [...box.querySelectorAll("[data-shelf]")];
    const W = box.clientWidth, H = box.clientHeight;
    const {rows, placed} = shelfLayout(buttons.map(button => ({
      id:button.dataset.shelf, button, w:parseFloat(button.style.width), h:parseFloat(button.style.height)
    })), W,H);
    const lines = [];
    for (let i=1;i<rows;i++) {
      const v = (5+(H-10)*i/rows)*440/H;
      lines.push(`<path pathLength="1" d="M6 ${v} q195 ${i%2?2:-2} 400 0 t388 0"/>`);
    }
    ink.innerHTML = lines.join("");
    for (const [j,{button,x,y,scale,row}] of placed.entries()) {
      const [cx,cy] = button.style.transformOrigin.split(" ").map(parseFloat);
      const transform = `translate(${x-cx*(1-scale)}px,${y-cy*(1-scale)}px) scale(${scale})`;
      const from = getComputedStyle(button).transform;
      animations.get(button)?.cancel();
      animations.set(button, button.animate([{transform:from},{transform}], {
        duration:quiet.matches?0:520, delay:quiet.matches?0:(row+j%8)*14, fill:"both", easing:"cubic-bezier(.21,.76,.27,1)"
      }));
    }
  }
  function toggleGrid() {
    tidy = !tidy;
    name.textContent = "";
    order.setAttribute("aria-pressed",String(tidy));
    order.title=tidy?"放回箱子":"网格视图";
    order.setAttribute("aria-label",order.title);
    if (tidy) arrange();
    else {
      shelf.scatter();
      for (const animation of animations.values()) animation.cancel();
      animations.clear();
    }
    room.classList.toggle("tidy",tidy);
    return !tidy;
  }
  order.onclick = toggleGrid;
  for (const type of ["pointerdown","pointermove","pointerup","pointerleave","pointercancel"]) {
    box.addEventListener(type,event=>{
      if (!tidy) return;
      event.stopImmediatePropagation();
      name.textContent = type==="pointerleave"?"":event.target.closest("[data-shelf]")?.ariaLabel??"";
    },true);
  }
  // 屏幕尺寸改变后物理引擎会重建按钮，只在需要时重新排列。
  new MutationObserver(()=>{
    if (!tidy || !Array.from(animations.keys()).some(button=>!button.isConnected)) return;
    for (const [button,animation] of animations) {
      if (button.isConnected) continue;
      animation.cancel();
      animations.delete(button);
    }
    arrange();
  }).observe(box,{childList:true});
  connectAlbum(room,box,shelf,()=>tidy && toggleGrid(),album);
}

async function openBox() {
  const response = await fetch("items.json");
  const items = await response.json();
  const bag = makeBag(items);
  if (reference && (source==="mine" || source==="shared")) {
    const id=params.get("passportItem")==="stereo" && reference.item==="headphone"?"stereo":reference.item;
    if(!bag.has(id))bag.toggle(id);
  }
  const stock=params.get("stock");
  if (stock && items.some(item=>item.material && item.id===stock) && !bag.has(stock))bag.toggle(stock);
  // 返回或刷新不能再次领取示例物件、反复弹出相册。
  if(source || stock){
    const url=new URL(location.href);
    url.searchParams.delete("source");url.searchParams.delete("stock");url.searchParams.delete("passportItem");
    history.replaceState(history.state,"",url);
  }
  const toggle = setupStorage(bag, items);
  const visible=selectItems(items,bag);
  const openPassport=mountPassports(items,bag,toggle,visible);
  const shelf = await mountShelf(box, {
    items:visible,
    onPick:openPassport,
    isPicked:bag.has
  });
  shelf.attachMotion(boxShake($(".box-frame")));
  setupGrid(shelf, {
    sample:items.find(item=>item.id===reference?.item),
    pick(item){
      if(reference && !bag.has(item.id))toggle(item);
      openPassport(item,box.querySelector('[data-shelf="'+item.id+'"]'),true);
    }
  });
  if (reference && source==="album") $("#album-open").click();
  const detail=visible.find(it=>it.id===params.get("passport")&&!it.reserved);
  if(detail)openPassport(detail);
  box.setAttribute("aria-busy", "false");
}
openBox().catch(error => {
  console.error(error);
  box.setAttribute("aria-busy","false");
  box.innerHTML = '<p id="shelf-fail">物品没能装进箱子。<button>重新打开</button></p>';
  box.querySelector("button").onclick = () => location.reload();
});
