import re
B='/_blob/'
I={'toyA':B+'c808499e34b17dafaf35f5a95fb216af'}
BLUE='#1F3F8F'; SOFT='#DCE3EF'; INK='#1C1F26'; SEC='#60666D'; LINE='#ECEDEF'; BG='#FAFAF7'
HAND='"Liansheng Lingguangti","莲生灵光体","LXGW WenKai","霞鹜文楷","Long Cang","Kaiti SC","STKaiti",cursive'

# ---------- 手绘状态小动画（定格：steps() + 线条抖动滤镜） ----------
SW='stroke="%s" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"' % INK

def svg(inner, cls, size=112):
  return f'<svg class="an {cls}" viewBox="0 0 120 100" width="{size}" height="{int(size*100/120)}"><g class="bo">{inner}</g></svg>'

collect = svg(f'''
<g class="it i1"><path d="M38 20 l6 -3.5 l6 3.5 l0 7 l-6 3.5 l-6 -3.5 Z" fill="#fff" {SW}/><path d="M44 30 L44 42" {SW}/><path d="M41 35 L47 34 M41 39 L47 38" {SW} stroke-width="1.6"/></g>
<g class="it i2"><path d="M57 14 L63 14 L63 19 C68 22 68 26 68 30 L68 44 L52 44 L52 30 C52 26 52 22 57 19 Z" fill="{SOFT}" {SW}/></g>
<g class="it i3"><path d="M72 28 C78 22 86 30 92 24 L94 34 C88 40 80 32 74 38 Z" fill="{BLUE}" {SW}/></g>
<path d="M28 58 L92 58 L86 90 L34 90 Z" fill="#fff" {SW}/>
<path d="M28 58 L18 48 M92 58 L102 48" {SW}/>
<path d="M44 74 L76 74" {SW} stroke-width="1.4" stroke-dasharray="3 5"/>''', 'collect')

design = svg(f'''
<path d="M22 22 L94 16 L98 86 L26 90 Z" fill="#fff" {SW}/>
<path class="sk" pathLength="1" d="M40 74 L82 72 M50 73 C48 56 56 44 72 40 M66 32 L86 36 L78 48 Z" fill="none" stroke="{BLUE}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
<g class="pen"><path d="M0 0 L5 -9 L38 -38 L44 -32 L11 -3 Z" fill="{SOFT}" {SW}/><path d="M0 0 L5 -9 L11 -3 Z" fill="{INK}"/></g>''', 'design')

make = svg(f'''
<path d="M30 60 L72 60 L72 88 L30 88 Z" fill="{SOFT}" {SW}/>
<circle cx="42" cy="72" r="4" fill="#fff" {SW}/><circle cx="60" cy="72" r="4" fill="#fff" {SW}/>
<path d="M38 82 L64 82" {SW}/>
<g class="spk"><path d="M74 52 L80 46 M78 60 L86 60 M66 50 L66 42" {SW}/></g>
<g class="ham"><path d="M96 86 L78 54" {SW} stroke-width="3.6"/><path d="M66 48 L84 38 L90 48 L72 58 Z" fill="#fff" {SW}/></g>
<path d="M18 92 L104 92" {SW}/>''', 'make')

factory = svg(f'''
<g class="sm"><circle class="p1" cx="64" cy="22" r="5" fill="#fff" {SW}/><circle class="p2" cx="72" cy="13" r="6" fill="#fff" {SW}/><circle class="p3" cx="83" cy="8" r="5" fill="#fff" {SW}/></g>
<path d="M60 28 L68 28 L68 50 L60 50 Z" fill="#fff" {SW}/>
<path d="M10 80 L10 54 L26 44 L26 54 L42 44 L42 54 L58 44 L58 80 Z" fill="#fff" {SW}/>
<path d="M18 64 L24 64 L24 70 L18 70 Z M34 64 L40 64 L40 70 L34 70 Z" fill="{BLUE}" stroke="none"/>
<path d="M58 80 L112 80" {SW}/>
<circle cx="66" cy="85" r="3" fill="#fff" {SW}/><circle cx="84" cy="85" r="3" fill="#fff" {SW}/><circle cx="102" cy="85" r="3" fill="#fff" {SW}/>
<g class="bx"><path d="M62 66 L78 66 L78 80 L62 80 Z" fill="{SOFT}" {SW}/><path d="M62 72 L78 72" {SW} stroke-width="1.4"/></g>''', 'factory')

