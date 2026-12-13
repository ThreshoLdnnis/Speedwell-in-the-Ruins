// 展览的说明。作者头像来自 community-avatars/icons，设计师角色沿用 demo 的 stylists。
const designers = {
  guang: 'Nora',
  sen: 'Iris',
  fang: 'Miles'
};

// 以作品图号关联，避免排序或换位改变头像。无译文的作品使用原句。
const voices = {
  D1: ['11', 'fang'],
  D2: ['13', 'sen', 'fr', "J’adorais voir les bobines à travers la coque orange. Je les ai gardées pour mon porte-monnaie."],
  D3: ['12', 'fang', 'en', "I tried a few different knobs on my racket fan. Then I found this tiny tennis ball."],
  D4: ['32', 'fang'],
  D5: ['21', 'sen'],
  D6: ['33', 'sen', 'it', "Mi piaceva troppo il verde della bottiglia per buttarla. Ne ho fatto una serra per le mie felci."],
  E1: ['23', 'fang'],
  E2: ['22', 'guang'],
  E3: ['32', 'fang'],
  E4: ['12', 'fang', 'en', "I kept patching this ball and it kept going flat. The leather was fine, so I made myself a bag."],
  E5: ['31', 'sen'],
  E6: ['13', 'sen', 'fr', "Le crochet du cintre me faisait penser au cou d’une oie. J’en ai fait un porte-lunettes."],
  F1: ['11', 'fang'],
  F2: ['32', 'fang'],
  F3: ['33', 'sen', 'it', "Ho fatto una casetta per gli uccelli col mio vecchio thermos. Per appenderla ho usato il manico."],
  F4: ['21', 'fang'],
  F5: ['23', 'guang'],
  F6: ['12', 'sen', 'en', "My little robot’s spring is stuck. I left the chipped paint alone and made it a tiny garden."],
  G1: ['13', 'fang'],
  G2: ['11', 'guang'],
  G3: ['33', 'fang', 'it', "Un amico mi ha dato la corona della sua vecchia bici. L’ho montata sul mio macinacaffè a mano."],
  G4: ['31', 'fang'],
  G5: ['23', 'guang'],
  G6: ['13', 'sen', 'fr', "Je mettais tous mes bijoux dans ces tasses. Depuis, j’ai pris l’habitude d’accrocher mes bagues aux anses."],
  H1: ['32', 'sen'],
  H2: ['21', 'guang'],
  H3: ['22', 'sen'],
  H4: ['31', 'fang'],
  H5: ['13', 'sen', 'fr', "J’ai refait la scène de mémoire en pliant mon billet. À gauche, on voit encore ma place, B12."],
  H6: ['23', 'sen'],
  I1: ['22', 'fang'],
  I2: ['12', 'fang', 'en', "I finally found four matching red caps for my sardine tin bus. I left the pull tab on the roof."],
  I3: ['31', 'sen'],
  I4: ['21', 'sen'],
  I5: ['11', 'sen'],
  I6: ['33', 'fang', 'it', "Ho fatto diverse prove con la carta per far stare la mucca sul davanti del portamonete."],
  J1: ['22', 'guang'],
  J2: ['31', 'guang']
};

export function showVoice(work) {
  const [, , no, , , original] = work;
  const [face, key, lang = 'zh-CN', text = original] = voices[no];
  const note = document.querySelector('#note');
  note.lang = lang;
  note.textContent = text;
  document.querySelector('#creator').src = 'faces/b' + face + '.svg';
  document.querySelector('#designer').src = 'faces/' + key + '.svg';
  document.querySelector('#credit').textContent = designers[key];
}
