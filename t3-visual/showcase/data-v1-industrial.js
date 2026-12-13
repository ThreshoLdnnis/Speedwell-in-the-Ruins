// 七件作品的展示数据：材料名、克重来自 workbench/data/material-passports-v2.json（示例数据）
// pin 是材料在渲染图上的位置（百分比，按 1376×768 原图手标），bloom 是「显影」从哪里开始
// old:false 表示新配的功能件，不算进「重新用上的旧物」
window.CASES = [
  {
    id: "fissure", name: "隙光", to: "小夜灯", img: "01-fissure-bloom.jpg", bloom: [48, 19],
    mats: [
      { short: "功放散热片", was: "一台退役功放的散热片", g: 460, pin: [66, 36], old: true },
      { short: "混凝土碎块", was: "工地留下的一块混凝土试块", g: 680, pin: [44, 76], old: true },
      { short: "旧镜片和光纤", was: "旧手机的微距镜片和一段光纤", g: 18, pin: [47.5, 17], old: true },
    ],
  },
  {
    id: "horology", name: "苔钟", to: "桌面钟", img: "02-lichen-horology.jpg", bloom: [53, 40],
    mats: [
      { short: "机械硬盘", was: "一块用坏的电脑机械硬盘", g: 520, pin: [36, 70], old: true },
      { short: "显示器导光板", was: "旧显示器里的导光板", g: 48, pin: [80, 28], old: true },
      { short: "苔藓刻度环和机芯", was: "新配的刻度环和静音机芯", g: 34, pin: [70, 42], old: false },
    ],
  },
  {
    id: "dew", name: "露息", to: "加湿器", img: "03-dew-resonance.jpg", bloom: [50, 44],
    mats: [
      { short: "开裂的陶碗", was: "一只烧裂了的粗陶碗", g: 410, pin: [38, 60], old: true },
      { short: "自行车辐条", was: "旧自行车上拆下的辐条", g: 45, pin: [66, 80], old: true },
      { short: "雾化芯", was: "新配的雾化芯", g: 165, pin: [50, 50], old: false },
    ],
  },
  {
    id: "anemone", name: "风信", to: "香薰机", img: "04-anemone-diffuser.jpg", bloom: [50, 56],
    mats: [
      { short: "电风扇护网", was: "一台坏掉的电风扇的护网", g: 310, pin: [40, 22], old: true },
      { short: "旧冲锋衣面料", was: "一件旧冲锋衣的面料", g: 24, pin: [66, 42], old: true },
      { short: "笔记本风扇和陶片", was: "旧笔记本里的静音风扇和一片素坯陶", g: 82, pin: [50, 58], old: true },
    ],
  },
  {
    id: "shard", name: "星屑", to: "小音箱", img: "05-shard-prism-audio.jpg", bloom: [54, 42],
    mats: [
      { short: "电脑机箱钢板", was: "一台旧电脑机箱的侧板", g: 640, pin: [32, 60], old: true },
      { short: "液晶屏光学膜", was: "一块报废液晶屏里的光学膜", g: 38, pin: [54, 42], old: true },
      { short: "拆机喇叭", was: "拆下来的喇叭和功放板", g: 210, pin: [70, 64], old: true },
    ],
  },
  {
    id: "gantry", name: "芽架", to: "水培灯", img: "06-sprout-gantry.jpg", bloom: [52, 22],
    mats: [
      { short: "打印机导轨", was: "一台退役打印机的光轴和铝型材", g: 540, pin: [36, 46], old: true },
      { short: "玻璃药瓶", was: "一只用完的玻璃药瓶", g: 145, pin: [56, 66], old: true },
      { short: "补光灯环", was: "新配的补光灯环", g: 96, pin: [60, 20], old: false },
    ],
  },
  {
    id: "soundbox", name: "印痕", to: "音乐盒", img: "07-palimpsest-soundbox.jpg", bloom: [50, 35],
    mats: [
      { short: "键盘外壳", was: "一把旧机械键盘的铝外壳", g: 235, pin: [42, 66], old: true },
      { short: "磨旧的键帽", was: "磨得发亮的旧键帽", g: 42, pin: [58, 42], old: true },
      { short: "收音机旋钮", was: "老收音机上的旋钮", g: 98, pin: [64, 30], old: true },
    ],
  },
];
window.reusedGrams = (c) => c.mats.filter((m) => m.old).reduce((s, m) => s + m.g, 0);
window.fmtG = (g) => (g >= 1000 ? `${(g / 1000).toFixed(2).replace(/0$/, "")} 千克` : `${g} 克`);

// 渲染图按 object-fit: cover 放进 w×h 的框里时，原图百分比坐标 → 框内像素
window.coverMap = (w, h, nw = 1376, nh = 768) => {
  const s = Math.max(w / nw, h / nh);
  const ox = (w - nw * s) / 2, oy = (h - nh * s) / 2;
  return { s, ox, oy, pt: ([px, py]) => [ox + (px / 100) * nw * s, oy + (py / 100) * nh * s] };
};