done = svg(f'''
<g class="glow"><circle cx="76" cy="46" r="22" fill="{SOFT}"/></g>
<g class="ray"><path d="M76 16 L76 8 M98 30 L105 24 M104 50 L112 52 M54 30 L47 24" {SW}/></g>
<path d="M36 86 L84 86" {SW}/>
<path d="M48 86 C46 64 54 48 70 42" fill="none" {SW}/>
<path d="M62 32 L88 38 L80 54 Z" fill="{BLUE}" {SW}/>
<path d="M50 74 L56 80 L68 66" fill="none" stroke="{BLUE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>''', 'done')

rest = svg(f'''
<path d="M30 56 L86 56 L86 88 L30 88 Z" fill="#fff" {SW}/>
<path d="M30 56 L40 46 L96 46 L86 56 M86 88 L96 78 L96 46" fill="{SOFT}" {SW}/>
<path d="M46 66 L70 66" {SW} stroke-width="1.6"/>
<g class="zz"><text class="z1" x="70" y="38">z</text><text class="z2" x="82" y="26">z</text><text class="z3" x="94" y="14">z</text></g>''', 'rest')

STATUS = [
  ('collect', collect, '收集物料中', '还差 1 件：黄铜螺母'),
  ('design', design, '设计中', '造型师在改第 2 版'),
  ('make', make, '制作中', '你在做第 3 步'),
  ('factory', factory, '工厂出货中', '工坊已经发货'),
  ('done', done, '做好了', '到你手上了'),
  ('rest', rest, '先放着', '随时可以接着做'),
]
gallery = ''.join(f'''<div class="sc"><div class="sv">{s}</div><div class="sl"><b class="hx">{t}</b><span>{d}</span></div></div>''' for k,s,t,d in STATUS)

# ---------- 进度枝条：五个节 ----------
STEM='M60 70 C140 58 200 82 280 70 S420 58 500 70 S640 82 720 70 S860 58 940 70'
NX=[60,280,500,720,940]
LABELS=['收集物料','设计','制作','出货','到手']
def leaf(x, i):
  return f'<g class="lf l{i+1}" style="transform-origin:{x}px 68px"><path d="M{x} 66 C{x-4} 52 {x+6} 44 {x+16} 42 C{x+16} 54 {x+8} 62 {x} 66 Z" fill="{SOFT}" stroke="{BLUE}" stroke-width="1.8" stroke-linejoin="round"/><path d="M{x+1} 64 C{x+5} 56 {x+9} 50 {x+14} 45" fill="none" stroke="{BLUE}" stroke-width="1.2"/></g>'
knots=''.join(f'<g class="kn k{i+1}"><circle class="ring" cx="{x}" cy="70" r="13"/><circle class="dot" cx="{x}" cy="70" r="7"/></g>' for i,x in enumerate(NX))
leaves=''.join(leaf(x,i) for i,x in enumerate(NX[:4]))
labels=''.join(f'<text class="lb b{i+1}" x="{x}" y="108" text-anchor="middle">{t}</text>' for i,(x,t) in enumerate(zip(NX,LABELS)))
tips=''.join(f'<g class="tp t{i+1}"><path d="M{x+8} 66 C{x+22} 56 {x+34} 62 {x+30} 72 C{x+27} 78 {x+20} 74 {x+23} 69" fill="none" stroke="{BLUE}" stroke-width="2.4" stroke-linecap="round"/></g>' for i,x in enumerate(NX[:4]))
stem_big=f'''<svg class="stem" viewBox="0 0 1000 124" width="1000" height="124">
<path d="{STEM}" fill="none" stroke="#A9AEB5" stroke-width="1.6" stroke-dasharray="2 8" stroke-linecap="round"/>
<path class="grow" pathLength="1" d="{STEM}" fill="none" stroke="{BLUE}" stroke-width="5" stroke-linecap="round"/>
{leaves}{tips}{knots}{labels}</svg>'''

