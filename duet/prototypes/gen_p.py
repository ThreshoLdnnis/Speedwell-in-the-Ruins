import re
B='/_blob/'
IMG=dict(murmur='ca1fcf0442f87f3afb601dd690d8eda8',amber='3e9d8213ae03d9a20b73ed3e208c465e',woven='b2dabb38877f375b9057934d2aee8928',toy='3fe7c67e54abe649d9aaab08e6e79b9b',murmurW='b023544d5cb6ad3c67327f4fc7c4eb3d',murmurA='f26fc98c249d7a7061f9ce4be30c8f4b',amberW='774892259e0e5d1b1acd06d7ebf8cba5',amberA='cfe440459303838c14bfb30fea91d7a0',toyW='08d762a92033a22f8f92e77ee7e76628',toyA='c808499e34b17dafaf35f5a95fb216af',wovenA='aa062df5bed6524318a209888a5f4612')
I={k:B+v for k,v in IMG.items()}

NOISE=("url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>"
 "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/>"
 "<feColorMatrix values='0 0 0 0 .35 0 0 0 0 .31 0 0 0 0 .25 0 0 0 .09 0'/></filter>"
 "<rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")")
FIBER=("url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320' fill='none' stroke='%23a89f8c' stroke-opacity='.22' stroke-width='.6'>"
 "<path d='M12 40c18-6 30 4 46-2'/><path d='M140 22c10 8 24 6 34 14'/><path d='M230 90c-14 4-20 18-36 16'/><path d='M60 180c12-10 26-8 38-16'/>"
 "<path d='M250 220c8 10 22 12 30 22'/><path d='M120 270c-16-2-24 10-40 8'/><path d='M20 250c6-12 18-14 22-26'/><path d='M190 150c14 2 22-8 36-4'/></svg>\")")
LINEN=("repeating-linear-gradient(0deg,rgba(90,78,60,.045) 0 1px,transparent 1px 3px),"
 "repeating-linear-gradient(90deg,rgba(90,78,60,.04) 0 1px,transparent 1px 4px)")

def flower(fill,size=28,center='#fff',stroke=None,sw=1.2):
  st=f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ''
  return (f'<svg viewBox="0 0 48 48" width="{size}" height="{size}"><g style="fill:var(--acc)"{st}>'
   '<ellipse cx="24" cy="14.5" rx="6.6" ry="8.4"/><ellipse cx="14.2" cy="24.6" rx="8.2" ry="6.6"/>'
   '<ellipse cx="33.8" cy="24.6" rx="8.2" ry="6.6"/><ellipse cx="24" cy="33.6" rx="4.6" ry="5.8"/></g>'
   f'<circle cx="24" cy="24" r="2.6" fill="{center}"/></svg>')

def icons(ink,acc,mode):
  dash={'paper':'','stitch':' stroke-dasharray="2.6 2.4"','cyan':''}[mode]
  sw={'paper':'1.2','stitch':'1.5','cyan':'1.4'}[mode]
  seed=f'<path d="M24 38V22"{dash}/><path d="M24 25c-5.5-.6-8.6-4-8.6-8.4 5.4 0 8.4 3.4 8.6 8.4z"{dash}/>'
  lack=f'<circle cx="24" cy="24" r="12" stroke-dasharray="1.6 3.2"/><path d="M24 19v10M19 24h10"{dash}/>'
  grow=f'<path d="M24 39V14"{dash}/><path d="M24 27c-6-.4-9.4-4-9-8.6 5.6 0 8.8 3.6 9 8.6z"{dash}/><path d="M24 22c5.2-.4 8.4-3.6 8-7.8-5 0-7.8 3.2-8 7.8z"{dash}/>'
  if mode=='cyan':
    done=f'<g style="fill:var(--acc)" stroke="none"><ellipse cx="24" cy="14.5" rx="6.6" ry="8.4"/><ellipse cx="14.2" cy="24.6" rx="8.2" ry="6.6"/><ellipse cx="33.8" cy="24.6" rx="8.2" ry="6.6"/><ellipse cx="24" cy="33.6" rx="4.6" ry="5.8"/></g><circle cx="24" cy="24" r="2.6" fill="#fff" stroke="none"/>'
  else:
    done=f'<g{dash}><ellipse cx="24" cy="14.5" rx="6.6" ry="8.4"/><ellipse cx="14.2" cy="24.6" rx="8.2" ry="6.6"/><ellipse cx="33.8" cy="24.6" rx="8.2" ry="6.6"/><ellipse cx="24" cy="33.6" rx="4.6" ry="5.8"/></g><circle cx="24" cy="24" r="2.2" style="fill:var(--acc)" stroke="none"/>'
  out=''
  for b,l in zip([seed,lack,grow,done],['设计中','还缺材料','动手中','做好了']):
    out+=f'<div class="ic"><svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="{ink}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">{b}</svg><span>{l}</span></div>'
  return out

