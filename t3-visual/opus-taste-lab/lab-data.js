// opus-taste-lab 自用数据。零件文案、坐标、旧物/补料划分抄自 ../showcase/data.js（12/12 版），
// 复制一份是为了不受 showcase 后续改动影响。图片直接引用 ../showcase/cases/。
//
// pin：零件在原图（1200×670）上的位置，百分比。old:true = 用户自己的旧物，old:false = 平台补料。
// glyph：「原来」阶段用的单线示意图（viewBox 0 0 400 260），anchor 是零件在示意图上的位置。
// estG：整件旧物按同类物品常见重量估算的克数，不是称重。要改数字只改这里。
window.LAB = {
  imgBase: "../showcase/cases/",
  estNote: "按同类物品常见重量估算，不是称重；正式版由用户称重录入",
  cases: [
    {
      id: "murmur", no: "01", name: "耳语灯", to: "床头灯", item: "旧耳机", img: "murmur-lamp.jpg", bloom: [43, 30],
      prompt: "把这副旧耳机，改成一盏床头灯", estG: 250,
      mats: [
        { short: "耳罩", was: "放音乐", now: "亮灯", pin: [43, 31], old: true, anchor: [89, 201] },
        { short: "金属头梁", was: "架在头上", now: "撑起灯头", pin: [68, 32], old: true, anchor: [200, 24] },
        { short: "音量旋钮", was: "调音量", now: "调亮度", pin: [52, 64], old: true, anchor: [336, 213] },
        { short: "水磨石底座", now: "压住灯，不倒", pin: [44, 85], old: false },
      ],
      exploded: {
        img: "murmur-clean-apart-crop.png", whole: "murmur-clean-whole-crop.png", w: 880, h: 936,
        mats: [
          { short: "耳罩", was: "放音乐", now: "亮灯", pin: [28.4, 18], old: true },
          { short: "金属头梁", was: "架在头上", now: "撑起灯头", pin: [77.6, 36], old: true },
          { short: "音量旋钮", was: "调音量", now: "调亮度", pin: [36.9, 52], old: true },
          { short: "水磨石底座", now: "压住灯，不倒", pin: [36, 85], old: false },
        ],
      },
      // 正视工程线稿：中轴点划线、双线头梁 + 衬垫缝线、滑杆 + 铰链 + 叉架、耳罩外壳厚边 + 耳垫、右侧滚花音量旋钮和旋向箭头
      glyph:
        '<path d="M200 6 V254" stroke="#9AA0A7" stroke-dasharray="10 3 2 3"/>' +
        '<path d="M58 156 V246 M54 156 H62 M54 246 H62" stroke="#9AA0A7"/>' +
        '<path d="M92 122 C92 44 146 18 200 18 C254 18 308 44 308 122"/><path d="M104 122 C104 56 152 30 200 30 C248 30 296 56 296 122"/>' +
        '<path d="M92 122 H104 M296 122 H308"/>' +
        '<path d="M148 48 C168 38 186 35 200 35 C214 35 232 38 252 48" stroke-dasharray="3 4"/>' +
        '<path d="M95 122 V136 M101 122 V136 M299 122 V136 M305 122 V136"/>' +
        '<circle cx="98" cy="141" r="5"/><circle cx="98" cy="141" r="1.6"/><circle cx="302" cy="141" r="5"/><circle cx="302" cy="141" r="1.6"/>' +
        '<path d="M78 158 V151 Q78 147 82 147 H114 Q118 147 118 151 V158"/><path d="M282 158 V151 Q282 147 286 147 H318 Q322 147 322 151 V158"/>' +
        '<rect x="72" y="156" width="34" height="90" rx="14"/><rect x="78" y="162" width="22" height="78" rx="9"/>' +
        '<rect x="106" y="162" width="18" height="78" rx="8"/><path d="M115 170 V232" stroke-dasharray="2 3"/>' +
        '<rect x="294" y="156" width="34" height="90" rx="14"/><rect x="300" y="162" width="22" height="78" rx="9"/>' +
        '<rect x="276" y="162" width="18" height="78" rx="8"/><path d="M285 170 V232" stroke-dasharray="2 3"/>' +
        '<rect x="328" y="192" width="16" height="42" rx="3"/>' +
        '<path d="M331 198 H341 M331 203 H341 M331 208 H341 M331 213 H341 M331 218 H341 M331 223 H341 M331 228 H341"/>' +
        '<path d="M352 196 A24 24 0 0 1 352 230" stroke="#60666D"/><path d="M357.8 228.4 L352 230 L353.6 224.2" stroke="#60666D"/>',
    },
    {
      id: "amber", no: "02", name: "琥珀屏", to: "桌面钟", item: "旧手机", img: "amber-keepsake.jpg", bloom: [66, 42],
      prompt: "我的第一台手机，想留着又怕电池鼓包", estG: 180,
      mats: [
        { short: "主板和镜头", was: "在手机里", now: "原样展出", pin: [40, 45], old: true, anchor: [176, 58] },
        { short: "电池仓", was: "装电池", now: "是一块时钟屏", pin: [54, 50], old: true, anchor: [200, 160] },
        { short: "婆婆纳压花", now: "封在玻璃里", pin: [66, 43], old: false },
      ],
      glyph:
        '<rect x="140" y="18" width="120" height="226" rx="20"/>' +
        '<circle cx="176" cy="58" r="14"/><circle cx="176" cy="58" r="6"/><circle cx="206" cy="52" r="4"/>' +
        '<rect x="158" y="104" width="84" height="112" rx="6" stroke-dasharray="3 4"/>' +
        '<path d="M186 104 v-8 h28 v8"/><path d="M262 70 v26"/>',
    },
    {
      id: "woven", no: "03", name: "织光匣", to: "小夜灯", item: "旧牛仔裤", img: "woven-lantern.jpg", bloom: [77, 22],
      prompt: "穿不下的牛仔裤，舍不得扔", estG: 600,
      mats: [
        { short: "牛仔裤后袋", was: "装钥匙", now: "插一张照片", pin: [59, 24], old: true, anchor: [244, 82] },
        { short: "旧棉布", was: "是衣服", now: "透出暖光", pin: [73, 45], old: true, anchor: [166, 176] },
        { short: "伞骨灯架", now: "抽绳一拉就能拆洗", pin: [43, 64], old: false },
      ],
      glyph:
        '<path d="M130 22 H270 L292 244 H220 L200 108 L180 244 H108 Z"/>' +
        '<path d="M130 40 H270"/><path d="M200 40 V108"/>' +
        '<path d="M222 60 H266 L264 96 L244 106 L224 96 Z"/><path d="M226 66 H262" stroke-dasharray="2 3"/>' +
        '<path d="M140 60 C148 72 164 72 172 60"/>',
    },
    {
      id: "toy", no: "04", name: "星穹舱", to: "微景球", item: "旧玩具", img: "toy-terrarium.jpg", bloom: [55, 52],
      prompt: "小时候的铁皮机器人，漆都掉了", estG: 200,
      mats: [
        { short: "铁皮机器人", was: "在抽屉里积灰", now: "住进苔藓里", pin: [51, 44], old: true, anchor: [200, 130] },
        { short: "玻璃罩", now: "回收药瓶做的", pin: [38, 38], old: false },
        { short: "水磨石底座", now: "回收瓶盖压的", pin: [50, 84], old: false },
      ],
      glyph:
        '<path d="M200 18 V40"/><circle cx="200" cy="14" r="5"/>' +
        '<rect x="164" y="40" width="72" height="56" rx="6"/><circle cx="184" cy="64" r="7"/><circle cx="216" cy="64" r="7"/><path d="M182 82 H218" stroke-dasharray="3 3"/>' +
        '<rect x="152" y="104" width="96" height="86" rx="8"/><rect x="172" y="120" width="56" height="34" rx="3"/>' +
        '<path d="M152 120 L120 168"/><path d="M248 120 L280 168"/>' +
        '<rect x="164" y="190" width="26" height="50"/><rect x="210" y="190" width="26" height="50"/>',
    },
  ],
};
window.LAB.kept = (c) => c.mats.filter((m) => m.old).length;
// 中文按意群断行：在逗号、顿号、句号后切块，每块不折行，块与块之间才允许换行，
// 避免「灯」「倒」单字掉行、「一盏」「舍不得」被劈开。配合 CSS .nw{white-space:nowrap}。
window.LAB.nw = (s) => String(s).split(/(?<=[，、。；：])/).map((x) => '<span class="nw">' + x + "</span>").join("<wbr>");
