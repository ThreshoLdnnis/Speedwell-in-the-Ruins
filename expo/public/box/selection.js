// 工作台与箱子只交换本页的目录项。返回时按 ID 对照目录重取名称和图片。
export const bagKey = "speedwell.bag.v1";
export function makeBag(items, storage) {
  const choices = new Map(items.map(({id, name, src}) => [id, {id, name, src}]));
  const selected = new Set();
  let saved = true;
  const session = () => storage ?? window.sessionStorage;
  const list = () => Array.from(selected, id => choices.get(id));
  function restore() {
    if (!saved) return;
    try {
      const data = JSON.parse(session().getItem(bagKey) ?? "[]");
      if (!Array.isArray(data)) return;
      selected.clear();
      for (const item of data) if (choices.has(item?.id)) selected.add(item.id);
    } catch {
      // 无痕模式或无效的旧存档不影响挑选。
    }
  }
  function save() {
    try {
      session().setItem(bagKey, JSON.stringify(list()));
      saved = true;
    } catch {
      saved = false;
    }
  }
  function toggle(id) {
    if (!choices.has(id)) return;
    if (!selected.delete(id)) selected.add(id);
    save();
  }
  restore();
  return {list, has: id => selected.has(id), toggle, save, restore, get saved() { return saved; }};
}

// 沿用原货架的等高层板、按实际宽度排布的方式。四个主物件按固定次序摆在各层起点。
export function shelfLayout(items, width, height) {
  const rows = width < 560 ? 5 : 4;
  const pitch = (height - 10) / rows;
  const gap = Math.min(16, width * .015);
  const layers = Array.from({length:rows}, () => ({span:0, items:[]}));
  const featured = ["headphone", "phone", "denim", "toy"];
  const priority = id => (featured.indexOf(id)+1) || Infinity;
  const pieces = items.map(item => {
    const scale = Math.min(1.1, pitch*.75/item.h, width*.15/item.w);
    return {...item, scale, span:item.w*scale+gap};
  }).sort((a,b)=>priority(a.id)-priority(b.id) || b.span-a.span);
  for (const piece of pieces) {
    const layer = layers.reduce((best,l) => l.span < best.span ? l : best);
    layer.items.push(piece);
    layer.span += piece.span;
  }
  const placed = [];
  layers.forEach((layer, row) => {
    if (!layer.items.length) return;
    const bottom = 5+pitch*(row+1);
    const reduce = Math.min(1, (width-34)/(layer.span-gap));
    const spacing = (width-30-(layer.span-layer.items.length*gap)*reduce)/(layer.items.length+1);
    let x = 15+spacing;
    for (const item of layer.items) {
      const scale = item.scale*reduce;
      placed.push({...item, row, x, y:bottom-item.h*scale-1, scale});
      x += item.w*scale+spacing;
    }
  });
  return {rows, placed};
}
