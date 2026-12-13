// 独立预览的模拟分享。作者头像来自 community-avatars/icons，设计师角色沿用 demo 的 stylists。
const designers = {
  guang: '侧光',
  sen: '野枝',
  fang: '短波'
};

// 以作品图号关联，避免排序或换位改变头像。无译文的作品使用原句。
const voices = {
  D1: ['11', 'fang'],
  D2: ['13', 'sen', 'fr', 'Je tenais trop à cette cassette orange pour la jeter. Avec un zip, elle me sert de porte-monnaie.'],
  D3: ['12', 'fang', 'en', 'I turned my old tennis racket into a desk fan. Even the speed dial is a tennis ball.'],
  D4: ['32', 'fang'],
  D5: ['21', 'sen'],
  D6: ['33', 'sen', 'it', 'Adoro il verde chiaro di questa bottiglia. L’ho messa di lato per farne una piccola serra.'],
  E1: ['23', 'fang'],
  E2: ['22', 'guang'],
  E3: ['32', 'fang'],
  E4: ['12', 'fang', 'en', 'My flat basketball is a handbag now. I can still feel all those little bumps.'],
  E5: ['31', 'sen'],
  E6: ['13', 'sen', 'fr', 'Avec deux cintres en bois, j’ai fait une oie pour mes lunettes. J’adore la courbe de son cou.'],
  F1: ['11', 'fang'],
  F2: ['32', 'fang'],
  F3: ['33', 'sen', 'it', 'Il thermos non teneva più il caldo. Ora è una casetta per gli uccellini da appendere a un ramo.'],
  F4: ['21', 'fang'],
  F5: ['23', 'guang'],
  F6: ['12', 'sen', 'en', 'I made a moss garden in a jar and moved my childhood wind-up robot in.'],
  G1: ['13', 'fang'],
  G2: ['11', 'guang'],
  G3: ['33', 'fang', 'it', 'Ho tolto la corona dalla mia vecchia bici e l’ho montata sul macinacaffè a mano.'],
  G4: ['31', 'fang'],
  G5: ['23', 'guang'],
  G6: ['13', 'sen', 'fr', 'Deux tasses à fleurs pour mes bijoux. J’accroche mes bagues aux anses.'],
  H1: ['32', 'sen'],
  H2: ['21', 'guang'],
  H3: ['22', 'sen'],
  H4: ['31', 'fang'],
  H5: ['13', 'sen', 'fr', 'J’ai fait un petit théâtre avec mon billet de ballet. Ce soir-là, j’étais à la place B12.'],
  H6: ['23', 'sen'],
  I1: ['22', 'fang'],
  I2: ['12', 'fang', 'en', 'I made a bus from a sardine tin. It took ages to find four matching red bottle caps.'],
  I3: ['31', 'sen'],
  I4: ['21', 'sen'],
  I5: ['11', 'sen'],
  I6: ['33', 'fang', 'it', 'Mi piaceva tanto la mucca sul cartone del latte che l’ho lavato e piegato a portamonete.'],
  J1: ['22', 'guang'],
  J2: ['31', 'guang']
};

// 按语意标注可换行的位置。逗号、句号也可换行，原文仍从作品表读取。
const pauseAfter = {
  D1: '很喜欢|调台用的是', D4: '从旧键盘上|给手摇八音盒', D5: '闲着的|有层滤网',
  E1: '牛仔裤|水果的筐|裤兜里', E2: '和灯|做了一个', E3: '自行车的|刹车把手|按下去的手感',
  E5: '旧毛衣和|给卷尺', F1: '已经|声音的|黑胶唱片|挑了黄色的',
  F2: '游戏机|右边的按钮', F4: '手机|一朵|很久的',
  G2: '耳机|调音量的地方|现在可以',
  G4: '翻页钟|旧键盘上的', G5: '红色的|洗菜盆|的时候|能看到',
  H1: '打球穿的|改成了一个|沙发上的', H2: '以前|幻灯片里|拼成了',
  H3: '两块|一枚', H4: '菜谱|厨房里',
  H6: '老房子的|钥匙|彩色的部分|文件夹上',
  I1: '果酱瓶|扣上了|很喜欢', I3: '网球拍|一对一对|挂上去', I4: '一高一矮的|两枝绿萝',
  I5: '条纹袜|那一截', J1: '耳罩之间|纸褶里', J2: '后袋|口袋里'
};

function writeChinese(note, no, text) {
  const breaks = pauseAfter[no] ? new RegExp('(?<=[，。]|' + pauseAfter[no] + ')', 'u') : /(?<=[，。])/u;
  const parts = text.split(breaks).map(phrase => {
    const part = document.createElement('span');
    part.textContent = phrase;
    return part;
  });
  note.replaceChildren(...parts);
  note.closest('.story').style.setProperty('--measure', Math.ceil(text.length / 2) + 1 + 'em');
}

export function showVoice(work) {
  const [, , no, , , original] = work;
  const [face, key, lang = 'zh-CN', text = original] = voices[no];
  const note = document.querySelector('#note');
  note.lang = lang;
  if (lang === 'zh-CN') writeChinese(note, no, text);
  else note.textContent = text;
  document.querySelector('#creator').src = 'faces/b' + face + '.svg';
  document.querySelector('#designer').src = 'faces/' + key + '.svg';
  document.querySelector('#credit').textContent = designers[key];
}
