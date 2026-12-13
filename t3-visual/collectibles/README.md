# 废墟里的婆婆纳 · 收藏品选图

2026-12-13 的视觉提案。作品为 AI 生成概念图，未验证实际结构、电气、工艺、材料或可制造性。票根、号码、手写字、相片均为示意。图库独立于正式产品。

新增、换图、下架、气泡原句、译文和联名都按[收藏品货架管理与文案规范](../collection-wall/README.md)维护。货架原型在 `../collection-wall/public/`，这里负责选图和中文底稿。

## 取用
- `items.json` 按轮播顺序提供编号、中文名称、改造构想和单张 PNG 路径。图片以白底和轻阴影呈现，约 512 像素，适合屏幕选图。浅背景可用 multiply。需要透明底或印刷图时另做。
- `collection.jpg` 是首批 36 件总览，未收录后来的 J1、J2 和新版 F4、F6、G2。当前版本以 `items.json` 和 `items/` 为准。`concepts/D.png` 至 `I.png` 是平视系列六组底稿。`concepts/archive/` 保留前三批斜拍探索与更换前的单图。
- 在本目录运行 `yy resource start speedwell-picks-1213 --task speedwell-collectibles --ttl 43200 -- python3 -m http.server 48736 --bind 127.0.0.1` 可重新启动预览。打开 [收藏品](http://127.0.0.1:48736/) 或 [参考图](http://127.0.0.1:48736/?pins)。两套选择分别存在当前浏览器本地，点击复制编号可带回讨论。

## 选图判断
- 先遮住名字看原物，缩到侧边看轮廓，再放大看旧零件怎样承担新用途。例子有 I3 球拍耳环架和 D3 球拍风扇。
- 纪念件要能回答为什么必须是我的那一件。H5 票根小剧场保留座号，H3 青花燕保留盘沿，H1 球衣靠垫留下衣领、号码和布标。
- 易读性还要盲看确认。G4 翻页日历和 F3 保温杯鸟屋的原物线索偏弱。滑板收音机的轮子也可能被看作普通旋钮。
- 选图权在 YY，批次字母仅代表出图顺序。当前选中的 Pinterest 参考为 07、13、18、27、01。

## 外部参考
`pinterest/` 的 72 张、四张编号拼图和 `cassette.jpg` 只作内部参考。来源信息在 `sources.json`，包含原图链接、Pinterest 画板及可得的外链。画板保存者未必是作者，图片也可能是概念渲染。未核实原作者或外部发布授权。磁带小包的比例参照 [MelancholiaGraphic 单盘零钱包](https://www.etsy.com/listing/4436009890/cassette-wallet-handmade-upcycled-coin)。磁带附图从左至右的出处如下。

1. [画板](https://www.pinterest.com/etsy/_products/) · [图片](https://i.pinimg.com/originals/1e/34/16/1e34163704fd18b0cb476b60f942b52e.jpg)
2. [画板](https://www.pinterest.com/jeanmashue0913/bags/) · [图片](https://i.pinimg.com/originals/72/b1/c3/72b1c333e6a4d3690a496d404cbe7bb7.jpg)
3. [画板](https://www.pinterest.com/hybridhues/recycle-%2B-reuse/) · [图片](https://i.pinimg.com/originals/30/a0/94/30a0949faaed0c226d9c9798ee94b2f2.jpg)
4. [画板](https://www.pinterest.com/bubblegummers1972/me/) · [图片](https://i.pinimg.com/originals/e8/cb/de/e8cbdeab3a3ceb88669dfaf6b1d335a3.jpg)
