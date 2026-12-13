// 原片与去底图共用一份物件标识。原来就在箱中的那副耳机仍可直接选。
const photos = ["racket", "headphone", "bear", "scissors", "cap", "ball"];
const albumItems = new Map();
const albumKey = "speedwell.album.v1";
const quiet = matchMedia("(prefers-reduced-motion: reduce)");

export function selectItems(items, bag) {
  let added = [];
  try { added = JSON.parse(sessionStorage.getItem(albumKey) ?? "[]"); } catch {}
  for (const photo of photos) {
    const id = photo === "headphone" ? "stereo" : photo;
    albumItems.set(photo, items.find(item => item.id === id));
  }
  const reserved = new Set(albumItems.values());
  return items.filter(item=>!item.material).map(item=>{
    if (!reserved.has(item)) return item;
    return {...item,reserved:!(bag.has(item.id) || Array.isArray(added) && added.includes(item.id))};
  });
}

function border(seed) {
  // 两遍不重合的墨线，短边和长边的笔触粗细一致。
  function loop(delta) {
    const p = n => (n + Math.sin(++seed*17.2)*delta).toFixed(2);
    return `M${p(13)} ${p(2)} Q${p(41)} ${p(1)} 94 ${p(2)}
      Q98.5 2 98.3 8 Q${p(98)} 43 98.4 93 Q98 98.5 93 98
      Q${p(56)} ${p(99)} 7 98 Q1.3 98.3 1.7 91
      Q${p(1)} 46 1.6 7 Q1.4 1.7 7 1.9 L${p(18)} ${p(1.8)} Z`;
  }
  return `<svg class="ink-edge" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${loop(.5)}"/><path d="${loop(1.06)}"/></svg>`;
}

function impact(box, button) {
  const rect=button.getBoundingClientRect(), bounds=box.getBoundingClientRect();
  const size=Math.min(248,Math.max(142,Math.max(rect.width,rect.height)*1.48));
  const mark=document.createElementNS("http://www.w3.org/2000/svg","svg");
  mark.classList.add("impact");
  mark.setAttribute("viewBox","0 0 200 200");
  mark.setAttribute("aria-hidden","true");
  mark.style.cssText=`width:${size}px;left:${rect.left-bounds.left+rect.width/2}px;top:${rect.top-bounds.top+rect.height/2}px`;
  mark.innerHTML=`<g class="rays">
      <path d="M39 101l-19-4M41 92l-9-6M48 62q-8-9-18-13M51 52l-7-15M92 32l-4-17M105 35l3-10M164 96l16-6M166 106l10 3M154 132l14 9M47 134l-12 10"/>
    </g><path class="gleam" fill="white" d="M151 26q-2 21-17 22 17 2 18 18 1-16 16-19-15-2-17-21Z"/>
    <path class="gleam" d="M26 110q1 10-9 11 9 1 10 11 1-10 10-12-10 0-11-10Z"/>`;
  box.parentElement.append(mark);
  Promise.allSettled(mark.getAnimations({subtree:true}).map(a=>a.finished)).then(()=>mark.remove());
}

export function connectAlbum(room, box, shelf, leaveGrid, {sample,pick}) {
  const add=room.querySelector("#add"), sources=room.querySelector("#sources");
  const dialog=room.querySelector(".album"), grid=room.querySelector(".album-grid");
  const order=room.querySelector("#order");
  const setOpen=open=>{
    sources.inert=!open;
    add.setAttribute("aria-expanded",String(open));
  };
  setOpen(false);
  add.onclick=()=>setOpen(sources.inert);
  room.addEventListener("pointerdown",e=>{ if(!e.target.closest(".box-actions")) setOpen(false); });
  room.addEventListener("keydown",e=>{
    if (e.key==="Escape" && !sources.inert) { setOpen(false); add.focus(); }
  });
  dialog.insertAdjacentHTML("afterbegin",border(19));
  const visible=sample?[sample.id,...photos.filter(id=>id!==sample.id)].slice(0,6):photos;
  if(sample && !photos.includes(sample.id))albumItems.set(sample.id,sample);
  grid.innerHTML=visible.map((id,i)=>`<button data-photo="${id}" aria-label="${albumItems.get(id).name}" style="--tilt:${[-1.8,1.4,-.8,1.2,-1.7,1.5][i]}deg">
    <img src="${photos.includes(id)?'album/'+id+'.webp':sample.src}" alt="">${border(i+1)}</button>`).join("");
  room.querySelector("#album-open").onclick=()=>{setOpen(false);dialog.showModal()};
  dialog.querySelector(".album-close").onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog) dialog.close()};
  dialog.onclose=()=>add.focus({preventScroll:true});
  grid.onclick=async e=>{
    const photo=e.target.closest("[data-photo]");
    if (!photo) return;
    const item=albumItems.get(photo.dataset.photo);
    dialog.close();
    order.disabled=add.disabled=true;
    const wasSorted=leaveGrid();
    if(wasSorted && !quiet.matches) await new Promise(resolve=>setTimeout(resolve,1050));
    if(!room.isConnected) return;
    box.classList.add("dropping");
    try {
      await shelf.drop(item,button=>requestAnimationFrame(()=>impact(box,button)));
      const added = Array.from(box.querySelectorAll("[data-shelf]"), b => b.dataset.shelf)
        .filter(id => id === "stereo" || photos.includes(id) && id !== "headphone");
      try { sessionStorage.setItem(albumKey, JSON.stringify(added)); } catch {}
      if(!quiet.matches) await new Promise(resolve=>setTimeout(resolve,950));
      pick(item);
    } finally {
      box.classList.remove("dropping");
      order.disabled=add.disabled=false;
      add.focus({preventScroll:true});
    }
  };
  order.disabled=add.disabled=false;
}