SMALL='M14 20 C90 12 150 28 230 20 S380 12 446 20'
sx=[14,122,230,338,446]
sknots=''.join(f'<g class="kn k{i+1}"><circle class="ring" cx="{x}" cy="20" r="9"/><circle class="dot" cx="{x}" cy="20" r="5"/></g>' for i,x in enumerate(sx))
stem_small=f'''<svg class="stem sm2" viewBox="0 0 460 40" width="460" height="40">
<path d="{SMALL}" fill="none" stroke="#A9AEB5" stroke-width="1.4" stroke-dasharray="2 7" stroke-linecap="round"/>
<path class="grow" pathLength="1" d="{SMALL}" fill="none" stroke="{BLUE}" stroke-width="4" stroke-linecap="round"/>{sknots}</svg>'''

card_anims=''.join(f'<span class="ca c-{k}">{svg(s.replace("<svg class=","<svg data-x=").split(">",1)[1].rsplit("</svg>",1)[0] if False else s.split(">",1)[1].rsplit("</svg>",1)[0], k, 72)}</span>' for k,s,t,d in STATUS[:5])

CSS=f'''
body{{margin:0}}
.wrap{{width:1440px;background:{BG};color:{INK};font-family:'Noto Sans SC',sans-serif;padding:56px 64px 72px;box-sizing:border-box;--hand:{HAND}}}
.hx{{font-family:var(--hand);font-weight:400}}
.sub{{color:{SEC}}} .lbl{{font-size:12px;letter-spacing:.12em;color:{SEC}}}
h1{{margin:0 0 10px;font-family:var(--hand);font-weight:400;font-size:36px}}
.intro{{font-size:13px;line-height:1.75;max-width:880px;color:{SEC}}}
.sec{{margin-top:48px;display:flex;flex-direction:column;gap:16px}}
.sec h2{{margin:0;font-family:var(--hand);font-weight:400;font-size:26px}}
.panel{{background:#fff;box-shadow:inset 0 0 0 1px {LINE};padding:28px 32px;display:flex;flex-direction:column;gap:18px}}
.ctl{{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:13px}}
.bt{{padding:8px 16px;border-radius:999px;cursor:pointer;box-shadow:inset 0 0 0 1px {BLUE};color:{BLUE};user-select:none}}
.bt.pr{{background:{BLUE};color:#fff}}
.sg{{padding:6px 12px;border-radius:999px;cursor:pointer;color:{SEC};box-shadow:inset 0 0 0 1px {LINE}}}
.sg.on{{color:{BLUE};box-shadow:inset 0 0 0 1px {BLUE}}}
.pn{{font-family:var(--hand);font-size:22px;color:{BLUE};margin-left:auto}}
.note{{font-size:12px;line-height:1.7;color:{SEC}}}
.hn{{font-family:var(--hand);color:{BLUE};font-size:16px}}

/* 枝条 */
.stem .grow{{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .9s steps(9,end)}}
.s2 .stem .grow{{stroke-dashoffset:.75}} .s3 .stem .grow{{stroke-dashoffset:.5}} .s4 .stem .grow{{stroke-dashoffset:.25}} .s5 .stem .grow{{stroke-dashoffset:0}}
.kn .dot{{fill:#fff;stroke:#A9AEB5;stroke-width:1.6;stroke-dasharray:2 3}}
.kn .ring{{fill:none;stroke:{BLUE};stroke-width:1.4;opacity:0}}
.lb{{font-size:14px;fill:{SEC};font-family:'Noto Sans SC',sans-serif}}
.lf{{transform:scale(0);transition:transform .5s steps(4,end) .6s}}
.tp{{opacity:0}}
''' + ''.join(f'''
.s{n} .k{m} .dot{{fill:{BLUE};stroke:{BLUE};stroke-dasharray:none}}''' for n in range(1,6) for m in range(1,n)) + ''.join(f'''
.s{n} .k{n} .dot{{fill:#fff;stroke:{BLUE};stroke-width:2.4;stroke-dasharray:none}}
.s{n} .k{n} .ring{{animation:ring 1.2s steps(3,end) infinite}}
.s{n} .b{n}{{fill:{BLUE};font-weight:500}}''' for n in range(1,6)) + ''.join(f'''
.s{n} .l{m}{{transform:scale(1)}}''' for n in range(2,6) for m in range(1,n)) + ''.join(f'''
.s{n} .t{n}{{opacity:1;animation:curl 1s steps(3,end) infinite;transform-box:fill-box;transform-origin:0% 50%}}''' for n in range(1,5)) + f'''
.s5 .k5 .dot{{fill:{BLUE}}}
@keyframes ring{{0%{{opacity:.9;r:9}}100%{{opacity:0;r:17}}}}
@keyframes curl{{0%{{transform:rotate(-6deg) scale(.9)}}50%{{transform:rotate(4deg) scale(1.05)}}100%{{transform:rotate(-6deg) scale(.9)}}}}
.frac{{display:flex;align-items:baseline;gap:10px}}
.frac b{{font-family:var(--hand);font-weight:400;font-size:56px;color:{BLUE};line-height:1}}
.frac span{{font-size:14px;color:{SEC}}}
.row2{{display:grid;grid-template-columns:1fr 1fr;gap:24px}}

/* 卡片 */
.card{{width:560px;background:#fff;box-shadow:inset 0 0 0 1px {LINE};display:grid;grid-template-columns:168px 1fr;gap:0;overflow:hidden}}
.card img{{width:168px;height:100%;min-height:200px;object-fit:cover;display:block;background:{SOFT}}}
.cb{{padding:18px 20px 14px;display:flex;flex-direction:column;gap:8px}}
.ct{{font-size:16px;font-weight:500}}
.cs{{display:flex;align-items:center;gap:10px;min-height:62px}}
.ca{{display:none}}
''' + ''.join(f'''.cd{n} .c-{k}{{display:block}}
''' for n,(k,*_) in enumerate(STATUS[:5],1)) + f'''
.cs b{{font-family:var(--hand);font-weight:400;font-size:24px;color:{INK}}}
.cs span{{font-size:12px;color:{SEC}}}
.cf{{display:flex;align-items:center;justify-content:space-between;gap:8px}}
.cf .hn{{font-size:18px}}

/* 状态动画 */
.boil .bo{{filter:url(#boil)}}
.gal{{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}}
.sc{{background:#fff;box-shadow:inset 0 0 0 1px {LINE};padding:22px 24px;display:flex;align-items:center;gap:18px}}
.sl{{display:flex;flex-direction:column;gap:6px}}
.sl b{{font-size:26px;color:{INK}}}
.sl span{{font-size:12px;color:{SEC}}}
.an *{{transform-box:view-box}}
.collect .it{{animation:fall 3.6s steps(4,end) infinite}}
.collect .i2{{animation-name:fall2}} .collect .i3{{animation-name:fall3}}
@keyframes fall{{0%{{transform:translateY(-30px);opacity:0}}6%{{opacity:1;transform:translateY(-30px)}}24%,88%{{transform:translateY(38px);opacity:1}}100%{{transform:translateY(38px);opacity:0}}}}
@keyframes fall2{{0%,24%{{transform:translateY(-30px);opacity:0}}30%{{opacity:1;transform:translateY(-30px)}}48%,88%{{transform:translateY(32px);opacity:1}}100%{{transform:translateY(32px);opacity:0}}}}
@keyframes fall3{{0%,48%{{transform:translateY(-30px);opacity:0}}54%{{opacity:1;transform:translateY(-30px)}}72%,88%{{transform:translateY(34px);opacity:1}}100%{{transform:translateY(34px);opacity:0}}}}
.design .sk{{stroke-dasharray:1;animation:draw 3s steps(10,end) infinite}}
@keyframes draw{{0%{{stroke-dashoffset:1}}75%,100%{{stroke-dashoffset:0}}}}
.design .pen{{animation:pen 3s steps(10,end) infinite}}
@keyframes pen{{0%{{transform:translate(40px,74px)}}20%{{transform:translate(82px,72px)}}35%{{transform:translate(50px,72px)}}55%{{transform:translate(72px,40px)}}65%{{transform:translate(66px,32px)}}75%,100%{{transform:translate(78px,48px)}}}}
.make .ham{{transform-origin:96px 86px;animation:ham .7s steps(2,end) infinite}}
@keyframes ham{{0%{{transform:rotate(-38deg)}}100%{{transform:rotate(2deg)}}}}
.make .spk{{animation:blink .7s steps(1,end) infinite}}
@keyframes blink{{0%,49%{{opacity:0}}50%,100%{{opacity:1}}}}
.factory .sm circle{{opacity:0;animation:puff 1.5s steps(1,end) infinite}}
.factory .p2{{animation-delay:.5s}} .factory .p3{{animation-delay:1s}}
@keyframes puff{{0%{{opacity:1}}66%,100%{{opacity:0}}}}
.factory .bx{{animation:belt 2.4s steps(6,end) infinite}}
@keyframes belt{{0%{{transform:translateX(-2px);opacity:1}}85%{{transform:translateX(36px);opacity:1}}100%{{transform:translateX(42px);opacity:0}}}}
.done .ray{{animation:blink 1s steps(1,end) infinite}}
.done .glow{{transform-origin:76px 46px;animation:glow 1.5s steps(3,end) infinite}}
@keyframes glow{{0%{{transform:scale(.7);opacity:.5}}50%{{transform:scale(1.1);opacity:1}}100%{{transform:scale(.7);opacity:.5}}}}
.rest text{{font-family:var(--hand);font-size:16px;fill:{BLUE};opacity:0;animation:puff 2.1s steps(1,end) infinite}}
.rest .z2{{animation-delay:.7s}} .rest .z3{{animation-delay:1.4s}}
@media (prefers-reduced-motion:reduce){{.an *,.stem *{{animation:none!important;transition:none!important}} .collect .it{{opacity:1;transform:none}} .design .sk{{stroke-dashoffset:0}}}}
.foot{{margin-top:40px;display:grid;grid-template-columns:1fr 1fr;gap:40px;font-size:13px;line-height:1.8}}
.foot div{{display:flex;flex-direction:column;gap:6px}}
'''

