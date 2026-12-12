# 修仙历世 · Cultivation Chronicle

一个 [DSH](https://github.com/deepseek-ai)（DeepSeek Harness）客户端插件：把你在会话里实时烧掉的 token 折算成修为，境界一级一级往上顶。

插件只认一件事实——**这一轮真花了多少 token**。算出来的修为归当前角色所有，删会话不扣分，换设备靠存档带不走的部分写在下面。

## 特性

- **境界推进**：九境累进，炼气起步，飞升封顶。门槛是绝对累计值，每级 ×10。
- **token 用量统计**：显示全部累计用量，以及按日、月、年查询的日期账本；月度和年度查询同时列出每日用量。模型列表显示 token 数和占全部累计用量的比例，旧存档未归类的修为单独计入总量。“全部”视图的日期账本卡只统计有日期记录的用量，不等同于累计总量。日期按本机时区记录；日期与模型明细只统计启用功能后观察到的新增长量，不回填旧历史；模型归属由宿主投影与用量一起发布：优先取该请求结算消息里实际产出模型的路由，仅在缺失时回落到当次请求头；同一请求的重复上报整段替换，不重复累加，也不读取未发送请求的待选模型。
- **统计入口**：主面板境界名称旁有「用量」按钮；透明主题色弹窗按需打开，平时不占面板空间。支持查看全部累计总量、模型份额和所选日期范围用量。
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

要求 DSH `>=0.2.2-rc.5 <0.3.0`，客户端平台 `web`（浏览器 / Electron 桌面 / Android DSHA WebView 都算）。下例路径是本机实际使用的位置，换成你自己的插件目录即可。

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

改动生效分界：只改 `client.js`（面板、浮窗、统计弹窗）刷新页面即可，宿主按内容哈希重算 bundle rev，浏览器会拉新版；改了 `index.js`、`usage-projection.js`、`cordis.patch.yml` 或 profile 的 `package.json` 必须重启 dsh web 宿主，重启后刷新页面。

## 使用

1. 打开任意会话，左上是浮窗，用法和状态条一样：点它开面板。
2. 面板里点道号旁边的头像进编辑，改道号、换性别、传头像、加图库。
3. 点境界名看全表。飞升之后面板显示「已至飞升」。
4. 面板里再点浮窗回当前会话，浮窗上会出现 ↩ 图标表示这一步是往回走。
5. 浮窗第二行就是总量对照：左边是累计修为，右边是下一境所需的绝对门槛。
6. 点境界名旁的「用量」打开统计窗口：第一张卡是全部累计，下面是各模型 token 数与占比；切「日 / 月 / 年」看当期总量、模型本期数量与每日明细。
7. 统计窗口按需打开、不占面板空间；手机端点右上角关闭，桌面按 Esc 退出。

## 统计口径

三个数各答一个问题，不要互相代入：

| 数 | 口径 | 用途 |
| --- | --- | --- |
| 全部累计 | 所有会话的实测 token 之和，含旧档未归类部分 | 境界进度、模型占比的分母 |
| 日期账本 | 只记插件加载后观察到的新增量，按本机时区日落账 | 日/月/年查询、每日明细 |
| 历史未归类 | 插件升级前已有的修为，没有日期与模型 | 计入累计总量，不伪造日期或模型 |

- 同一请求可能被上报多次（首包、结算、重试）；插件按请求键和 token 区间整段替换，只计一次增长。
- 模型归属优先取该请求结算消息里实际产出模型的路由，缺失才回落到当次请求头；都没记录时归为 `unknown`。
- 月度和年度视图的第二张卡只汇总日期账本，永远小于或等于全部累计；差值就是历史未归类部分。

## 常见问题

**统计窗口数字不动？** 宿主侧 `usage-projection.js` 没装载，或 profile 只读导致存档退回浏览器本地。前者重启 dsh web 宿主，后者在统计窗口顶部会有一行状态提示。

**为什么模型显示 `unknown`？** 结算消息与请求头都没有可用的 provider/model 路由，常见于本地模型或自定义网关。原始 token 仍计入累计总量。

**升级后修为会清零吗？** 不会。旧档修为进入 `legacyEarnedBySession` 与累计总量，只失去日期与模型归属。

**换设备后统计归零？** 修为和头像跟着 DSH profile 存档走；图库二进制只在 IndexedDB，不随存档迁移。

## 数据与存档

- 存档结构版本 5：`character`、`legacyEarnedBySession`、`usageRangesBySession`、`usageFloorBySession`、`usageLedgerBySession`、`earnedBySession`。修为沿用版本 4 的区间求并集 + 水位裁剪；统计账本按会话区间保存本机日期、模型路由和观察时间，合并时重叠区间只计一次。模型占比按全部累计修为计算；旧档没有日期/模型的部分作为「历史未归类用量」计入分母。
- 主存档写当前 DSH profile 的插件配置；profile 只读时整体退回浏览器本地缓存，并在统计窗口提示状态。
- 图库二进制只在 IndexedDB（`dsh-cultivation-chronicle.gallery`），存档里只留 `{id, name}` 引用。所以存档搬到另一台机器，图库格会是空的，头像和修为照常。
- 只统计插件加载之后、DSH 通过会话投影上报的新增实际 token。首次看到的旧会话用当次总量做基线，不追缴历史；插件加载前已有的会话不改分。

## 目录结构

```
client.js                客户端全部实现（注册、状态、面板、浮窗、图库、查看器、样式）
index.js                 宿主半侧，注册 cultivationUsage 投影，声明 volatile 的 stateJson 配置并关掉自动设置页
usage-projection.js      宿主投影实现：按请求聚合 token 用量与产出模型，发布 cultivationUsage
cordis.patch.yml         bundle 插入条目
locale/{zh,en}.json      文案
lib/assets/portraits/    二十张本地贴图（内容寻址文件名）
assets/portraits/        贴图来源清单与授权说明
icon.svg                 插件图标
verify.mjs               自检脚本，27 组检查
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
