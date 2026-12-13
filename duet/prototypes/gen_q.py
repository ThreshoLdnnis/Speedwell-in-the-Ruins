import re
B='/_blob/'
IMG=dict(murmur='ca1fcf0442f87f3afb601dd690d8eda8',amber='3e9d8213ae03d9a20b73ed3e208c465e',woven='b2dabb38877f375b9057934d2aee8928',toy='3fe7c67e54abe649d9aaab08e6e79b9b',murmurW='b023544d5cb6ad3c67327f4fc7c4eb3d',murmurA='f26fc98c249d7a7061f9ce4be30c8f4b',amberW='774892259e0e5d1b1acd06d7ebf8cba5',amberA='cfe440459303838c14bfb30fea91d7a0',toyW='08d762a92033a22f8f92e77ee7e76628',toyA='c808499e34b17dafaf35f5a95fb216af',wovenA='aa062df5bed6524318a209888a5f4612')
I={k:B+v for k,v in IMG.items()}
BLUE='#1F3F8F'; SOFT='#DCE3EF'; INK='#1C1F26'; SEC='#8D929C'; LINE='#ECEDEF'; BG='#FAFAF7'
HAND='"Liansheng Lingguangti","莲生灵光体","LXGW WenKai","霞鹜文楷","Long Cang","Kaiti SC","STKaiti",cursive'

PET=('<ellipse cx="24" cy="14.5" rx="6.6" ry="8.4"/><ellipse cx="14.2" cy="24.6" rx="8.2" ry="6.6"/>'
     '<ellipse cx="33.8" cy="24.6" rx="8.2" ry="6.6"/><ellipse cx="24" cy="33.6" rx="4.6" ry="5.8"/>')
def flower(size=24,fill=BLUE,center='#fff'):
  return f'<svg viewBox="0 0 48 48" width="{size}" height="{size}"><g fill="{fill}">{PET}</g><circle cx="24" cy="24" r="2.6" fill="{center}"/></svg>'

def icons():
  seed='<path d="M24 38V22"/><path d="M24 25c-5.5-.6-8.6-4-8.6-8.4 5.4 0 8.4 3.4 8.6 8.4z"/>'
  lack='<circle cx="24" cy="24" r="12" stroke-dasharray="1.6 3.2"/><path d="M24 19v10M19 24h10"/>'
  grow='<path d="M24 39V14"/><path d="M24 27c-[REDACTED-PAN]z"/><path d="M24 22c[REDACTED-PAN]z"/>'
  done=f'<g fill="{BLUE}" stroke="none">{PET}</g><circle cx="24" cy="24" r="2.6" fill="#fff" stroke="none"/>'
  return ''.join(f'<div class="ic"><svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="{INK}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">{b}</svg><span class="hx">{l}</span></div>'
                 for b,l in zip([seed,lack,grow,done],['设计中','还缺材料','动手中','做好了']))

# 蓝晒印出来的植物：白色剪影在普鲁士蓝上
def print_block(w=300,h=380):
  leaves=''.join(f'<path d="M{x} {y}c{dx} -8 {dx*2} -2 {dx*2.4} 6c-{dx} 4 -{dx*2} 2 -{dx*2.4} -6z" />' for x,y,dx in [(150,250,-14),(150,222,14),(150,196,-12),(150,172,12),(150,150,-10)])
  fl=''.join(f'<g transform="translate({x} {y}) scale({s})"><g>{PET}</g></g>' for x,y,s in [(118,52,1.3),(160,80,1.05),(96,104,.9),(176,128,.8)])
  return (f'<svg viewBox="0 0 300 380" width="{w}" height="{h}" class="cy"><defs><filter id="soft"><feGaussianBlur stdDeviation=".7"/></filter>'
   '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .14 0"/></filter></defs>'
   f'<rect width="300" height="380" fill="{BLUE}"/><rect width="300" height="380" filter="url(#grain)"/>'
   '<g fill="#F4F6FA" stroke="#F4F6FA" stroke-width="1.6" stroke-linecap="round" filter="url(#soft)" opacity=".92">'
   '<path d="M150 360C150 300 148 240 152 150C154 120 140 96 130 80" fill="none"/><path d="M152 150c10-20 12-40 10-62" fill="none"/><path d="M151 190c-26-10-46-34-52-80" fill="none"/><path d="M152 170c18-10 26-26 26-36" fill="none"/>'
   f'{leaves}{fl}</g></svg>')

