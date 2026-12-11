# 变更记录

本文件按版本倒序记录每一版改了什么。版本号与 `package.json` 的 `version` 字段一一对应；0.5.0 及更早的条目整理自各版本发布包的内容比对，0.5.1 起为逐版实改记录。

## 0.5.9

修正浮窗读数口径：要的是「当前总修为 / 下一境门槛」，不是「本境已得 / 本境所需」。

- 浮窗第二行改为累计值与绝对门槛，紧凑写法（如 `173.4M / 1B`），飞升后回落到「已至飞升」。
- 浮窗标题与 `aria-label` 同源，读屏和悬停提示一致。
- 主面板保留本境界区间读数与「还差 N」，两处各答一个问题：面板看本境进度，浮窗看总量与目标。
- 抽出单一浮窗格式化函数，避免两处再次分叉。

## 0.5.8

修复浮窗和主面板把进度读成百分比的问题——百分比在小数点后没有信息量，看不清自己离下一境还差多少。

- 浮窗第二行改为本境区间数值，紧凑写法。
- 主面板进度文字改为完整数值（如 `本境 73,400,000 / 900,000,000 token`），右侧另起 `还差 826,600,000`。
- 进度条保留百分比宽度，只作为视觉刻度，不再输出数字。

## 0.5.7

修复浮窗显示 `900M` 被误读成总修为的问题。

- 统一两处读数口径：都取当前境界区间内已得与该区间所需。
- 把绝对门槛单独列在境界详情里，累计值不会再被当成区间长度。
- 抽出单一格式化函数，浮窗与面板共用同一套换算。

## 0.5.6

修复上传图片被 Canvas 重编码、放大后糊掉的问题。

- 图录文件改为原字节存入 IndexedDB，不再经 Canvas 压缩；显示时用 `URL.createObjectURL` 直接解码原文件。
- 单张上限放到 24 MB，类型放到 PNG / JPEG / WebP / GIF / BMP / AVIF，张数上限 12。
- 存档只保存 `{id, name}` 引用，不再把 base64 塞进配置；旧的 inline base64 条目仍能正常读取显示。
- 卸载、换图、关闭查看器时收回 object URL，长会话下不泄漏内存。

## 0.5.5

修复大图只能看、不能细看的问题。

- 新增全屏查看器：1–6 倍缩放，双指捏合、滚轮、双击、`+`/`−` 按钮四种方式都行。
- 放大后可拖拽平移，边界按舞台尺寸夹紧，拖不出画面。
- 100% 时左右滑动超过 48px 翻到上一张/下一张，100% 以上滑动只平移不翻页。
- 键盘 ← → + − 0 Esc 全支持；查看器层级压过编辑弹窗。

## 0.5.4

修复境界名是死文字、面板下半截空着的问题。

- 境界名变为按钮，点开列出九境全表，标注已过、当前、未至，并给出每境进入门槛。
- 在角色编辑器里加入图录上传区：多选、逐张删除、一键清空、上限提示。
- 主面板下方新增图录卡片，缩略图按张数自动分列，最多三行，永远撑不出底部。
- 空图录时给一整块可点区域，直接打开编辑器。

## 0.5.3

按「精简掉其他没用的部分」清理噪音。

- 删除侧边栏入口和 `sidebar.panellist` 槽位注册，以及随之而来的 `@deepseek-ai/dsh-client-ui-sidebar` 注入。
- 删除 toast 提示管线，状态统一走面板内状态行。
- 删除重试同步、同步状态文案、profile 版本号、最后上报时间等无消费方的字段。
- 删除不再引用的 CSS、关键帧和重复选择器；修好一处选择器漏掉前导点导致整段样式失效的问题。

## 0.5.2

修复进了修仙面板就回不到会话、只能翻侧边栏的问题。

- 浮窗点击改为双向开关：面板里点它回当前会话（`selectPanel(null)`），其它地方点它开面板。
- 回程状态在浮窗上给出 ↩ 标记，不用猜这一下是进还是出。
- 面板挂载/卸载即「面板是否在屏」，开关不依赖额外路由状态。

## 0.5.1

安装与残留清理。

- 打包产物从工作流里去掉，改为目录 + 符号链接安装，源码改动刷新即生效。
- 清理奖励系统删除后遗留的文案键、样式与存档迁移分支，旧存档读到未知字段直接忽略。

## 0.5.0

砍掉奖励体系，把计分改成区间账本。存档结构升到版本 4。

- 删除奖励列表与每日掉落：`RewardList`、`advanceRewards`、`drawReward`、`dayKey`、`randomDropOffset`、`rewardKey` 全部移除。
- 新增区间计分：`normalizeRanges`、`intervalLength`、`readBlob`，同一段 token 不会因快照回退算两遍。
- 头像补 MIME 校验（`avatarMime`）与解码资源释放（`releaseDecodedAvatar`）。
- 存档字段收敛为 `character`、`earnedBySession`、`usageRangesBySession`、`usageFloorBySession`、`legacyEarnedBySession`。

## 0.4.0

加上自定义头像：上传、裁剪、预览、恢复默认。

- 新增 `upload`、`decodeAvatarFile`、`avatarCrop`、`encodeAvatar`、`crop`、`resetAvatar`、`saveCharacterDraft`、`normalizeAvatar` 等一套头像流程。
- 头像按 8 MB 上限校验，浏览器内裁剪压缩后写进存档草稿，取消不改存档。
- 新增 `Avatar`、`svgAvatar` 两个渲染分支：没有自定义图时用按性别随机贴图，失败时退回内联 SVG。
- 加 `PortraitCredits` 贴图来源说明组件。

## 0.3.1

头像按性别分组随机。

- 新增 `portraitIndexFor`：男修、女修各自一个贴图池，每次加载在对应池里随机取一张。
- 不再提供具体形象选择入口，避免把随机贴图做成换装面板。

## 0.3.0

把计分从「读会话总量」改成「按区间增量记账」，并加每日掉落。存档结构升到版本 3。

- 计分重写：`creditTokens`、`commit`、`observeUsage`、`recordUsageRange`、`readSharedCache`、`persistNow`、`addSafe`、`totalEarned` 取代 `applySessionUsageMap`、`collectSessionIds`、`refreshAllSessions`、`sessionUsageFromList`、`setSync`。
- 新增 `RealmDetails` 境界详情表、`progressText` 进度文案、`cumulativeGate` 累计门槛换算、`compactNumber` 紧凑数字。
- 新增每日掉落机制：`advanceRewards`、`dayKey`、`randomDropOffset`、`rewardKey`。
- 新增 `changeCharacter` 改名与 `unwrapRemote` / `retrySync` 远端存档读取与重试。
- 首次看到旧会话只建基线不补分，插件加载后新会话从其首个投影开始计。

## 0.2.0

最早留档的版本：面板、浮窗、会话头部按钮、侧边栏入口四块界面齐全，带奖励列表与 toast 提示。

- 槽位：`main`、`shell.overlay`、`conversation.session.header.utilities`、`sidebar.panellist`。
- 存档结构版本 2，按会话记录累计修为，合并逻辑简单直接。
- 计分走 `applySessionUsageMap`、`refreshAllSessions`、`sessionUsageFromList`，每次整表重算。
- 奖励系统：静态奖励池 + `normalizeReward` / `rewardCount`，面板里渲染「奖励名 + 描述」列表。
- 提示走 toast 管线，`setSync` 维护同步状态。

## 0.1.x

更早的原型未留发布包，无逐版记录。形态是单面板加一个浮窗，用来验证「会话 token → 修为」这条换算和 DSH 槽位注册方式。
