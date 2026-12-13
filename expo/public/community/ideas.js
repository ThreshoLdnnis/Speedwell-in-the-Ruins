// 四件主作品复用展览的图号和收藏标识。生活场景图与作者出自 demo/data/ideas.json 的对应 id。
// 短句只描述设计要点，避免把概念图写成实物体验。
import {talk} from './talk.js';

export const people = {
  11: '小狗收音机', 12: '卢师傅今天休息', 13: '罐头梨',
  21: 'wen_314', 22: '蒋禾', 23: '左声道',
  31: '我针呢', 32: '阳台朝北', 33: 'mika.jpg'
};

// @id 与 t3-visual/community-avatars/members.js 一致
export const handles = {
  11: 'puppyradio', 12: 'lu_wb', 13: 'pear.in.a.can',
  21: 'wen_314', 22: 'jh0526', 23: 'mono_441',
  31: 'zhenzhen9', 32: 'balcony_n', 33: 'mika.jpg'
};

const descriptions = {G2:'耳机床头灯', F4:'压花桌钟', J2:'牛仔口袋夜灯', F6:'发条花园'};

const examples = [
  ['G2','light',11,'耳语灯','旧耳机','以前拧它调音量，现在调光。','头梁撑起灯头，一只耳罩朝下出光，另一只留在底部。旋钮下面还需要一块调光模块。','headphone','lamp'],
  ['F4','desk',21,'琥珀屏','旧手机','主板旁边，想留一朵压花。','把旧手机的主板和镜头留在透明夹层里，原来的电池仓让给一块小钟。','phone','clock'],
  ['J2','light',31,'织光匣','旧牛仔裤','灯罩上有个能插照片的后袋。','灯架沿用旧伞骨，外面围一层浅色棉布。把喜欢的那道明线和后袋一起留下。','denim','denim'],
  ['F6','plant',12,'星穹舱','铁皮玩具','机器人身上掉漆的地方也想留着。','保留发条机器人的原貌，脚下铺一小块苔藓。玻璃罩的大小要给发条柄留点位置。','toy','toy'],

  ['ball-hedgehog','desk',33,'网球笔座','网球、铅笔','铅笔太短，放进笔筒就找不到了。','把笔座压到半个网球那么矮。长短不同的铅笔沿着球面散开，一眼就能挑到想用的颜色。'],
  ['bear-denim','play',31,'迷你背带裤','毛绒熊、牛仔裤','给小熊的裤兜也留一道明线。','比照毛绒熊的身量，把裤腿剩下的布做成背带裤。裤脚可以直接借用原来那道卷边。'],
  ['cassette-cards','store',21,'磁带名片盒','录音磁带','名片刚好露一行名字。','两盘磁带面对面竖着，之间留出一叠名片的宽度。选一盘还能看清手写歌名的放在前面。'],
  ['jar-forest','plant',31,'果酱瓶微景','玻璃罐','从玻璃侧面看得见土壤的分层。','用透明的果酱瓶装一小片苔藓，保留原来那只格子盖。细小的叶片贴近玻璃时更容易看清。'],
  ['tshirt-bag','wear',21,'月亮布袋','旧 T 恤','穿不下了，还是喜欢这轮月亮。','月亮和山的图案完整留在袋子正面。把原来的领口当作袋口，肩膀那一段刚好能当提手。'],
  ['cube-lamp','light',33,'魔方台灯','魔方','颜色打乱的时候更好看。','让旧魔方成为灯座的外形，把几块不同的色面留在正面。'],
  ['hanger-photos','desk',21,'衣架相册','衣架、晾衣夹','想换张照片，挪一下夹子就好。','木衣架的横杆正好排开几张照片。一次只挂最近喜欢的几张，换下来也不留胶印。'],
  ['remote-succulent','plant',23,'遥控器小花盆','旧遥控器','沿着原来的按键，排一列多肉。','只用空的遥控器外壳。想沿着数字键原来的位置排一列小盆，让方格的轮廓留在外面。'],
  ['key-chime','desk',13,'钥匙风铃','旧钥匙、木勺','每把钥匙的声音会一样吗？','长短不一的旧钥匙垂在木勺下。留些间距，让它们在有风时偶尔相碰。'],
  ['book-lamp','light',11,'翻页灯','旧书','想把灯藏在书页的褶里。','旧书摊开时，纸页像扇面一样展开。光从折缝里透出，书上的文字还能看清。'],
  ['umbrella-bag','wear',23,'雨伞束口袋','旧雨伞','收伞的搭扣还能接着用。','把伞面原来的拼缝留在袋子正面，收伞用的搭扣正好用来束住折好的包。'],
  ['milk-bird','play',22,'纸盒鸟屋','牛奶盒','牛奶盒尖尖的顶，正好是屋顶。','把纸盒当成小屋模型，屋顶保留包装的折角。正面的窗台留给一只小鸟摆件。'],
  ['pencil-frame','desk',33,'铅笔相框','彩色铅笔','长短不齐的铅笔头围一圈。','让短铅笔沿相框四边排开，露出不同颜色的笔芯。中间留给一张风景照。'],
  ['sock-fish','play',32,'条纹小鱼','针织袜、纽扣','这次落单的袜子不用等另一只了。','袜口的罗纹用来做鱼尾，条纹自然落在鱼身上。眼睛可以用一颗旧纽扣。'],
  ['disk-pencils','store',21,'软盘笔筒','软盘','把金属滑片留在外面。','几张同样大的软盘围成方形笔筒，银色滑片朝上，边角的小孔正好用来连接。'],
  ['button-tree','desk',32,'纽扣树','纽扣','大衣扣和衬衫扣能长在一棵树上。','把收集的纽扣按大小排成树冠，缝线藏在扣眼里，每颗扣子原来的纹理都看得见。'],
  ['flask-flower','plant',22,'一枝花瓶','旧保温壶','壶口窄，只插一枝就够了。','利用保温壶细长的瓶颈，让花枝稍微向一边倾斜。瓶身旧的颜色和划痕可以保留。'],
  ['key-necklace','wear',31,'老钥匙吊坠','旧钥匙','还想留住这把钥匙原来的颜色。','选一把已经停用的小钥匙当吊坠，绳子穿过钥匙环，保留黄铜原来的深浅变化。'],
  ['ruler-star','desk',33,'折尺星星','木折尺','五角星的边上还看得见刻度。','顺着木折尺原来的关节排出五角星。尺面朝外，转角处露出原来的金属铆钉。'],
  ['album-trip','store',23,'旅行纪念盒','老相盒','这把旧钥匙正好能放进来。','旧相盒的浅格子里铺层绒布，钥匙和小物件并排放好，旁边留给一张旅行手记。']
];