CSS=f'''
body{{margin:0}}
.wrap{{width:1440px;background:{BG};color:{INK};font-family:'Noto Sans SC',sans-serif;font-weight:400;padding:56px 64px 72px;box-sizing:border-box;--hand:{HAND}}}
.sub,.lbl{{color:{SEC}}}
.lbl{{font-size:12px;letter-spacing:.12em}}
.hx{{font-family:var(--hand)}}
.top{{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:48px}}
.top .t{{display:flex;flex-direction:column;gap:10px}}
.top h1{{margin:0;font-size:30px;font-weight:300;display:flex;align-items:center;gap:12px}}
.top span{{font-size:13px;line-height:1.7;max-width:720px}}
.dock{{display:flex;flex-direction:column;gap:8px;align-items:flex-end}}
.seg{{display:flex;gap:6px}}
.sg{{height:30px;line-height:30px;padding:0 12px;border-radius:999px;font-size:12px;cursor:pointer;border:1px solid {LINE};background:#fff;color:{SEC}}}
.sg.on{{border-color:{BLUE};color:{BLUE}}}
.spec{{display:grid;grid-template-columns:300px 1fr 1fr;gap:56px;margin-bottom:72px}}
.blk{{display:flex;flex-direction:column;gap:14px}}
.pal{{display:flex;height:88px}}
.pal div{{flex:1;display:flex;flex-direction:column;justify-content:flex-end;padding:8px;font-size:10px;line-height:1.35}}
.frow{{display:flex;flex-direction:column;gap:6px;padding:12px 0;border-bottom:1px solid {LINE}}}
.icons{{display:flex;gap:18px}}
.ic{{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:14px;width:64px}}
.tr{{display:flex;gap:16px}}
.tr .t{{flex:1;display:flex;flex-direction:column;gap:8px;font-size:12px}}
.box{{height:140px;position:relative;overflow:hidden}}
.box img{{width:100%;height:100%;object-fit:cover;display:block}}
.box.lack{{background:{SOFT}}}
.box.lack img{{object-fit:contain;filter:grayscale(1) contrast(3) brightness(1.6) invert(1);mix-blend-mode:screen;opacity:.85;padding:16px;box-sizing:border-box}}
.cy{{display:block}}
.note{{font-size:12px;line-height:1.75}}
.cards{{display:grid;grid-template-columns:repeat(3,1fr);gap:48px;margin-bottom:72px}}
.card{{display:flex;flex-direction:column;gap:12px}}
.card .ph img{{width:100%;aspect-ratio:1/1;object-fit:cover;display:block}}
.ct{{font-size:22px;font-weight:300;line-height:1.45;margin-top:8px}}
.who{{display:flex;align-items:center;gap:8px;font-size:13px}}
.ava{{width:20px;height:20px;border-radius:50%;background:#E3E6EB;flex:none}}
.mats{{display:flex;gap:14px;flex-wrap:wrap}}
.m{{font-size:12px;display:flex;align-items:center;gap:6px}}
.m i{{width:7px;height:7px;border-radius:50%;display:block;background:{BLUE}}}
.m.lack{{color:{SEC}}} .m.lack i{{background:{SOFT}}}
.meta{{display:flex;gap:14px;font-size:12px;color:{SEC};align-items:center}}
.cn{{font-size:12px}}
.star .off{{color:#D5D8DE}}
.can{{font-size:16px;color:{BLUE}}}
.btn{{height:42px;line-height:42px;text-align:center;font-size:13px;background:{BLUE};color:#fff;border-radius:999px;margin-top:4px}}
.home{{background:#fff;box-shadow:0 0 0 1px {LINE};height:820px;overflow:hidden;display:flex;flex-direction:column}}
.hbar{{display:flex;align-items:center;justify-content:space-between;padding:22px 32px 0}}
.lg{{display:flex;align-items:center;gap:8px;font-size:17px;font-weight:400;letter-spacing:.08em}}
.hbar nav{{display:flex;gap:28px;font-size:13px;color:{SEC}}} .hbar nav .on{{color:{BLUE}}}
.hm{{padding:28px 32px;display:flex;flex-direction:column;gap:24px}}
.hrow{{display:flex;justify-content:space-between;align-items:center}}
.hchips{{display:flex;gap:20px;font-size:13px;color:{SEC}}} .hchips .on{{color:{INK}}}
.hsearch{{width:300px;height:34px;border-bottom:1px solid {LINE};font-size:12px;color:{SEC};display:flex;align-items:center}}
.hmas{{column-count:5;column-gap:24px}}
.hp{{break-inside:avoid;margin-bottom:28px;display:flex;flex-direction:column;gap:7px}}
.hp img{{width:100%;display:block;object-fit:cover}}
.pt{{font-size:13px;line-height:1.45;font-weight:400}}
.hp .by{{font-size:11px;color:{SEC}}}
.hp.lk .im{{background:{SOFT}}} .hp.lk img{{filter:grayscale(1) contrast(3) brightness(1.6) invert(1);mix-blend-mode:screen;opacity:.8}}
.hp .tag{{font-size:14px;color:{BLUE}}}
.sq{{aspect-ratio:1/1}}.tall{{aspect-ratio:3/4}}.wide{{aspect-ratio:4/3}}
/* 手写用量 */
.lv2 .ct,.lv3 .ct{{font-family:var(--hand);font-weight:400;font-size:27px;line-height:1.3}}
.lv2 .pt,.lv3 .pt{{font-family:var(--hand);font-size:16px;line-height:1.3}}
.lv2 .lgw,.lv3 .lgw{{font-family:var(--hand);font-size:22px;letter-spacing:.02em}}
.lv2 .top h1 b,.lv3 .top h1 b{{font-family:var(--hand);font-weight:400;font-size:36px}}
.lv3 .cn{{font-family:var(--hand);font-size:16px}}
.lv3 .who,.lv3 .by{{font-family:var(--hand);font-size:15px}}
.lv3 .hp .by{{font-size:13px}}
.lv3 .hchips{{font-family:var(--hand);font-size:17px}}
.lv3 .btn{{font-family:var(--hand);font-size:17px}}
'''

