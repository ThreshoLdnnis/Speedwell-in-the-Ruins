// 项目卡片状态原型：状态、三套文案、手绘占位图标（婆婆纳长大）
// 图标是手写 SVG 占位，定方向后换成 Gemini 出的喜茶式涂鸦。

const INK = "#141414";
const BLUE = "#2448D8";

const ground = `<path d="M7 41c6-1.2 12 .6 18-.4s11-.2 16 .6"/>`;
const seed = (x = 24, y = 35) => `<path d="M${x - 4.5} ${y}c-.3-4.6 4.4-6.8 7.6-4.2 2.6 2.2 1.8 7.4-2.6 8-3 .4-4.9-1.4-5-3.8z"/>`;
const stem = (top) => `<path d="M24 41c.4-5-.6-${41 - top - 8} .2-${41 - top}"/>`;
const leafL = (y) => `<path d="M24 ${y}c-4.6-.4-7.4-3.2-7-6.6 3.8 0 6.6 2.6 7 6.6z"/>`;
const leafR = (y) => `<path d="M24.2 ${y}c4.4-.8 7-3.8 6.4-7-3.6.2-6.4 3-6.4 7z"/>`;

const ICON_BODY = {
  thinking: `${ground}${seed()}<path d="M20.5 15.5c.2-4.6 8.4-5 8.6-.6.1 2.8-3.6 3.4-4 6.6"/><circle cx="25" cy="25.2" r=".9" fill="${INK}"/>`,
  settled: `${ground}${seed()}<path d="M24.6 30.8l-1.4 2.6 1.8 2.2-.8 2"/><path d="M15 22l-2.6-2.4M33 22l2.6-2.4M24 18.5V15"/>`,
  missing: `${ground}<path d="M22 41c.3-3 0-6 .3-9.5"/><path d="M22.3 34.5c-3.6-.2-5.6-2.4-5.4-5.2 3 0 5.2 2 5.4 5.2z"/><path d="M36 12.5c-2.6 4-4.4 6.6-4.4 9 0 2.6 2 4.2 4.4 4.2s4.4-1.6 4.4-4.2c0-2.4-1.8-5-4.4-9z" stroke-dasharray="2.4 2.6"/>`,
  making: `${ground}<path d="M24 41c.4-6-.6-12 .2-20"/>${leafL(31)}${leafR(27)}<path d="M33.5 12.5l4.5 4.5M36 11l-5 5 3 3 5-5"/>`,
  ship: `<path d="M8.5 29.5h31l-5.5 7.5H14.5z"/><path d="M24 29c-.8-7.4 1.6-13.6 8.6-16.4 1 7.6-2.6 13.6-8.6 16.4z"/><path d="M24 29V14"/><path d="M6 42c3-2 5 1.6 8 0s5 1.6 8 0 5 1.6 8 0 5 1.6 8 0"/>`,
  price: `<path d="M14 9.5h18.5l3 3.2V39H14z"/><path d="M32.5 9.5v3.2h3"/><path d="M19.5 17l5 5.6 5-5.6M24.5 22.6V32M20.5 25.5h8M20.5 28.8h8"/><path d="M38 32c3 .2 4.6 1.6 4.6 3.4"/><ellipse cx="40.5" cy="38" rx="3" ry="2.2"/><path d="M39 35.6c-.6-1.6.2-2.6 1.4-2.4M42 35.6c.6-1.4 1.8-1.6 2.4-.6"/>`,
  workshop: `${ground}<path d="M31 41c.4-9-.4-18 .2-29"/><path d="M31 24c3.8-.6 6-3.4 5.4-6.4-3.2.2-5.4 2.8-5.4 6.4z"/><path d="M31 33c-3.8-.4-6.2-3-5.8-6 3.2 0 5.6 2.4 5.8 6z"/><path d="M11 41.5l6.5-29M18.5 41.5l6.5-29M12.3 35.5h7M13.6 29.5h7M15 23.5h7M16.3 17.5h7"/>`,
  home: `<path d="M8 17c3.4-3.6 7.4-3.6 10.6.2 3.2-3.8 7.2-3.8 10.6-.2"/><path d="M18.6 17.4c0 4 .2 7 0 10"/><path d="M18.6 27.4c-3.2 0-4.6 2.6-4 5.2.8 3 5.4 3.4 7 .6 1.4-2.6-.2-5.8-3-5.8z"/><path d="M35 22h7M34 27.5h5"/><path d="M6 41c6-1 12 .6 18-.4s11-.2 18 .6"/>`,
  done: `${ground}<path d="M24 41c.4-5-.4-10 0-16"/>${leafL(36)}${leafR(33)}
    <ellipse cx="24" cy="12.6" rx="4" ry="4.6" fill="${BLUE}"/><ellipse cx="16.8" cy="18.4" rx="4.6" ry="4" fill="${BLUE}"/><ellipse cx="31.2" cy="18.4" rx="4.6" ry="4" fill="${BLUE}"/><ellipse cx="24" cy="23.6" rx="3" ry="3.2" fill="${BLUE}"/><circle cx="24" cy="18.4" r="1.8" fill="#fff"/>`,
  rest: `${ground}${seed(24, 36)}<path d="M13.5 37.5c2.6-6.6 13.4-9.4 21-3.4-5 .6-10.4 1.2-15.4 3.2-1.8.6-3.6.6-5.6.2z"/><path d="M31 11.5h6.5l-6.5 7h6.5M39.5 21.5h4l-4 4.4h4"/>`,
};

