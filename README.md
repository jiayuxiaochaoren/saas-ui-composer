# SaaS UI Composer

针对 **SaaS 和后台管理系统** 的 Codex Skill。读懂现有项目的角色、数据和操作，再决定首屏该展示什么、哪些区域随选择联动、哪些区域应独立排版。随附可离线操作的 Orbit 工作台和四套业务模板。

A Codex skill for designing and reviewing SaaS dashboards and internal tools. Includes offline, interactive templates, a rule-based layout planner and browser checks. The skill and examples are written in Chinese.

[下载 Skill](https://github.com/jiayuxiaochaoren/saas-ui-composer/releases/latest/download/saas-ui-composer.zip) · [安装](#安装) · [页面设计流程](saas-ui-composer/references/page-layout.md) · [编排器输入](saas-ui-composer/references/brief.md) · [MIT](LICENSE)

## 在线体验

**[打开 Orbit 订阅工作台](https://jiayuxiaochaoren.github.io/saas-ui-composer/)**　·　[主题配色](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=appearance)　·　[组件参考](https://jiayuxiaochaoren.github.io/saas-ui-composer/#catalog)　·　[自定义编排](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner)

点击下图进入黑透白主题的组件参考页。选择回访时间线上的客户，日程详情会同步更新。也可以在[续费跟进](https://jiayuxiaochaoren.github.io/saas-ui-composer/#renewal)切换客户、填写联系记录，查看队列与进度的变化。无需登录，演示数据刷新后还原。

[![Orbit 订阅工作台 · 黑透白主题的组件参考页，展示回款、日程、商机、按钮与标签](previews/catalog.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/#catalog)

## 四套后台截图

点击图片查看原图。还可以在订阅工作台的[模板截图](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=templates)中切换业务模块，比较不同任务下的信息层级。

| 生产监控 · 值班总览 | AICS Studio · 视频解说制作总览 |
| --- | --- |
| [![当班产出、未恢复报警与产线工位矩阵](previews/production-overview.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/previews/production-overview.png) | [![上次剪辑、项目分布、处理任务和待审核版本](previews/aics-overview.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/previews/aics-overview.png) |
| [产线监控](previews/production.png) · [设备台账](previews/devices.png) · [报警处置](previews/alerts.png) | [项目库](previews/aics-projects.png) · [时间轴](previews/aics-timeline.png) · [音乐库](previews/aics-music.png) · [任务中心](previews/aics-tasks.png) |
| **商家后台 · 店铺概览** | **招聘台 · 招聘总览** |
| [![销售趋势、商品表现、渠道贡献和订单履约](previews/commerce-overview.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/previews/commerce-overview.png) | [![岗位进度、面试安排、阶段停留与团队历史指标](previews/hiring-overview.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/previews/hiring-overview.png) |
| [商品表现](previews/products.png) · [订单管理](previews/orders.png) · [履约分析](previews/fulfillment.png) | [候选人](previews/hiring-candidates.png) · [岗位](previews/hiring-jobs.png) · [面试日程](previews/interviews.png) |

GitHub Pages 仅开放订阅工作台交互。视频解说截图来自新版 AICS Studio，使用公开版插画和模拟波形。下载包里的视频模板是轻量离线版。

## 安装

下载上方压缩包，解压后将其中的 `saas-ui-composer` 文件夹放进个人技能目录或项目的 `.agents/skills/`。检查文件夹下能直接看到 `SKILL.md`。也可以克隆仓库，从源码安装到个人目录。

```sh
git clone https://github.com/jiayuxiaochaoren/saas-ui-composer.git
cd saas-ui-composer
mkdir -p "$HOME/.codex/skills"
test ! -e "$HOME/.codex/skills/saas-ui-composer" && cp -R saas-ui-composer "$HOME/.codex/skills/"
```

上面的命令遇到已有安装时会跳过复制。保留本地改动后再更新。打开一个新的 Codex 会话，在目标项目中试试这条指令。

> 用 $saas-ui-composer 改造订单售后页。客服逐单核对退款凭证，主管看超时分布。保留现有权限、查询参数与导出。分别检查 390、1440、2560 px 的首屏、队列只剩两项和长筛选值。

## 在本地预览

下载并解压后，直接用浏览器打开 `saas-ui-composer/assets/orbit.html`，无需构建或登录。侧栏可切换工作区，选择「自定义编排」可以调整业务场景和字段。源码仓库也提供 `index.html`。

### 一个例子，续费跟进

初次打开时，左侧队列标出当前客户，详情栏复述客户名。切换客户会更新席位、历史和回款，右侧批次概览仍统计整批客户。已完成记录把简短结论与历史合在一起。销售看板则只对齐阶段头，各列按工作量自然结束。

![续费跟进的客户队列、选中客户、证据和整批概览](previews/renewal-aligned.png)

### 离线业务模板

保留技能目录中的五个 HTML 文件，点击左上角的场景名切换。按 Ctrl K 或 ⌘ K 搜索模块和记录。打开下载版即可在本机操作，页面使用模拟数据。最新代码请使用仓库主分支，发行包按版本更新。

| 离线文件 | 可以尝试的操作 | 相关截图 |
| --- | --- | --- |
| `production.html` | 选产线与班次，确认告警、登记处置、复核恢复 | [移动端](previews/production-mobile.png) · [宽屏](previews/production-wide.png) · [设备清单](previews/equipment-hover.png) |
| `commerce.html` | 按期间和渠道分析销售，追查订单，模拟发货和导出 | [移动端](previews/commerce-mobile.png) · [宽屏](previews/commerce-wide.png) |
| `hiring.html` | 切换岗位、阶段和名片视图，查看履历、改约面试、推进阶段 | [移动端](previews/hiring-mobile.png) · [宽屏](previews/hiring-wide.png) |
| `studio.html` | 选中分镜改字幕，到曲库试听并应用配乐，返回原版本 | [项目列表](previews/projects.png) · [六轨时间轴](previews/timeline.png) · [配乐](previews/music.png) · [移动端](previews/timeline-mobile.png) |

对照[操作记录](previews/operation-log.png)、[行内详情](previews/store-log.png)和[角色权限](previews/roles.png)，了解如何组织[独立页面和页内操作](saas-ui-composer/references/admin-composition.md)。不同数据条件下也可以调整首屏，参见[仅提供报警状态](previews/production-variant.png)、[无渠道和商品图片](previews/commerce-variant.png)、[大批量筛选且无排期](previews/hiring-variant.png)。

用[生产监控编排器](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner&scene=production)删除工艺顺序字段，观察简报变化。布局选择、组件和权限取舍见[业务场景编排](saas-ui-composer/references/domain-layouts.md)，上游实现对照见 [Square UI 场景索引](saas-ui-composer/references/square-atlas.md)。

## 订阅工作台与参考库

[体验续费跟进](https://jiayuxiaochaoren.github.io/saas-ui-composer/#renewal) · [宽屏局部](previews/renewal-aligned.png) · [常用桌面](previews/renewal-desktop.png) · [手机详情](previews/renewal-mobile.png) · [页面编排与验收](saas-ui-composer/references/page-layout.md)

双击 `index.html` 查看本地示例。完整离线版 `orbit.html` 可以单独打开，已包含脚本、样式、图标和图标许可。示例业务日期固定在 2026 年 11 月 30 日。金额是人民币，日程使用北京时间。数据均为模拟数据，编辑结果与密度在刷新时还原。默认使用「黑透白」。链接中的 `theme` 可以指定其他配色，在外观设置中选择「恢复默认」即可回到黑透白。

| 想看什么 | 打开 |
| --- | --- |
| 等尺寸骨架、四种加载动画、局部刷新、报表进度和下载 | [加载与进度](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=loading) · [桌面](previews/components-loading.png) · [移动端](previews/components-loading-mobile.png) |
| 拆分按钮、快捷菜单、状态徽标、审批、收藏、标签增删 | [按钮与标签](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=actions) · [预览](previews/components-actions.png) |
| 半选、列显隐、排序、范围联筛、批量复核与撤销 | [批量处理](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=batch) · [预览](previews/components-batch.png) |
| 选择或拖放 CSV、核对列映射与行级错误、模拟导入 | [文件导入](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=imports) · [预览](previews/components-import.png) |
| 在一个页面操作组件，点时间线看日程，试用商机卡、热力图、筛选和状态 | [组件参考](https://jiayuxiaochaoren.github.io/saas-ui-composer/#catalog) |
| 查看和下载 32 个常用图标，四种样式 | [业务图标](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=icons) · [图标预览](previews/icons.png) |
| 查看黑透白主题下的工作台 | [组件参考](previews/catalog.png) · [回款概览](previews/orbit-overview.png) · [外观设置](previews/appearance.png) |
| 查看细节与设计依据 | [日程](previews/schedule-detail.png) · [商机](previews/lead-detail.png) · [回款](previews/receipt-detail.png) · [Base UI 组件对照](saas-ui-composer/references/base-ui.md) |
| 模拟登录、退出，切换通知，试验保存失败和重试 | [登录与开关](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=access) · [预览](previews/access.png) |
| 试用仪表、瀑布图、直方图、箱线图、交叉热力图并核对来源 | [回款分析](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=charts) · [预览](previews/charts.png) |
| 从 19 个场景切换 16 种布局，补充项目组件，导出 JSON 和 CSS | [自定义编排](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner) |
| 切换十套场景主题、四套经典配色与两种密度，导出主题 CSS | [外观设置](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=appearance) · [配色说明](saas-ui-composer/references/themes.md) |
| 核对数据与操作 | [回款概览](https://jiayuxiaochaoren.github.io/saas-ui-composer/#overview) · [明细](https://jiayuxiaochaoren.github.io/saas-ui-composer/#ledger) · [销售管道](https://jiayuxiaochaoren.github.io/saas-ui-composer/#pipeline) · [续费跟进](https://jiayuxiaochaoren.github.io/saas-ui-composer/#renewal) · [跟进日程](https://jiayuxiaochaoren.github.io/saas-ui-composer/#schedule) |
| 检查超宽屏与下拉细节 | [销售管道](previews/pipeline-wide.png) · [续费详情](previews/renewal-wide.png) · [已跟进](previews/renewal-done.png) · [窄桌面](previews/renewal-narrow.png) · [2 倍下拉控件](previews/select-2x.png) |

## 用在另一个项目

遇到组件库未收录的需求，先看[如何沿用项目规格](saas-ui-composer/references/component-design.md)。在[视频编排器](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner&scene=studio)展开「补充项目组件」，参照[实拍样例](previews/studio-planner.png)输入控件名、交互方式和现有参照。切换查看与编辑，比较控件规格、动作权限与恢复方式。复用同一份 `system` 即可对照不同页面的尺寸和颜色。命令行支持 `node saas-ui-composer/scripts/compose.js brief.json --css`。

Codex 从实际项目中提炼任务和字段。命令行工具接收结构化输入，输出布局建议和验收方法。以下示例可从仓库根目录直接运行，使用 Node.js 18 或更高版本。

```sh
node saas-ui-composer/scripts/compose.js --text <<'JSON'
{
  "role": "客户成功专员",
  "entity": "订阅",
  "goal": "按到期日逐一核对客户并记录结果",
  "intent": "triage",
  "fields": {"deadline":"expiresAt","owner":"assignee","stage":"status"},
  "access": "write"
}
JSON
```

参考 [技能入口](saas-ui-composer/SKILL.md)、[上游案例对照](saas-ui-composer/references/reference-atlas.md)、[模板索引与迁移注意事项](saas-ui-composer/references/templates.md)。可用 [控件样式](saas-ui-composer/assets/controls.css) 与 [几何检查脚本](saas-ui-composer/scripts/geometry-audit.js) 独立校验项目。

[所有控件的间距与交互状态](saas-ui-composer/references/craft.md#内容边界与状态检查)按角色决定对齐轴。可以在[跨状态测量](saas-ui-composer/references/reference-atlas.md#跨状态测量)中使用常态基线检查四边距离、内容位置和实际命中区域。

## 更新与复测

编辑 `demo/`、`index.html` 或共享编排脚本后，在项目根目录重建单文件模板。以下检查使用 Node 18+，浏览器测试需要可加载的 Playwright 和本地浏览器。可用 `CHROMIUM` 指定 Chromium 可执行文件。

```sh
node scripts/build-scenes.cjs
node scripts/build-sample.cjs
node scripts/build-scenes.cjs --check
node scripts/build-sample.cjs --check
node --test tests/*.test.cjs
```

浏览器测试从仓库根目录运行。按需安装 Playwright 和浏览器，离线示例本身没有这些依赖。

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium webkit
node tests/scenes.cjs
node tests/admin.cjs
node tests/activity.cjs
node tests/roles.cjs
node tests/production.cjs
node tests/commerce.cjs
node tests/hiring.cjs
node tests/studio.cjs
node tests/loading-library.cjs
node tests/action-library.cjs
node tests/batch-library.cjs
node tests/import-library.cjs
node tests/access-library.cjs
node tests/chart-library.cjs
node tests/scene-contrast.cjs
node tests/browser.cjs
node tests/surfaces.cjs
ENGINE=webkit node tests/surfaces.cjs
node tests/layout.cjs
ENGINE=webkit node tests/layout.cjs
node tests/geometry.cjs
ENGINE=webkit node tests/geometry.cjs
node tests/templates.cjs
node tests/themes.cjs
```

更新模板截图和编排器缩略图后，重新打包 Orbit。

```sh
node scripts/preview-scenes.cjs
node scripts/build-sample.cjs
node scripts/preview-themes.cjs
```

`layout.cjs` 检查业务范围、主从切换、筛选、对齐边和看板自然列高，并注入错位与错绑验证检查有效。`browser.cjs` 验证业务流程与编排器，`geometry.cjs` 检查 320–3440 CSS px 的页面和弹窗，并扫描未标记的整行操作。`surfaces.cjs` 比较交互前后的内容位置与四边留白，含[宽屏销售管道的悬停效果](previews/orbit-pipeline-hover.png)。`templates.cjs` 独立打开打包的技能样例。`themes.cjs` 抽测主题变量、纯色背景文字对比度和切换行为。`preview-themes.cjs` 将离线模板中的同一组业务卡片并排渲染到对照图。`preview-scenes.cjs` 从四个实际场景生成预览和缩略图。只改编排规则时可跳过截图生成，运行 `build-sample.cjs` 同步离线版。`scenes.cjs` 验证两个入口的模板、图标与编排选项。`admin.cjs` 验证模块导航、前进后退、角色权限、记录搜索与移动端抽屉。`activity.cjs` 和 `roles.cjs` 验证共享列表和权限对照。四个业务测试独立执行操作流程，`scene-contrast.cjs` 抽检实体背景上的文字。设置 `ENGINE=webkit` 可在 WebKit 复测这些脚本。

### GitHub Pages

运行 `node scripts/build-sample.cjs --pages` 生成 `dist/pages/`。使用 `node scripts/preview-orbit.cjs` 从这份构建重拍 README 的黑透白工作台截图。运行 `node tests/pages.cjs` 检查订阅台与静态截图入口。发布目录只包含 Orbit 入口、许可、`.nojekyll` 和 [截图清单](scripts/pages-gallery.cjs) 中的 PNG。视频截图与离线模板分开维护。

站点使用 `gh-pages` 分支根目录。更新时将上述发布目录同步到该分支，发布后可用 `node tests/pages.cjs --live` 检查 README 的线上入口。

## 许可与致谢

原创代码、文档和插画使用 [MIT License](LICENSE)。设计方法参考了 [Dashboard Design Skill](https://github.com/abdiraimov-otabek/dashboard-design-skill) 和 [Square UI](https://github.com/zerostaticthemes/square-ui)。[场景索引](saas-ui-composer/references/square-atlas.md)记录了观察结果和参考版本。上游模板的源代码与素材适用各自的许可。

本项目独立编写示例。动作图标从 [Phosphor](https://github.com/phosphor-icons/react) 按需内嵌，保留 [MIT 许可](demo/PHOSPHOR-LICENSE.txt)。`demo/phosphor.json` 是离线子集，共 174 个图标，图标页按四类业务展示其中 32 个。仅在增加新图形时，需准备 `@phosphor-icons/react@2.1.10`、React 和 React DOM，运行 `node scripts/import-phosphor.mjs` 再重新打包。设备、商品和候选人插画由本地 SVG 绘制。