cards=[('murmur','把旧耳机改成了床头灯','阿梨','阿光',('旧耳机',1),('水磨石底座',0),'约 2 小时',2,'你有旧耳机，能做'),
       ('amber','第一台手机做成了桌面钟','周周','小木',('旧手机',0),('钟芯',0),'约 3 小时',3,'还缺 2 样，广场上有人在送'),
       ('woven','穿不下的牛仔裤改成小夜灯','小满','阿光',('旧牛仔裤',1),('灯串',1),'约 1 小时',1,'材料都齐了')]
def card(c):
  img,t,a,s,m1,m2,tm,st,can=c
  m=lambda x:f'<span class="m{"" if x[1] else " lack"}"><i></i>{x[0]}</span>'
  return f'''<div class="card"><div class="ph"><img src="{I[img]}" alt="{t}"></div>
<span class="ct">{t}</span>
<div class="who"><span class="ava"></span>{a}<span class="sub">· AI 造型师 {s}</span></div>
<div class="mats">{m(m1)}{m(m2)}</div>
<div class="meta"><span class="cn">{tm}</span><span class="star cn">{"★"*st}<span class="off">{"★"*(3-st)}</span></span></div>
<span class="can hx">{can}</span>
<div class="btn">照这个配方做</div></div>'''

pins=[('murmur','sq','把旧耳机改成了床头灯','阿梨',0,'能做'),('amberW','tall','第一台手机，做成了桌面钟','周周',0,''),('woven','wide','穿不下的牛仔裤，改成小夜灯','小满',0,'能做'),
      ('toyA','tall','掉漆的铁皮机器人住进了苔藓里','老周',1,''),('murmurW','tall','床头这盏耳机灯','桃子',0,''),('amber','wide','旧手机桌面钟，压了一朵花','木木',0,''),
      ('toy','sq','给小时候的玩具做了个玻璃罩','小林',1,''),('wovenA','sq','牛仔小夜灯的骨架','小满',0,''),('amberA','wide','拆开的旧手机，零件都还能用','周周',0,'能做'),
      ('toyW','tall','铁皮机器人，等一个玻璃罩','小林',1,''),('murmurA','sq','耳机拆出来的零件','阿梨',0,''),('woven','tall','牛仔布做的灯罩','阿树',0,'')]
hp=''.join(f'<div class="hp{" lk" if lk else ""}"><div class="im"><img class="{s}" src="{I[i]}" alt="{n}"></div><b class="pt">{n}</b><span class="by">{b}</span>{f"<span class=\"tag hx\">{tg}</span>" if tg else ""}</div>' for i,s,n,b,lk,tg in pins)

