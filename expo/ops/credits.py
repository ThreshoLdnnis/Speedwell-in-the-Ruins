"""Generate the small About page with complete photo credits, including offline."""
from html import escape
import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'public'
links={'CC BY 2.0':'licenses/by/2.0/','CC BY 4.0':'licenses/by/4.0/','CC0':'publicdomain/zero/1.0/'}
def row(record):
    name,author,license,page=(escape(record[k]) for k in ('name','author','license','page'))
    assert page.startswith('https://commons.wikimedia.org/wiki/')
    if license in links:
        license=f'<a href="https://creativecommons.org/{links[license]}">{license}</a>'
    return f'<li><a href="{page}">{name}</a><span>{author}</span><span>{license}</span></li>'
items=json.loads((root/'objects/credits.json').read_text())
rows='\n'.join(row(it) for it in items if (root/'objects'/(it['id']+'.webp')).exists())
three=(root/'work/model/three.min.js').read_text().split('*/',1)[0]
(root/'shared/three-license.txt').write_text(three.lstrip('/*! ').strip()+'\n')
page="""<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta http-equiv="x-dns-prefetch-control" content="off">
<title>关于 · 废墟里的婆婆纳</title>
<link rel="icon" href="/objects/mark-29d.svg">
<link rel="stylesheet" href="/shared/paper.css">
<style>
*{box-sizing:border-box}
body{background:#fafbfc;font:16px/1.85 system-ui,sans-serif;max-width:730px;color:#222622;margin:auto;padding:5vh 7vw 10vh;box-sizing:content-box}
a{color:#1f3f8f;text-underline-offset:5px;text-decoration-thickness:1px}
nav{display:flex;align-items:center;gap:19px;margin-bottom:10vh;font-size:14px}
nav a:first-child{margin-right:auto;line-height:0}
h1,h2,summary{font:400 26px/1.55 var(--pen)}
h1{font-size:clamp(30px,5vw,48px);line-height:1;margin:0}
h2{margin:1.65em 0 .35em}
p{margin:.45em 0 .95em}p+p{margin-top:.7em}
header{display:flex;align-items:center;gap:6%;margin-bottom:6vh}
header img{width:19%;rotate:-8deg;margin-right:2%}
header p{color:#555958;margin:1.3em 0 0}
summary{cursor:pointer;font-size:20px;margin-top:2.4em;color:#1f3f8f}
details{font-size:14px}
ul{list-style:none;margin:1em 0;padding:0}
li{display:grid;grid-template-columns:1fr 2fr 1fr;gap:1em;padding:.65em 0;border-block-end:1px solid #30302126}
footer{margin-top:3em;color:#606460;font-size:13px}
@media(max-width:570px){header img{display:none}header{margin-bottom:2.3em}li{grid-template-columns:1fr 1fr}li span:nth-child(2){grid-column:1/3;grid-row:2;color:#666}li span:last-child{text-align:right}li{gap:.2em}nav{margin-bottom:8vh}body{font-size:15px}}
</style>
<nav><a href="/" aria-label="回到入口"><img width="34" src="/objects/mark-29d.svg" alt="婆婆纳"></a><a href="/gallery/">展览</a><a href="/box/">百宝箱</a></nav>
<header><img src="/box/objects/headphone.webp" alt="旧耳机"><div><h1>废墟里的婆婆纳</h1><p>一副旧耳机，还能做什么？</p></div></header>
<main>
<p>把头梁立起来，耳罩朝下，就有了一盏灯的轮廓。音量旋钮也留下来，试试让它调节明暗。</p>
<p>你也可以在<a href="/box/">百宝箱</a>里挑几件旧物，跟设计师说说想保留什么。挑中一稿，接着改。喜欢的那一稿，可以连同用料和做法一起带走。</p>
<h2>能看到什么</h2>
<p>展览和社区收录的是设计构想。百宝箱的照片来自预置相册。草图使用可修改的图形，效果图展示原始构想。耳语灯、琥珀屏、织光匣和星穹舱配有预先建好的三维模型，可以拆开看旧件去了哪里。</p>
<p>秘方是一份设计提案。尺寸、承重、电气和实际用料还要逐项核对。涉及电池、供电和加工的部分，先请专业人员评估。这里没有下单或寄送服务。</p>
<h2>这次对话</h2>
<p>公开版在浏览器内匹配方案和改稿，你的文字不会发给模型。本人演示版可开启 AI 对话，由模型读取材料名称、当前草图参数、你的要求和最近几句对话。请避免输入个人信息。</p>
<p>对话和草稿暂存在当前浏览器标签页。收藏留在当前浏览器，点一次爱心可以取消。</p>
<details><summary>素材与鸣谢</summary>
<p>旧物照片来自 Wikimedia Commons，已去底、裁切、缩放并转换为 WebP。下列为开场使用的图像，点击名称可看原图及授权。另见<a href="/box/credits.html">百宝箱图源</a>。</p>
<ul>@@ROWS@@</ul>
<p>部分手写字使用霞鹜文楷的字形子集，见<a href="/shared/OFL.txt">字体许可</a>。交互使用 <a href="/box/vendor/matter-license.txt">Matter.js</a> 和 <a href="/shared/three-license.txt">Three.js</a>。</p>
</details>
</main>
<footer>废墟里的婆婆纳　·　2026 浦客松</footer>
</html>
"""
(root/'credits.html').write_text(page.replace('@@ROWS@@',rows))