D=[
 dict(k='o1',name='再生纸',mode='paper',
  kw='米白再生纸 · 一种墨色 · 重点色只点一处',
  pal=[('纸','#F2EFE7'),('墨','#2A2925'),('次要','#8A857A'),('压印','#E4DFD3'),('ACC','')],
  fonts=[('标题','思源黑体 Noto Sans SC 500，字距放宽',"'Noto Sans SC',sans-serif",500,'旧耳机床头灯',22,'.06em'),
         ('数字','Cormorant Garamond 500，旧书页码那种衬线',"'Cormorant Garamond',serif",500,'2h · 120 · No.017',22,'0')],
  asset='纸上有细纤维和颗粒；照片四周留出很宽的纸边，像贴在本子里；缺的东西不上墨，只在纸上压出凹印',
  ink='#2A2925',sec='#8A857A',acc='var(--acc)',bg='#F2EFE7'),
 dict(k='o2',name='缝线',mode='stitch',
  kw='未染色亚麻 · 一种线色 · 布标当标签',
  pal=[('亚麻','#ECE6DA'),('布面','#F7F3EB'),('墨','#2E2B27'),('次要','#8C8578'),('ACC','')],
  fonts=[('标题','思源宋体 Noto Serif SC 500',"'Noto Serif SC',serif",500,'旧耳机床头灯',22,'.02em'),
         ('标签','IBM Plex Mono 400，像洗标上的小字',"'IBM Plex Mono',monospace",400,'NO.017 · 2H · ★★',15,'.08em')],
  asset='底子是很淡的布纹；照片外圈有一道手缝的虚线；材料像缝在衣服里的小布标；缺的东西是一圈还没缝完的线',
  ink='#2E2B27',sec='#8C8578',acc='var(--acc)',bg='#ECE6DA'),
 dict(k='o3',name='晒印',mode='cyan',
  kw='大面积白 · 一种晒出来的颜色 · 细黑体',
  pal=[('白','#FAFAF7'),('墨','#1C1F26'),('次要','#8D929C'),('晒影','ACS'),('ACC','')],
  fonts=[('标题','思源黑体 Noto Sans SC 300，大字号细字重',"'Noto Sans SC',sans-serif",300,'旧耳机床头灯',28,'.02em'),
         ('正文','思源黑体 Noto Sans SC 400',"'Noto Sans SC',sans-serif",400,'耳罩透出暖光，金属头梁弯成灯臂',14,'0')],
  asset='页面几乎全白，只有一种颜色；有的东西是原色照片；缺的东西像晒印出来的影子，只剩形状',
  ink='#1C1F26',sec='#8D929C',acc='var(--acc)',bg='#FAFAF7'),
]