pal=[('白','#FAFAF7',INK),('墨','#1C1F26','#fff'),('次要','#8D929C','#fff'),('晒影','#DCE3EF',INK),('普鲁士蓝','#1F3F8F','#fff')]
palh=''.join(f'<div style="background:{c};color:{t};box-shadow:inset 0 0 0 1px rgba(0,0,0,.04)"><span>{n}</span><span style="opacity:.7">{c}</span></div>' for n,c,t in pal)
fonts=f'''<div class="frow"><span class="lbl">手写 · 莲生灵光体（团队设计里用的那套）</span><span style="font-family:var(--hand);font-size:28px">旧耳机床头灯</span></div>
<div class="frow"><span class="lbl">正文 · 思源黑体 Noto Sans SC 300 / 400</span><span style="font-weight:300;font-size:22px">旧耳机床头灯</span><span style="font-size:13px">耳罩透出暖光，金属头梁弯成灯臂</span></div>
<div class="frow"><span class="lbl">批注 · 同一套手写</span><span class="hx" style="font-size:18px;color:{BLUE}">你有旧耳机，能做</span></div>'''

body=f'''<div class="{{{{v.cls}}}}">
<div class="top"><div class="t"><h1>{flower(30)}<b>蓝晒</b><span style="font-weight:300">加手写体</span></h1>
<span class="sub">页面几乎全白，只有普鲁士蓝一种颜色。手写体用团队那套莲生灵光体，右上角切换手写放在哪些地方。设备上没装莲生灵光体时，会先换成霞鹜文楷，再换成龙藏体。</span></div>
<div class="dock"><span class="lbl">手写用在哪</span><div class="seg"><sc-for list="{{{{v.seg}}}}" as="g" hint-placeholder-count="3"><span class="{{{{g.cls}}}}" onClick="{{{{g.pick}}}}">{{{{g.label}}}}</span></sc-for></div></div></div>
<div class="spec">
<div class="blk"><span class="lbl">蓝晒印出来的婆婆纳</span>{print_block()}<span class="note sub">真的用蓝晒纸晒一次婆婆纳和旧物零件，扫描后当品牌图，用在启动页、空状态和海报上，平时页面里不出现</span></div>
<div class="blk"><span class="lbl">配色</span><div class="pal">{palh}</div>
<span class="lbl" style="margin-top:20px">字体</span>{fonts}</div>
<div class="blk"><span class="lbl">资产</span><span class="note">有的东西是原色照片；缺的东西像晒出来的影子，只剩形状；图标细线，做好了才填蓝</span>
<div class="icons">{icons()}</div>
<div class="tr"><div class="t"><div class="box own"><img src="{I["murmurA"]}" alt="旧耳机零件"></div><span>你有的 · 原色</span></div><div class="t"><div class="box lack"><img src="{I["toyW"]}" alt="水磨石底座"></div><span class="sub">还缺的 · 晒影</span></div></div></div>
</div>
<div class="blk" style="margin-bottom:20px"><span class="lbl">卡片</span></div>
<div class="cards">{"".join(card(c) for c in cards)}</div>
<div class="blk" style="margin-bottom:20px"><span class="lbl">一屏 Home</span></div>
<div class="home"><div class="hbar"><span class="lg">{flower(20)}<span class="lgw">婆婆纳</span></span><nav><span class="on">Home</span><span>Make</span><span>Items</span><span>Profile</span></nav></div>
<div class="hm"><div class="hrow"><div class="hchips"><span class="on">全部</span><span>我能做的</span><span>灯</span><span>钟</span><span>摆件</span></div><div class="hsearch">搜旧物，或者想做的东西</div></div>
<div class="hmas">{hp}</div></div></div>
</div>'''

doc=f'''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>Q 婆婆纳 蓝晒加手写体</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Long+Cang&amp;family=Noto+Sans+SC:wght@300;400;500&amp;display=swap">
<style>{CSS}
.wrap.lv1,.wrap.lv2,.wrap.lv3{{}}</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1440,"height":3000}}}}'>
class Component extends DCLogic {{
  state = {{ lv: 'lv2' }};
  renderVals() {{
    const s = this.state;
    const seg = [['lv1','只在批注'],['lv2','标题和批注'],['lv3','大部分文字']].map(([k, label]) => ({{ label, cls: s.lv === k ? 'sg on' : 'sg', pick: () => this.setState({{ lv: k }}) }}));
    return {{ v: {{ cls: 'wrap ' + s.lv, seg }} }};
  }}
}}
</script>
</body>
</html>
'''
bad=[h for h in re.findall(r'\{\{[^}]*\}\}',doc) if not re.match(r'^\{\{[a-zA-Z0-9.]*\}\}$',h)]
assert not bad,bad
open('/home/user/ppw/canvas/project/Cyan.dc.html','w').write(doc)
print(len(doc))
