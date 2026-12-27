# SaaS UI Composer

给 Codex 使用的 SaaS 与后台界面设计工具。它从角色、数据和操作流程出发，规划页面，优先复用项目已有组件。随附 **Orbit 体验中心、独立组件库和 12 套离线业务模板**。

A Codex skill for designing and refining SaaS dashboards and internal tools, with standalone UI components and interactive examples in Chinese.

[下载已发布版本](https://github.com/jiayuxiaochaoren/saas-ui-composer/releases/latest/download/saas-ui-composer.zip) · [安装](#安装) · [一句话改版](#一句话改版) · [组件用法](saas-ui-composer/components/README.md) · [离线模板](#离线模板) · [MIT](LICENSE)

## v1.8.5 更新

- [跨业务选型](saas-ui-composer/components/transfer185.md)覆盖全部 99 个可自动匹配的组件。用 `node saas-ui-composer/scripts/library.js portability` 查看各自需要的数据、支持的动作、原场景限制和可迁移用途。按字段在业务中的含义匹配，保留权限、计量单位和提交约束。
- [五种业务流程](saas-ui-composer/components/workflows.md)支持单据录入、主从核对、连续办理、规格分配和关联追溯。配合[日期、时间和选择控件](saas-ui-composer/components/form-editors.md)，可以沿用已有表单的字段、校验和提交逻辑。
- [候选试接](saas-ui-composer/references/selection184.md)分别记录推荐、试接和成品实际使用情况。[页面验收](saas-ui-composer/references/page-quality.md)检查对齐、图册、控件边界和真实交互结果。没有完整匹配时，保留业务内容与操作，定制区域单列。

## 在线体验

[Orbit 订阅工作台](https://jiayuxiaochaoren.github.io/saas-ui-composer/) · [组件参考](https://jiayuxiaochaoren.github.io/saas-ui-composer/#catalog) · [主题配色](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=appearance) · [自定义编排](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner) · [行川物流调度](https://jiayuxiaochaoren.github.io/saas-ui-composer/dispatch.html)

| [SONO 电商仪表盘](https://jiayuxiaochaoren.github.io/saas-ui-composer/sono/?edition=library) | [弦光 CRM](https://jiayuxiaochaoren.github.io/saas-ui-composer/xg/?edition=library) |
| --- | --- |
| [![SONO 店铺概览，实付总额、销售趋势与订单履约](previews/sono-library.png)](previews/sono-library.png) | [![弦光销售工作台，本月签约、今日跟进与商机阶段](previews/xg-library.png)](previews/xg-library.png) |
| 切换原版、重排版和组件版。从销售趋势选一天，查订单并模拟发货。[查看源码](examples/sono/) | 切换原版和组件版。从客户档案跟进商机，到[销售分析](https://jiayuxiaochaoren.github.io/saas-ui-composer/xg/?edition=library#reports)按客户查合同。[查看源码](examples/xg/) |

两套示例可独立运行。切换版本时保留当前业务记录和筛选条件。打开「组件清单」可以查看当前页面实际使用的组件。演示均使用模拟数据，无需登录。在线入口和下载包随版本发布，未上线的示例可按源码目录中的说明在本机运行。

<details>
<summary>更多交互示例</summary>

- [续费跟进](https://jiayuxiaochaoren.github.io/saas-ui-composer/#renewal)中选一位客户，填写联系记录，观察队列与进度的变化。
- 从[派车工作台](https://jiayuxiaochaoren.github.io/saas-ui-composer/dispatch.html#dispatch)指派车辆，发车后进入[在途追踪](https://jiayuxiaochaoren.github.io/saas-ui-composer/dispatch.html#tracking)。在[双向线路卡](https://jiayuxiaochaoren.github.io/saas-ui-composer/dispatch.html#routes)和[线路地图](https://jiayuxiaochaoren.github.io/saas-ui-composer/dispatch.html#routes?view=map)之间切换，核对同一路线的运单。
- 在[运输线路编排器](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=planner&scene=routes)里去掉站点坐标，观察地图选型如何变化。
- 试用[业务控件](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=business)、[展示卡片](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=cards)、[批量处理](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=batch)和[文件导入](https://jiayuxiaochaoren.github.io/saas-ui-composer/?tool=imports)。

[![Orbit 黑透白主题，业务卡片与展示卡片](previews/catalog.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/#catalog)

</details>

## 安装

**一句话安装**　复制给 Codex

> 请从 https://github.com/jiayuxiaochaoren/saas-ui-composer 的最新正式 Release 下载 saas-ui-composer.zip，核对同版清单的 SHA-256 后安装到我的个人技能目录，遇到已有安装先保留，完成后告诉我版本和安装位置。

**一句话更新**　复制给 Codex

> 请检查本机 saas-ui-composer 与 https://github.com/jiayuxiaochaoren/saas-ui-composer 最新正式版，先告诉我安装位置、项目锁和版本差异，等我确认具体版本后再备份升级并验证，旧版没有管理脚本时按仓库的迁移说明操作。

从 v1.5.0 起，使用时每天自动检查一次，确认后才升级。旧版用户需先执行一次上面的更新提示。也可以说「锁定当前项目的 UI Skill 版本」或「查看可回滚的备份」。[版本管理与旧版迁移](saas-ui-composer/references/versions.md)

手动安装请解压发行包，将整个 `saas-ui-composer` 文件夹放到个人目录 `~/.codex/skills/` 或项目的 `.agents/skills/` 下。确认文件夹内直接包含 `SKILL.md`，然后打开新的 Codex 会话。版本管理需要 Python 3.9 或更高版本，命令行编排和组件导出使用 Node.js。

<details>
<summary>从仓库源码安装</summary>

```sh
git clone https://github.com/jiayuxiaochaoren/saas-ui-composer.git
cd saas-ui-composer
mkdir -p "$HOME/.codex/skills"
test ! -e "$HOME/.codex/skills/saas-ui-composer" && cp -R saas-ui-composer "$HOME/.codex/skills/"
```

已有同名目录时跳过复制。独立示例的源码位于仓库的 [examples](examples/) 目录，安装包包含技能、组件库和离线页面。

</details>

## 一句话改版

> 用 $saas-ui-composer 改造订单售后页。客服逐单核对退款凭证，主管看超时分布。保留现有权限、查询参数、导出和品牌色，优先复用项目已有组件。

整页优化默认采用**现代精致**模式。需要限制改动范围时，加上「只调整间距」「保留布局，提升质感」或「先给我三版预览，暂时不改代码」。[改版幅度](saas-ui-composer/references/redesign.md)决定可以改哪些区域，[设计模式](saas-ui-composer/references/design-modes.md)决定页面的视觉表现。

## 独立组件库

Orbit 用来查看和体验组件。业务项目可以直接引入同一份样式、图形和交互代码，无需加载 Orbit。目录收录 **109 个可复用组件和 15 项交互参考**。其中 99 个组件可参与自动匹配，具体候选取决于页面的字段、操作和权限。

例如，SONO 的商品排行和 CRM 的客户排行共用 `ui-ranking`，点击后分别查看商品订单和客户合同。两套示例按组件编号去重后共用 **13 种组件**。CRM 的签约额与回款额需要同时对照，因此保留双线图。

在目标项目中按需导入筛选、表格与分页组件。以下命令使用个人目录中的安装版本。

```sh
LIB="$HOME/.codex/skills/saas-ui-composer/scripts/library.js"
node "$LIB" inspect ui-table
node "$LIB" add ui-filters ui-table list-pagination --out ./src/orbit-ui
```

[接入示例](saas-ui-composer/components/README.md) · [按区域选择组件](saas-ui-composer/references/region-reuse.md) · [表格与详情](saas-ui-composer/components/control-props.md) · [趋势与排行](saas-ui-composer/components/plot-props.md) · [页面布局](saas-ui-composer/references/page-layout.md)

## 离线模板

解压后用浏览器打开 `saas-ui-composer/assets/orbit.html`。保留同目录的 HTML 文件即可在模板间切换。打开 `modes.html` 可用同一批数据对比经典稳健、现代精致、品牌特色和创意探索四种模式。

| 场景 | 可尝试的操作 |
| --- | --- |
| [电商](saas-ui-composer/assets/commerce.html) · [财务与资产](saas-ui-composer/assets/finance.html) · [CRM](saas-ui-composer/assets/crm.html) | 从趋势查订单、核对资金流水、跟进合同回款 |
| [物流调度](saas-ui-composer/assets/dispatch.html) · [生产监控](saas-ui-composer/assets/production.html) · [医疗管理](saas-ui-composer/assets/medical.html) | 按运力派车、处置设备告警、切换病区分配床位 |
| [AI Agent](saas-ui-composer/assets/agent.html) · [项目协作](saas-ui-composer/assets/project.html) · [出海工作台](saas-ui-composer/assets/launch.html) | 查看工具调用、检查任务依赖与负载、对比首屏方案 |
| [招聘台](saas-ui-composer/assets/hiring.html) · [智能家居](saas-ui-composer/assets/home.html) · [视频解说](saas-ui-composer/assets/studio.html) | 推进候选人、调整房间场景、编辑分镜字幕 |

在离线 Orbit 的主题实验室里选电商仪表盘，可固定数据和配色，对比极简专业、柔和悬浮、精密工业、沉浸暗色、编辑工作站和空间控制六种视觉风格。[模板说明](saas-ui-composer/references/templates.md) · [主题配色](saas-ui-composer/references/themes.md)

## 许可与致谢

原创代码、文档与插画采用 [MIT 许可](LICENSE)。图标许可见 [Phosphor](demo/PHOSPHOR-LICENSE.txt) 和 [Lucide](demo/LUCIDE-LICENSE.txt)。

设计研究参考了 [Dashboard Design Skill](https://github.com/abdiraimov-otabek/dashboard-design-skill)、[Square UI](https://github.com/zerostaticthemes/square-ui) 和 [DawnUI](https://github.com/csuyincs-creator/dawnui/blob/adbee9041d7f74d7f44da250656eef1cdcaa86be/LICENSE.md)。上游作品沿用各自许可，详见[场景索引](saas-ui-composer/references/square-atlas.md)与[交互索引](saas-ui-composer/references/dawn-patterns.md)。