css_common='''
body{margin:0}
.acc-blue{--acc:#3F50C8;--acs:#DCE3EF}
.acc-ink{--acc:#2B2A27;--acs:#E4E2DC}
.acc-moss{--acc:#5D6A43;--acs:#E2E6D6}
.acc-ochre{--acc:#A2643A;--acs:#EFE3D6}
.acc-madder{--acc:#A5412F;--acs:#F0DED8}
.acc-gardenia{--acc:#B4872A;--acs:#F3EAD2}
.accs{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:-8px}
.accs .lbl{margin-right:4px}
.ach{display:flex;align-items:center;gap:5px;height:26px;padding:0 9px;border-radius:999px;font-size:11px;cursor:pointer;border:1px solid rgba(0,0,0,.1);background:rgba(255,255,255,.55)}
.ach.on{border-color:currentColor;background:#fff}
.ach i{width:9px;height:9px;border-radius:50%;display:block}
.ach i.blue{background:#3F50C8}.ach i.ink{background:#2B2A27}.ach i.moss{background:#5D6A43}.ach i.ochre{background:#A2643A}.ach i.madder{background:#A5412F}.ach i.gardenia{background:#B4872A}
.wrap{width:1440px;background:#FFFFFF;color:#1C1F26;font-family:'Noto Sans SC',sans-serif;padding:48px 40px;box-sizing:border-box}
.top{display:flex;align-items:baseline;gap:16px;margin-bottom:32px}
.top h1{margin:0;font-size:26px;font-weight:500}
.top span{font-size:14px;color:#7A7F86}
.cols{display:grid;grid-template-columns:repeat(3,1fr);gap:32px}
.col{display:flex;flex-direction:column;gap:36px;padding:36px 32px 40px;min-width:0}
.dh{display:flex;flex-direction:column;gap:10px}
.dh .nm{display:flex;align-items:center;gap:10px}
.dh b{font-size:26px;font-weight:500}
.lbl{font-size:12px;letter-spacing:.12em}
.sec{display:flex;flex-direction:column;gap:12px}
.pal{display:flex;gap:0;height:72px}
.pal div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;padding:6px;font-size:10px;line-height:1.3;box-sizing:border-box}
.frow{display:flex;flex-direction:column;gap:6px;padding:10px 0}
.icons{display:flex;gap:14px}
.ic{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11px;width:64px}
.tr{display:flex;gap:16px}
.tr .t{flex:1;display:flex;flex-direction:column;gap:8px;font-size:12px}
.box{height:120px;position:relative;overflow:hidden;box-sizing:border-box}
.box img{width:100%;height:100%;object-fit:contain;display:block}
.card{display:flex;flex-direction:column;gap:12px}
.ph{position:relative;overflow:hidden}
.ph img{width:100%;aspect-ratio:4/5;object-fit:cover;display:block}
.who{display:flex;align-items:center;gap:8px;font-size:13px}
.ava{width:20px;height:20px;border-radius:50%;flex:none}
.mats{display:flex;gap:8px;flex-wrap:wrap}
.meta{display:flex;gap:14px;font-size:13px;align-items:center}
.home{height:460px;overflow:hidden;position:relative;display:flex;flex-direction:column}
.hbar{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 0}
.hbar nav{display:flex;gap:14px;font-size:11px}
.hm{flex:1;padding:14px 16px;min-width:0;display:flex;flex-direction:column;gap:14px}
.hchips{display:flex;gap:12px;font-size:11px}
.hmas{column-count:3;column-gap:12px}
.hp{break-inside:avoid;margin-bottom:16px;display:flex;flex-direction:column;gap:5px}
.hp img{width:100%;display:block;object-fit:cover}
.hp b{font-size:10.5px;line-height:1.4;font-weight:500}
.hp span{font-size:9.5px}
.sq{aspect-ratio:1/1}.tall{aspect-ratio:3/4}.wide{aspect-ratio:4/3}
'''

