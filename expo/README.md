# 废墟里的婆婆纳 · 浦客松 Expo

本目录是 2026-12-13 的独立演示基线。[公网入口](https://speedwell.yaobii.com/) 的站点根对应 `expo/build/`。旧项目、团队素材、小样、本机服务和评审记录均留在站点之外。

## 先试一遍

1. 点左上角 TREASURE BOX。选旧耳机，再带上水磨石、苔藓和木盒。点小车可以整理和放回，点加号能从预置照片添一件旧物。相机未启用。
2. 带去工作台。可以直接说想法，或选「床头看书」「可以拆开」。挑一张草图，看效果参考，或者拖动画稿、缩放和对比。
3. 点耳语灯，再说“光别那么白，灯头低一点，原来的旋钮能不能大一点？” 会多一张稿。说“上一稿”可切回。问“还要准备什么？”可打开这稿的材料单。说“只用外壳，不接电”可看到耳罩苔藓盆。
4. 从灯的画布进 3D，拖动旋钮看亮度变化，拆开核对耳罩、头梁和另配零件。秘方可打印、保存长图或扫码打开。每位访客从新标签页打开首页，以隔离材料和对话。

默认版用气泡接待、横向画布、底栏对话，保留原话和前后稿。选择 [展台版](https://speedwell.yaobii.com/make/?style=stage)、[A 气泡](https://speedwell.yaobii.com/make/?style=bubble)、[B 手记](https://speedwell.yaobii.com/make/?style=letter)、[C 横桌](https://speedwell.yaobii.com/make/?style=folio) 可在同一标签页点排版名循环对照。正式入口没有切换按钮。布局仍可由 YY 选择。

## 哪些会真的变化

- 选材、设计师和拆解限制影响候选。九种设计提供可改参数的矢量草图、用料和做法。其中耳语灯、琥珀屏、织光匣、星穹舱使用四套预先建立的 WebGL 模型，可操作、拆合并响应对应参数。其余旧物提供具体想法、用料和第一步。效果参考图只作参考。
- 浏览器会话保存本页的材料和各稿。二维码在本机生成。链接的井号后只带预定义的作品、版本、设计师、参数和选材编号。观众拿到的链接可以转发，不带聊天原文。手机首次打开有修改的秘方会先看到对应草图，可从左上进入这稿的三维结构。旋转角度和临时试灯亮度只用于预览。
- 数量是这份方案计划复用的部件数和另配材料项。尺寸、电气、工艺和可制造性需打样核对。没有工坊下单、真实相机识别或减排量估算。

## 本机与公网分开

- `public/` 是站点源码。`build/` 是静态发布包，和离线演示共用，改稿在浏览器完成。页面运行无需远程模型、CDN 或上传照片。扫码打开公网链接需要网络。
- `personal/` 是本人电脑用的构建，配 [本机服务](server/README.md)。只在 `127.0.0.1:4374` 启用。仅限参赛者本人操作，模型可提出建议和参数，画布核对并执行。无网络、超出调用上限或 12 月 13 日 17:30（GMT+8）以后可继续本地改稿。勿发布此目录和服务、共享端口或向访客转发活动额度。见 [OpenDev 规则](https://credits.next-router.org/policy)。
- `shared/stem.js` 和 `shared/states/` 位于 `public/`，整合了 Claude Code 独立稿的枝条、叶子和手绘状态。`public/make/` 管选物、对话、可操作画布和跨页交接。`public/work/catalog.js` 供草图材料单、拆解和带走页共用。`public/make/recipe-code.js` 的编号是已发出二维码的兼容协议，旧编号不可重排。
- 关于页保留素材和本地字体许可。第三方物理、三维和二维码库保留原授权。

## 构建与验证

使用仓库锁文件中的 jsdom、Node 22.22.2 或 24.15.0 以上的同系列版本、Python 3.11+ 和 esbuild 0.25.12。已有可用的 `esbuild` 可直接设置 `ESBUILD` 为其绝对路径。以下命令从仓库根开始。

```sh
npm ci --ignore-scripts
cd expo
node --test tests/*.mjs
python3 -I -B tests/server_test.py
python3 -B ops/build.py
python3 -B ops/build.py --personal
(cd build && shasum -a 256 -c ../qa/site.sha256)
(cd personal && shasum -a 256 -c ../qa/private.sha256)
```

两组测试均不消耗活动额度。本机服务测试使用模拟模型和临时目录。构建只处理 `public/` 静态资源，并核对本机引用、密钥模式、链接和入口脚本。新加中文文案需更新字形时使用本机已安装的霞鹜文楷，运行 `uv run --no-project --with fonttools --with brotli python ops/subset.py` 后重建。`ops/documents.py` 供现场资料生成，另需本轮的私有截图与已解码二维码，不参与站点构建。

```sh
yy resource start speedwell-expo-public --task speedwell-expo --ttl 46800 -- python3 -I -B -m http.server 4372 --bind 127.0.0.1 --directory "$PWD/build"
yy resource start speedwell-expo-presenter --task speedwell-expo --ttl 46800 -- python3 -I -B "$PWD/server/design.py" --site "$PWD/personal"
```

两个启动器也能直接打开下载包里的副本。演示结束可用 `yy resource stop speedwell-expo-public` 和 `yy resource stop speedwell-expo-presenter` 关闭。如在 Downloads 启动，运行期间请保留该目录。

## 公网访问统计

仅公开构建的 HTML 加载 `shared/analytics.js`。脚本只在 speedwell.yaobii.com 请求 [Umami](https://analytics.yaobii.com/websites/e327bf21-1dc6-4cba-88a1-ac191b4a27c4)，本地和离线预览不发统计请求。按实际文档路径记浏览，忽略查询参数和井号后的分享内容。首页过场由嵌入的目标页自己上报，保留 `boarding-transition` 供返回时识别首页。勿再插入第二份脚本。公网 CSP 只额外允许统计脚本和采集地址，API 仍关闭。

## 发布

本机 Chrome 验过目标静态包后，从 `expo/` 运行 `bash ops/publish.sh releases/当前版本号`，先手工核对服务器现用目标。脚本限制上传范围、逐文件比对 SHA-256、原子切换、从公网再验关键资源和关闭的 API。如回读失败会恢复上一版。已发布的版本号写入本机 `qa/releases.log`。公网配置和人工回退见 yaobii-system 的 `infra/runbooks/speedwell-expo.md`。仅有正式发布授权时操作，避免将仓库根构建或原型目录当作发布包。