defs=f'''<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="boil" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="1" result="n"><animate attributeName="seed" values="1;5;9" dur="0.42s" calcMode="discrete" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter></defs></svg>'''

body=f'''<div class="wrap {{{{v.boil}}}}">{defs}
<h1>进度枝条加强 + 手绘状态小动画</h1>
<div class="intro">花不放进来了。上半是枝条，加强进度感：长到哪一节、还差几节、下一节是什么，一眼能看出来。下半是状态卡上的手绘小动画，一帧一帧跳着动，线条会轻轻抖，像手画的定格动画。右上可以关掉抖动对比。</div>
<div class="ctl" style="margin-top:20px"><span class="lbl">线条抖动</span><sc-for list="{{{{v.bo}}}}" as="g" hint-placeholder-count="2"><span class="{{{{g.cls}}}}" onClick="{{{{g.pick}}}}">{{{{g.label}}}}</span></sc-for></div>

<div class="sec"><h2>1　枝条：长到哪一节</h2>
<div class="panel {{{{v.st}}}}">
<div class="ctl"><span class="bt pr" onClick="{{{{v.next}}}}">{{{{v.nl}}}}</span><span class="bt" onClick="{{{{v.reset}}}}">从头来</span><span class="pn">{{{{v.pn}}}}</span></div>
{stem_big}
<div class="row2">
<div class="frac"><b>{{{{v.frac}}}}</b><span>{{{{v.left}}}}</span></div>
<div class="note">加强的地方：长过的一段变粗变实、每过一节冒一片叶子；当前这一节外面一圈在跳，枝尖卷着往前探；没长到的是铅笔虚线，下一节的名字一直看得见。叶子也可以不要，只留节点。</div>
</div>
</div></div>

<div class="sec"><h2>2　放进状态卡</h2>
<div class="panel {{{{v.st}}}}" style="flex-direction:row;gap:40px;align-items:flex-start">
<div class="card cd{{{{v.n}}}}"><img src="{I['toyA']}" alt="铁皮机器人住进了苔藓里">
<div class="cb"><span class="ct">铁皮机器人住进了苔藓里</span>
<div class="cs">{card_anims}<div style="display:flex;flex-direction:column;gap:2px"><b>{{{{v.sn}}}}</b><span>{{{{v.sd}}}}</span></div></div>
{stem_small}
<div class="cf"><span class="note">请工坊做</span><span class="hn">{{{{v.frac}}}}</span></div>
</div></div>
<div style="display:flex;flex-direction:column;gap:14px;max-width:520px">
<div class="ctl"><span class="bt pr" onClick="{{{{v.next}}}}">{{{{v.nl}}}}</span><span class="bt" onClick="{{{{v.reset}}}}">从头来</span></div>
<div class="note">点“下一步”，卡片上的小动画、状态名和底下的枝条一起换。这张是请工坊做的项目，走全五步；自己做的项目没有“工厂出货中”，第四节直接换成“做好了”。</div>
<div class="note">没定：卡片上的枝条要不要节点名；小动画放在状态名左边，还是盖在图片角上。</div>
</div>
</div></div>

<div class="sec"><h2>3　六个状态的小动画</h2>
<div class="gal">{gallery}</div>
<div class="note">都是一帧一帧跳的（每个动作 2 到 6 帧），不是平滑补间。蓝色只用在旧物和做好的东西上，线条用墨色。</div>
</div>

<div class="foot">
<div><span class="lbl">还没定</span><span>1. 枝条上要不要叶子，还是只留节点</span><span>2. 抖动开着还是关着（开着更像手画，字小的地方会糊）</span><span>3. 状态叫法：收集物料中、设计中、制作中、工厂出货中、做好了、先放着</span></div>
<div><span class="lbl">婆婆纳的位置（12/12 你说的）</span><span>婆婆纳不当核心符号，不反复出现；只在讲花、创作、生长的地方偶尔当个意象。蓝晒那张婆婆纳图留着用。</span></div>
</div>
</div>'''