// 作品用到的旧物，对应百宝箱的目录 id。箱子里没有的材料（牛奶盒、纽扣等）不列。
export const objects = {
  headphone:'旧耳机', key:'老钥匙', denim:'旧牛仔裤', toy:'铁皮机器人', pencil:'双色铅笔', phone:'旧手机',
  cube:'魔方', cassette:'白磁带', bear:'毛绒熊', hanger:'衣架', remote:'遥控器', flask:'保温壶', ball:'网球',
  book:'硬皮本', disk:'软盘', ruler:'木折尺', album:'老相盒', sock:'针织袜', spoon:'木勺'
};

const made = {
  G2:['headphone'], F4:['phone'], J2:['denim'], F6:['toy'],
  'ball-hedgehog':['ball','pencil'], 'bear-denim':['bear','denim'], 'cassette-cards':['cassette'],
  'cube-lamp':['cube'], 'hanger-photos':['hanger'], 'remote-succulent':['remote'], 'key-chime':['key','spoon'],
  'book-lamp':['book'], 'pencil-frame':['pencil'], 'sock-fish':['sock'], 'disk-pencils':['disk'],
  'flask-flower':['flask'], 'key-necklace':['key'], 'ruler-star':['ruler'], 'album-trip':['album']
};

// 频道。前六个默认关注，排在页面顶部；cover 是圆圈里的封面。
const has = (...ids) => p => p.uses.some(id => ids.includes(id));
const byType = type => p => p.type === type;
export const channels = [
  {id:'light', name:'旧物改灯', cover:'cube-lamp', match:byType('light'), followed:true},
  {id:'plant', name:'窗台花草', cover:'jar-forest', match:byType('plant'), followed:true},
  {id:'key', name:'钥匙收留处', cover:'key-necklace', match:has('key'), followed:true},
  {id:'play', name:'玩具修理铺', cover:'sock-fish', match:byType('play'), followed:true},
  {id:'denim', name:'牛仔裤再生', cover:'bear-denim', match:has('denim'), followed:true},
  {id:'desk', name:'桌上小物', cover:'button-tree', match:byType('desk'), followed:true},
  {id:'store', name:'旧物收纳', cover:'disk-pencils', match:byType('store')},
  {id:'wear', name:'背出门', cover:'umbrella-bag', match:byType('wear')},
  {id:'pencil', name:'铅笔头', cover:'pencil-frame', match:has('pencil')},
  {id:'book', name:'旧书新用', cover:'book-lamp', match:has('book','album')}
];

// 图片原始高度，宽度都是 640。页面按它留位，加载时不跳动。
const heights = {
  'album-trip':480, 'book-lamp':480, 'hanger-photos':480, 'pencil-frame':480, 'remote-succulent':480, 'sock-fish':480,
  'ball-hedgehog':640, 'cassette-cards':640, 'disk-pencils':640, 'key-necklace':640, 'ruler-star':640
};

// 四件能拆开看的作品隔几条出现一次，和生活照片穿插着看。
const order = ['G2','key-chime','cube-lamp','F6','bear-denim','flask-flower','ball-hedgehog','J2','cassette-cards','book-lamp',
  'milk-bird','F4','remote-succulent','tshirt-bag','ruler-star','hanger-photos'];
const place = id => (order.indexOf(id) + 1) || Infinity;

export const posts = examples.map(([id, type, person, title, material, quote, story, item, model]) => ({
  id, type, title, material, quote, story, item, model,
  uses: made[id] ?? [], height: model ? 640 : heights[id] ?? 854,
  designer: talk[id][0], stars: talk[id][1], comments: talk[id][2],
  author: people[person], handle: '@' + handles[person], description: descriptions[id],
  face: '/designers/icons/b' + person + '.svg',
  src: model ? '/gallery/art/' + id + '.webp' : 'ideas/' + id + '.webp'
})).sort((a, b) => place(a.id) - place(b.id) || 0);
