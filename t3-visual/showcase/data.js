// 四件大众共创作品，来自 reference/婆婆纳案例.html（12/12 Yibo 定为演示用案例）
// 图在 cases/，都是 1200×670。pin 是零件在原图上的位置（百分比，手标），bloom 是「显影」从哪里开始。
// old:true 是用户自己的旧物里留下来的部分，old:false 是平台补的料。
window.CASES = [
  {
    id: "murmur", name: "耳语灯", to: "床头灯", item: "旧耳机", img: "murmur-lamp.jpg", bloom: [43, 30],
    prompt: "把这副旧耳机，改成一盏床头灯",
    mats: [
      { short: "耳罩", was: "放音乐", now: "亮灯", pin: [43, 31], old: true },
      { short: "金属头梁", was: "架在头上", now: "撑起灯头", pin: [68, 32], old: true },
      { short: "音量旋钮", was: "调音量", now: "调亮度", pin: [52, 64], old: true },
      { short: "水磨石底座", now: "压住灯，不倒", pin: [44, 85], old: false },
    ],
    // 爆炸图：Codex gpt-6.2-astra 生成，干净的棚拍底色（#EFF2F8），原图 1664×936，两张按同一区域裁成 880×936（x 从 432 起）；whole 是同一底色的组装图
    // 第一版放在房间里的爆炸图留档：murmur-lamp-exploded-astra.png / -neon.png / murmur-lamp-exploded.png
    exploded: {
      img: "murmur-clean-apart-crop.png", whole: "murmur-clean-whole-crop.png", w: 880, h: 936, bg: "#EFF2F8",
      mats: [
        { short: "耳罩", was: "放音乐", now: "亮灯", pin: [28.4, 18], old: true },
        { short: "音量旋钮", was: "调音量", now: "调亮度", pin: [36.9, 52], old: true },
        { short: "金属头梁", was: "架在头上", now: "撑起灯头", pin: [77.6, 36], old: true },
        { short: "水磨石底座", now: "压住灯，不倒", pin: [36, 85], old: false },
      ],
    },
  },
  {
    id: "amber", name: "琥珀屏", to: "桌面钟", item: "旧手机", img: "amber-keepsake.jpg", bloom: [66, 42],
    prompt: "我的第一台手机，想留着又怕电池鼓包",
    mats: [
      { short: "主板和镜头", was: "在手机里", now: "原样展出", pin: [40, 45], old: true },
      { short: "电池仓", was: "装电池", now: "是一块时钟屏", pin: [54, 50], old: true },
      { short: "婆婆纳压花", now: "封在玻璃里", pin: [66, 43], old: false },
    ],
  },
  {
    id: "woven", name: "织光匣", to: "小夜灯", item: "旧牛仔裤", img: "woven-lantern.jpg", bloom: [77, 22],
    prompt: "穿不下的牛仔裤，舍不得扔",
    mats: [
      { short: "牛仔裤后袋", was: "装钥匙", now: "插一张照片", pin: [59, 24], old: true },
      { short: "旧棉布", was: "是衣服", now: "透出暖光", pin: [73, 45], old: true },
      { short: "伞骨灯架", now: "抽绳一拉就能拆洗", pin: [43, 64], old: false },
    ],
  },
  {
    id: "toy", name: "星穹舱", to: "微景球", item: "旧玩具", img: "toy-terrarium.jpg", bloom: [55, 52],
    prompt: "小时候的铁皮机器人，漆都掉了",
    mats: [
      { short: "铁皮机器人", was: "在抽屉里积灰", now: "住进苔藓里", pin: [51, 44], old: true },
      { short: "玻璃罩", now: "回收药瓶做的", pin: [38, 38], old: false },
      { short: "水磨石底座", now: "回收瓶盖压的", pin: [50, 84], old: false },
    ],
  },
];
window.keptCount = (c) => c.mats.filter((m) => m.old).length;

// 渲染图按 object-fit: cover 放进 w×h 的框里时，原图百分比坐标 → 框内像素
window.coverMap = (w, h, nw = 1200, nh = 670) => {
  const s = Math.max(w / nw, h / nh);
  const ox = (w - nw * s) / 2, oy = (h - nh * s) / 2;
  return { s, ox, oy, pt: ([px, py]) => [ox + (px / 100) * nw * s, oy + (py / 100) * nh * s] };
};