def col(d):
  k=d['k'];m=d['mode'];ink,sec,acc,bg=d['ink'],d['sec'],d['acc'],d['bg']
  p='.'+k
  P=dict(d['pal'])
  css=f'{p}{{color:{ink}}} {p} .sub,{p} .lbl{{color:{sec}}}\n'
  if m=='paper':
    css+=f'''{p}{{background:{bg};background-image:{FIBER},{NOISE}}}
{p} .ttl{{font-weight:500;letter-spacing:.06em}}
{p} .num{{font-family:'Cormorant Garamond',serif;font-size:16px}}
{p} .frow{{border-bottom:.5px solid #D9D3C5}}
{p} .ph{{padding:22px 22px 26px;background:#F7F5EF;box-shadow:0 1px 2px rgba(60,50,30,.06)}}
{p} .ph img{{filter:saturate(.82) contrast(.96)}}
{p} .box.own{{padding:12px;background:#F7F5EF;box-shadow:0 1px 2px rgba(60,50,30,.06)}}
{p} .box.own img{{filter:saturate(.82)}}
{p} .box.lack{{background:{bg};box-shadow:inset 1.5px 1.5px 2px rgba(80,70,50,.16),inset -1.5px -1.5px 1px rgba(255,255,255,.8)}}
{p} .box.lack img{{filter:grayscale(1) brightness(1.6) contrast(.5);opacity:.18;mix-blend-mode:multiply;padding:10px;box-sizing:border-box}}
{p} .m{{font-size:12px;letter-spacing:.04em;padding-bottom:2px}}
{p} .m.own{{border-bottom:1px solid {ink}}}
{p} .m.lack{{color:#B8B2A4;text-shadow:1px 1px 0 rgba(255,255,255,.9),-.5px -.5px 0 rgba(80,70,50,.18)}}
{p} .ava{{background:#DCD6C8}}
{p} .can{{font-size:12px;display:flex;align-items:center;gap:6px}} {p} .can i{{width:6px;height:6px;border-radius:50%;background:{acc}}}
{p} .btn{{height:40px;line-height:38px;text-align:center;font-size:13px;letter-spacing:.12em;border:1px solid {ink};color:{ink}}}
{p} .home{{background:#F7F5EF;box-shadow:0 1px 3px rgba(60,50,30,.08)}}
{p} .hbar nav span.on{{border-bottom:1px solid {ink}}}
{p} .hchips span{{color:{sec}}} {p} .hchips span.on{{color:{ink}}}
{p} .hp b{{letter-spacing:.03em}} {p} .hp img{{filter:saturate(.82)}}
{p} .star .off{{color:#CFC9BB}}
'''
  elif m=='stitch':
    css+=f'''{p}{{background:{bg};background-image:{LINEN}}}
{p} .ttl{{font-family:'Noto Serif SC',serif;font-weight:500}}
{p} .num{{font-family:'IBM Plex Mono',monospace;font-size:11.5px;letter-spacing:.08em}}
{p} .frow{{border-bottom:1.4px dashed color-mix(in srgb,var(--acc) 35%,transparent)}}
{p} .ph{{padding:10px;background:#F7F3EB}}
{p} .ph::after{{content:'';position:absolute;inset:5px;border:1.4px dashed {acc};opacity:.7;pointer-events:none}}
{p} .ph img{{filter:saturate(.85) sepia(.06)}}
{p} .box.own{{padding:10px;background:#F7F3EB}}
{p} .box.own::after{{content:'';position:absolute;inset:5px;border:1.4px dashed {acc};opacity:.7}}
{p} .box.lack{{background:transparent}}
{p} .box.lack img{{opacity:0}}
{p} .box.lack::before{{content:'';position:absolute;inset:5px;border:1.4px dashed {acc};opacity:.55;clip-path:polygon(0 0,100% 0,100% 62%,0 62%)}}
{p} .box.lack::after{{content:'NO.023 水磨石底座';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:'IBM Plex Mono',monospace;font-size:10.5px;letter-spacing:.06em;color:{sec}}}
{p} .m{{font-family:'IBM Plex Mono',monospace;font-size:11px;letter-spacing:.06em;padding:5px 9px 5px 12px;position:relative}}
{p} .m.own{{background:#F7F3EB;color:{ink};box-shadow:0 1px 0 rgba(0,0,0,.06)}}
{p} .m.own::before{{content:'';position:absolute;left:4px;top:4px;bottom:4px;border-left:1.4px dashed {acc}}}
{p} .m.lack{{color:{sec};outline:1.4px dashed rgba(140,133,120,.6);outline-offset:-1px}}
{p} .ava{{background:#D6CEBF}}
{p} .can{{font-size:12px;color:{acc}}}
{p} .btn{{height:42px;line-height:42px;text-align:center;font-size:13px;letter-spacing:.1em;background:{acc};color:#F7F3EB;position:relative}}
{p} .btn::after{{content:'';position:absolute;inset:4px;border:1px dashed rgba(247,243,235,.6)}}
{p} .home{{background:#F7F3EB}}
{p} .hbar nav span.on{{color:{acc}}}
{p} .hchips span{{color:{sec};font-family:'IBM Plex Mono',monospace;letter-spacing:.06em}} {p} .hchips span.on{{color:{acc}}}
{p} .hp{{position:relative}} {p} .hp img{{padding:5px;background:#fff;outline:1px dashed color-mix(in srgb,var(--acc) 45%,transparent);outline-offset:-3px;box-sizing:border-box;filter:saturate(.85)}}
{p} .hp b{{font-family:'Noto Serif SC',serif}}
{p} .star .off{{color:#C9C1B2}}
'''
  else:
    css+=f'''{p}{{background:{bg}}}
{p} .ttl{{font-weight:300}}
{p} .num{{font-size:12px;letter-spacing:.04em}}
{p} .frow{{border-bottom:1px solid #ECEDEF}}
{p} .ph img{{aspect-ratio:1/1;filter:contrast(1.02)}}
{p} .box.own img{{object-fit:cover}}
{p} .box.lack{{background:var(--acs)}}
{p} .box.lack img{{filter:grayscale(1) contrast(3) brightness(1.6) invert(1);mix-blend-mode:screen;opacity:.85;padding:14px;box-sizing:border-box}}
{p} .m{{font-size:12px;display:flex;align-items:center;gap:6px}}
{p} .m i{{width:7px;height:7px;border-radius:50%;display:block}}
{p} .m.own i{{background:{acc}}} {p} .m.lack{{color:{sec}}} {p} .m.lack i{{background:var(--acs)}}
{p} .ava{{background:#E3E6EB}}
{p} .can{{font-size:12px;color:{acc}}}
{p} .btn{{height:40px;line-height:40px;text-align:center;font-size:13px;background:{acc};color:#fff;border-radius:999px}}
{p} .home{{background:#fff;box-shadow:0 0 0 1px #ECEDEF}}
{p} .hbar nav span.on{{color:{acc}}}
{p} .hchips span{{color:{sec}}} {p} .hchips span.on{{color:{ink}}}
{p} .hp b{{font-weight:400}}
{p} .hp.lk img{{background:var(--acs);filter:grayscale(1) contrast(3) brightness(1.6) invert(1);mix-blend-mode:normal;opacity:.55}}
{p} .star .off{{color:#D5D8DE}}
'''
  # palette
  def sw1(n,c):
    if n=='ACC': return '<div style="background:var(--acc);color:#fff"><span>{{%s.name}}</span><span style="opacity:.75">{{%s.hex}}</span></div>'%(k,k)
    if c=='ACS': return f'<div style="background:var(--acs);color:{ink}"><span>{n}</span><span style="opacity:.7">随重点色</span></div>'
    return f'<div style="background:{c};color:{"#fff" if n=="墨" else ink}"><span>{n}</span><span style="opacity:.7">{c}</span></div>'
  pal=''.join(sw1(n,c) for n,c in d['pal'])
  fr=''
  for lbl,nm,fam,w,sample,size,ls in d['fonts']:
    fr+=f'<div class="frow"><span class="lbl">{lbl} · {nm}</span><span style="font-family:{fam};font-weight:{w};font-size:{size}px;letter-spacing:{ls}">{sample}</span></div>'
  own=f'<div class="box own"><img src="{I["murmurA"]}" alt="旧耳机零件"></div>'
  lack=f'<div class="box lack"><img src="{I["toyW"]}" alt="水磨石底座"></div>'
  lacklbl={'paper':'还缺的 · 凹印','stitch':'还缺的 · 没缝完的线','cyan':'还缺的 · 晒影'}[m]
  tr=f'<div class="tr"><div class="t">{own}<span>你有的 · 原色</span></div><div class="t">{lack}<span class="sub">{lacklbl}</span></div></div>'
  # card
  if m=='cyan':
    mats='<span class="m own"><i></i>旧耳机</span><span class="m lack"><i></i>水磨石底座</span>'
    can='<span class="can">你有旧耳机，能做</span>'
    img=I['murmurW']
  elif m=='paper':
    mats='<span class="m own">旧耳机</span><span class="m lack">水磨石底座</span>'
    can='<span class="can"><i></i>你有旧耳机，能做</span>'
    img=I['murmur']
  else:
    mats='<span class="m own">NO.017 旧耳机</span><span class="m lack">NO.023 水磨石底座</span>'
    can='<span class="can">你有旧耳机，能做</span>'
    img=I['murmur']
  card=f'''<div class="card"><div class="ph"><img src="{img}" alt="旧耳机床头灯"></div>
<span class="ttl" style="font-size:{19 if m!='cyan' else 22}px;line-height:1.45;margin-top:6px">把旧耳机改成了床头灯</span>
<div class="who"><span class="ava"></span>阿梨<span class="sub">· AI 造型师 阿光</span></div>
<div class="mats">{mats}</div>
<div class="meta num sub"><span>约 2 小时</span><span class="star">★★<span class="off">★</span></span></div>
{can}
<div class="btn">照这个配方做</div></div>'''
  pins=[('murmur','sq','把旧耳机改成了床头灯','阿梨',0),('amberW','tall','第一台手机，做成了桌面钟','周周',0),('woven','wide','穿不下的牛仔裤，改成小夜灯','小满',0),
        ('toyA','tall','掉漆的铁皮机器人住进了苔藓里','老周',1),('murmurW','tall','床头这盏耳机灯','桃子',0),('amber','wide','旧手机桌面钟，压了一朵花','木木',0),
        ('toy','sq','给小时候的玩具做了个玻璃罩','小林',0),('wovenA','sq','牛仔小夜灯的骨架','小满',0)]
  hp=''.join(f'<div class="hp{" lk" if lk and m=="cyan" else ""}"><img class="{s}" src="{I[i]}" alt="{n}"><b>{n}</b><span class="sub">{b}</span></div>' for i,s,n,b,lk in pins)
  home=f'''<div class="home"><div class="hbar">{flower(acc,18)}<nav><span class="on">Home</span><span class="sub">Make</span><span class="sub">Items</span><span class="sub">Profile</span></nav></div>
<div class="hm"><div class="hchips"><span class="on">全部</span><span>我能做的</span><span>灯</span><span>钟</span><span>摆件</span></div><div class="hmas">{hp}</div></div></div>'''
  chips='<div class="accs"><span class="lbl">重点色</span><sc-for list="{{%s.chips}}" as="ch" hint-placeholder-count="6"><span class="{{ch.cls}}" onClick="{{ch.pick}}"><i class="{{ch.dot}}"></i>{{ch.label}}</span></sc-for></div>'%k
  html=f'''<div class="{{{{{k}.cls}}}}">{chips}
<div class="dh"><div class="nm">{flower(acc,26)}<b class="ttl">{d['name']}</b></div><span class="sub" style="font-size:13px;line-height:1.6">{d['kw']}</span></div>
<div class="sec"><span class="lbl">配色</span><div class="pal">{pal}</div></div>
<div class="sec" style="gap:2px"><span class="lbl">字体</span>{fr}</div>
<div class="sec"><span class="lbl">资产</span><span style="font-size:13px;line-height:1.75">{d['asset']}</span><div class="icons">{icons(ink,acc,m)}</div>{tr}</div>
<div class="sec"><span class="lbl">M 卡片</span>{card}</div>
<div class="sec"><span class="lbl">一屏 Home</span>{home}</div>
</div>'''
  return css,html