function icon(key, size = 40) {
  return `<svg class="ic" viewBox="0 0 48 48" width="${size}" height="${size}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_BODY[key]}</svg>`;
}

// who：you 轮到你 / shop 工坊在做 / done 做好了 / rest 先放着
const STATES = {
  thinking: { name: "设计中",   play: "还在想",       who: "you",  detail: "和设计师聊到第 2 版", sentence: "还在和设计师商量，它能变成什么。" },
  settled:  { name: "已定稿",   play: "定下来了",     who: "you",  detail: "选自己做还是请工坊做", sentence: "这一版定下来了，自己做还是请工坊做？" },
  missing:  { name: "待补材料", play: "还缺点材料",   who: "you",  detail: "还差 2 样材料",        sentence: "还差一卷麻绳和两颗螺丝。" },
  making:   { name: "动手中",   play: "正在动手做",   who: "you",  detail: "做到第 3 / 6 步",      sentence: "做完第 3 步了，还剩 3 步。" },
  ship:     { name: "待寄出",   play: "等你寄出旧物", who: "you",  detail: "一共 3 件",            sentence: "把 3 件旧物打包，寄给工坊吧。" },
  price:    { name: "待确认价格", play: "工坊报价了", who: "you",  detail: "168 元，同意就开工",   sentence: "工坊报价 168 元，你同意就开工。" },
  workshop: { name: "制作中",   play: "工坊在做了",   who: "shop", detail: "大约还要 5 天",        sentence: "工坊正在做，大约还要 5 天。" },
  home:     { name: "寄回中",   play: "在回家路上",   who: "shop", detail: "大约 2 天到",          sentence: "已经寄出了，大约 2 天到你家。" },
  done:     { name: "已做好",   play: "做好啦",       who: "done", detail: "1.2 kg 旧物重新用上了", sentence: "1.2 kg 旧物重新用上了。" },
  rest:     { name: "先放一放", play: "歇一会儿",     who: "rest", detail: "停在第 3 步",          sentence: "停在第 3 步，想做了随时接着做。" },
};

const LINES = {
  draft: ["thinking", "settled"],
  diy: ["settled", "missing", "making", "done"],
  shop: ["settled", "ship", "price", "workshop", "home", "done"],
};

// 每个状态所在的那条线；先放一放挂在自己做那条线上，停在「动手中」
const LINE_OF = {
  thinking: "draft", settled: "diy", missing: "diy", making: "diy", rest: "diy",
  ship: "shop", price: "shop", workshop: "shop", home: "shop", done: "shop",
};
const POS_OF = { rest: "making" };

const WORKS = [
  { title: "小夜灯", img: "01-fissure-bloom.jpg" },
  { title: "桌面钟", img: "02-lichen-horology.jpg" },
  { title: "加湿器", img: "03-dew-resonance.jpg" },
  { title: "香薰机", img: "04-anemone-diffuser.jpg" },
  { title: "小音箱", img: "05-shard-prism-audio.jpg" },
  { title: "水培灯", img: "06-sprout-gantry.jpg" },
  { title: "音乐盒", img: "07-palimpsest-soundbox.jpg" },
];

const ORDER = ["thinking", "settled", "missing", "making", "rest", "ship", "price", "workshop", "home", "done"];