doc=f'''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>V 进度枝条和手绘状态小动画</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Long+Cang&amp;family=Noto+Sans+SC:wght@300;400;500&amp;display=swap">
<style>{CSS}</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1440,"height":2000}}}}'>
class Component extends DCLogic {{
  state = {{ step: 3, boil: true }};
  renderVals() {{
    const s = this.state, set = o => this.setState(o);
    const names = ['收集物料中','设计中','制作中','工厂出货中','做好了'];
    const desc = ['还差 1 件：黄铜螺母','造型师在改第 2 版','工坊在做第 3 步','工坊已经发货','到你手上了'];
    const nxt = ['设计','制作','出货','到手'];
    const left = s.step >= 5 ? '五节都长完了' : '还差 ' + (5 - s.step) + ' 节，下一节是' + nxt[s.step - 1];
    const bo = [[true,'开'],[false,'关']].map(([k,label]) => ({{ label, cls: s.boil === k ? 'sg on' : 'sg', pick: () => set({{ boil: k }}) }}));
    return {{ v: {{
      st: 's' + s.step, n: String(s.step), boil: s.boil ? 'boil' : 'flat', bo,
      next: () => set({{ step: s.step >= 5 ? 1 : s.step + 1 }}), nl: s.step >= 5 ? '再来一遍' : '下一步',
      reset: () => set({{ step: 1 }}),
      pn: s.step + ' / 5', frac: s.step + ' / 5', left,
      sn: names[s.step - 1], sd: desc[s.step - 1],
    }} }};
  }}
}}
</script>
</body>
</html>
'''
bad=[h for h in re.findall(r'\{\{[^}]*\}\}',doc) if not re.match(r'^\{\{[a-zA-Z0-9.]*\}\}$',h)]
assert not bad,bad
open('/home/user/ppw/canvas/project/Branch.dc.html','w').write(doc)
print(len(doc))