allcss=css_common; cols=''
for d in D:
  c,h=col(d); allcss+=c; cols+=h

doc=f'''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>P 婆婆纳 品牌质感：换重点色</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500&amp;family=IBM+Plex+Mono:wght@400&amp;family=Noto+Sans+SC:wght@300;400;500&amp;family=Noto+Serif+SC:wght@500&amp;display=swap">
<style>{allcss}</style>
</helmet>
<div class="wrap">
<div class="top"><h1>品牌质感：不用蓝色也可以</h1><span>还是 O 的三个方向，每列上面点一下就换重点色：婆婆纳蓝、墨、苔绿、赭石、茜红、栀黄</span></div>
<div class="cols">{cols}</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1440,"height":2380}}}}'>
const ACC = [['blue','婆婆纳蓝','#3F50C8'],['ink','墨','#2B2A27'],['moss','苔绿','#5D6A43'],['ochre','赭石','#A2643A'],['madder','茜红','#A5412F'],['gardenia','栀黄','#B4872A']];
class Component extends DCLogic {{
  state = {{ o1: 'ochre', o2: 'moss', o3: 'ink' }};
  renderVals() {{
    const s = this.state;
    const one = (k) => {{
      const cur = ACC.find((a) => a[0] === s[k]) || ACC[0];
      return {{
        cls: 'col ' + k + ' acc-' + cur[0], name: cur[1], hex: cur[2],
        chips: ACC.map((a) => ({{ label: a[1], dot: a[0], cls: a[0] === cur[0] ? 'ach on' : 'ach', pick: () => this.setState({{ [k]: a[0] }}) }}))
      }};
    }};
    return {{ o1: one('o1'), o2: one('o2'), o3: one('o3') }};
  }}
}}
</script>
</body>
</html>
'''
bad=[h for h in re.findall(r'\{\{[^}]*\}\}',doc) if not re.match(r'^\{\{[a-zA-Z0-9.]*\}\}$',h)]
assert not bad,bad
open('/home/user/ppw/canvas/project/Dye.dc.html','w').write(doc)
print(len(doc))
