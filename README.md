# 修仙历世 · Cultivation Chronicle

一个 [DSH](https://github.com/deepseek-ai)（DeepSeek Harness）客户端插件：把你在会话里实时烧掉的 token 折算成修为，境界一级一级往上顶。

插件只认一件事实——**这一轮真花了多少 token**。算出来的修为归当前角色所有，删会话不扣分，换设备靠存档带不走的部分写在下面。

## 特性

- **境界推进**：九境累进，炼气起步，飞升封顶。门槛是绝对累计值，每级 ×10。
- **两处入口**：左上浮窗显示当前境界名，第二行是「总修为 / 下一境门槛」；会话头部另有一个境界按钮。点浮窗在面板和当前会话之间来回切，浮窗可拖动，位置记在本机。
- **境界详情**：点面板里的境界名展开全表，已过/当前/未至三色标注，写清每境进入门槛。
- **角色卡**：道号可改，性别男修/女修，跳过上传时按性别在二十张本地贴图里随机取一张。
- **自定义头像**：上传 PNG / JPG / WebP，拖动裁切位置，预览后保存；也可一键退回随机贴图。
- **修行图录**：最多 12 张，单张上限 24 MB。文件按原字节存进 IndexedDB，不重编码、不降清晰度；网格按张数自动排布，最多三行。
- **大图查看**：点缩略图全屏，滚轮 / 双指 / 双击 / ±按钮缩放 1–6 倍，拖拽平移，100% 时左右滑翻页，键盘 ← → + - 0 Esc 全通。
- **双语文案**：中英，跟随 DSH 语言；主题只用 `--dsw-alias-*` 令牌，明暗自动跟壳。

## 境界表

| 境界 | 进入门槛（累计 token） |
| --- | --- |
| 炼气 | 0 |
| 筑基 | 10,000 |
| 金丹 | 100,000 |
| 元婴 | 1,000,000 |
| 化神 | 10,000,000 |
| 合体 | 100,000,000 |
| 大乘 | 1,000,000,000 |
| 渡劫 | 10,000,000,000 |
| 飞升 | 100,000,000,000 |

门槛是累计绝对数。浮窗回答的是「我现在总共多少 / 升到下一境要多少」，比如总修为 173.4M、下一境渡劫，浮窗写 `173.4M / 1B`；面板回答的是「本境区间内走到哪」，写 `本境 73,400,000 / 900,000,000 token` 与 `还差 826,600,000`。合体到渡劫那一段的跨度是 900,000,000。

## 安装

要求 DSH `>=0.2.2-rc.5 <0.3.0`，客户端平台 `web`（浏览器 / Electron 桌面 / Android DSHA WebView 都算）。

```bash
git clone https://github.com/multielement/dsh-cultivation-chronicle.git \
  /sdcard/Download/DSHA/plugins/dsh-cultivation-chronicle
```

在 profile 的 `package.json` 里挂依赖：

```json
"@local/dsh-cultivation-chronicle": "link:/sdcard/Download/DSHA/plugins/dsh-cultivation-chronicle"
```

再把它链进 `node_modules`，DSH 找不到实体包会跳过：

```bash
cd /root/.dsh/profiles/web
ln -sfn /sdcard/Download/DSHA/plugins/dsh-cultivation-chronicle \
  node_modules/@local/dsh-cultivation-chronicle
```

包自带 `cordis.patch.yml`，bundle 会在启动期把 `xiuxian-chronicle` 条目插进布局，不用手写注入。装完刷新页面。

## 使用

1. 打开任意会话，左上是浮窗，用法和状态条一样：点它开面板。
2. 面板里点道号旁边的头像进编辑，改道号、换性别、传头像、加图库。
3. 点境界名看全表。飞升之后面板显示「已至飞升」。
4. 面板里再点浮窗回当前会话，浮窗上会出现 ↩ 图标表示这一步是往回走。
5. 浮窗第二行就是总量对照：左边是累计修为，右边是下一境所需的绝对门槛。

## 数据与存档

- 存档结构版本 4：`character`、`legacyEarnedBySession`、`usageRangesBySession`、`usageFloorBySession`、`earnedBySession`。合并方式是区间求并集 + 水位裁剪，同一段 token 不会因为快照回退被算两遍。
- 主存档写当前 DSH profile 的插件配置；profile 只读时整体退回浏览器本地缓存，并在面板上给出提示。
- 图库二进制只在 IndexedDB（`dsh-cultivation-chronicle.gallery`），存档里只留 `{id, name}` 引用。所以存档搬到另一台机器，图库格会是空的，头像和修为照常。
- 只统计插件加载之后、DSH 通过会话投影上报的新增实际 token。首次看到的旧会话用当次总量做基线，不追缴历史；插件加载前已有的会话不改分。

## 目录结构

```
client.js                客户端全部实现（注册、状态、面板、浮窗、图库、查看器、样式）
index.js                 宿主半侧，声明 volatile 的 stateJson 配置并关掉自动设置页
cordis.patch.yml         bundle 插入条目
locale/{zh,en}.json      文案
lib/assets/portraits/    二十张本地贴图（内容寻址文件名）
assets/portraits/        贴图来源清单与授权说明
icon.svg                 插件图标
verify.mjs               自检脚本，19 条断言
```

## 开发

```bash
node --check client.js
node verify.mjs
```

`verify.mjs` 覆盖存档规范化、区间合并、门槛与境界换算、图库规范化与布局、缩放限幅、文案键对齐、样式令牌、槽位注册与清单字段。改动逻辑后必须跑通再提交。

## 版本记录

逐版见 [CHANGELOG.md](CHANGELOG.md)。

## 贴图来源

二十张头像由图像模型生成，文件名带内容哈希；来源、提示词与授权说明在 [assets/portraits/SOURCES.json](assets/portraits/SOURCES.json) 与 [assets/portraits/LICENSES.md](assets/portraits/LICENSES.md)。

## 许可

MIT，见 [LICENSE](LICENSE)。
