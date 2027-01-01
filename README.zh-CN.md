# SaaS UI Composer

[English](README.md) · 简体中文 · **v1.10.12** · [安装](#安装) · [下载](https://github.com/jiayuxiaochaoren/saas-ui-composer/releases/latest) · [组件参考](https://jiayuxiaochaoren.github.io/saas-ui-composer/#catalog) · [MIT](LICENSE)

用 Codex 设计、实现和评审 SaaS 后台、数据看板与内部工作台。告诉它谁在使用页面、要做什么判断、能修改哪些内容。Codex 可以复用项目已有的设计系统，按任务定制界面，再用实际记录核对操作流程。

**试试同一个排行组件在两种产品里的用法。** 两个演示均为中文界面，使用模拟数据。

| [SONO · 店铺概览](https://jiayuxiaochaoren.github.io/saas-ui-composer/sono/?edition=library) | [弦光 CRM · 销售工作台](https://jiayuxiaochaoren.github.io/saas-ui-composer/xg/?edition=library) |
| --- | --- |
| [![SONO 店铺概览中的销售趋势与热销商品](previews/sono-library.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/sono/?edition=library) | [![弦光 CRM 销售工作台中的签约目标、今日跟进与商机阶段](previews/xg-library.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/xg/?edition=library) |
| 在「热销商品」中选一款商品，查看对应订单。[源码](examples/sono/app.mjs) | 打开[销售分析](https://jiayuxiaochaoren.github.io/saas-ui-composer/xg/?edition=library#reports)，在「本月签约客户」中选一位客户，查看对应合同。[源码](examples/xg/crm-reports.js) |

在显示排行的页面打开「组件清单」，即可找到 `ui-ranking`。切换「原版」和「组件版」，可以用同一批记录对比两种实现。

## 安装

复制下面这句话给 Codex。

> 请从 https://github.com/jiayuxiaochaoren/saas-ui-composer 最新正式版安装 saas-ui-composer，用同版 saas-ui-composer.json 核对 ZIP 包的字节数和 SHA-256。已有安装请保留原样。完成后告诉我安装版本和路径。

手动安装时，对照[发行清单](https://github.com/jiayuxiaochaoren/saas-ui-composer/releases/latest/download/saas-ui-composer.json)核验[安装包](https://github.com/jiayuxiaochaoren/saas-ui-composer/releases/latest/download/saas-ui-composer.zip)后解压。将整个 `saas-ui-composer/` 文件夹放到个人目录 `~/.codex/skills/` 或项目目录 `.agents/skills/` 下。确认该文件夹内直接包含 `SKILL.md`，然后打开新的 Codex 会话。

**可选商业模板。** Codex Skill 采用 MIT 许可，可免费使用。PACE Pro 和 Side A Pro 是单独授权的商业前端模板，每套所选版本含 24 个中英文页面。可先查看[电商订单队列](https://saasuicomposer.com/showcase/pace-orders.html)或[版税账单核对](https://saasuicomposer.com/showcase/side-a-royalties.html)案例。

## 在项目里试用

**改造已有页面**

> 用 $saas-ui-composer 优化退款队列。客服需要逐单对照退款申请和凭证，只有主管可以批准。保留现有筛选、接口调用和权限。验证从详情返回后，选中行与键盘焦点能否恢复。

**定制业务视图**

> 用 $saas-ui-composer 设计只读的设备检修排期页。把各台设备的任务放在同一时间轴上，便于值班员发现时段冲突。桌面端在时间轴旁显示选中任务，手机端打开可返回的详情页。复用项目已有的日期选择器。

## 命令行用法

命令行编排和组件导出使用 Node.js。以下示例假设技能已安装在个人目录。项目安装时，将 `S` 改为实际技能目录。

### 编译页面

将下面的简报保存为 `brief.json`。将 `rows` 设为 `host`，即可由项目自主安排各个区域。省略 `vision` 可采用建议布局。

```json
{
  "goal": "按状态与负责人核对退款申请。",
  "access": "read",
  "scopes": {
    "退款申请": {
      "id": "refunds",
      "primary": true,
      "needs": ["table"],
      "fields": { "record": "申请编号", "stage": "状态", "owner": "负责人" }
    }
  },
  "vision": { "rows": "host" }
}
```

```sh
S="${CODEX_HOME:-$HOME/.codex}/skills/saas-ui-composer"
node "$S/scripts/design.js" brief.json --guide
node "$S/scripts/design.js" brief.json --out ./orbit
```

`--guide` 只核对简报，不写文件。为 `--out` 指定新目录，导出 CSS、浏览器脚本、匹配到的控件和 `decision.json`。页面结构、路由、数据和服务端权限校验由项目负责。

[设计参数](saas-ui-composer/references/design.md) · [多页应用](saas-ui-composer/references/product.md) · [自主设计](saas-ui-composer/references/independent.md) · [浏览器走查](saas-ui-composer/references/page-review.md)

### 按需导出组件

```sh
S="${CODEX_HOME:-$HOME/.codex}/skills/saas-ui-composer"
node "$S/scripts/library.js" inspect ui-table
node "$S/scripts/library.js" add ui-filters ui-table list-pagination --out ./src/orbit-ui
```

在浏览器端从生成的 `index.mjs` 导入 `mount`，传入获准查看的数据行和稳定的记录编号。提交操作和结果确认由项目负责。详见[表格示例](saas-ui-composer/components/control-props.md)和[组件接入指南](saas-ui-composer/components/README.md)。

离线体验请打开技能目录下的 `assets/orbit.html`。演示和详细参考资料均为中文。

### 验证可操作的页面

对于可写的本地流程，让 Codex 跟踪同一条记录，核对确认、提交、可见回执和刷新后的状态。按[浏览器走查说明](saas-ui-composer/references/page-review.md)保留首稿，修复后用相同条件复测。需要 Playwright、Chromium 和由本地可信脚本描述的业务操作与预期结果。缺少观察记录的项目留待核实。走查目录可能含本地应用副本和测试数据，请妥善保管。

## 升级

版本管理使用 Python 3.9 或更高版本。在目标项目中执行以下命令，查看当前生效版本并预览可用更新。

```sh
S="${CODEX_HOME:-$HOME/.codex}/skills/saas-ui-composer"
python3 -B "$S/scripts/versions.py" status
python3 -B "$S/scripts/versions.py" update
```

确认升级时，在 `update` 命令后追加 `--confirm vX.Y.Z`，将 `vX.Y.Z` 换成核对过的目标版本号后执行。脚本会先备份当前安装。设置 `SAAS_UI_COMPOSER_OFFLINE=1` 可关闭版本查询。详见[项目版本锁、迁移与回滚](saas-ui-composer/references/versions.md)。

## 许可与致谢

原创代码、文档和插画采用 [MIT 许可](LICENSE)。图标分别遵循 [Phosphor](demo/PHOSPHOR-LICENSE.txt) 和 [Lucide](demo/LUCIDE-LICENSE.txt) 的许可。

设计参考了 [Dashboard Design Skill](https://github.com/abdiraimov-otabek/dashboard-design-skill)、[Square UI](https://github.com/zerostaticthemes/square-ui) 和 [DawnUI](https://github.com/csuyincs-creator/dawnui/blob/adbee9041d7f74d7f44da250656eef1cdcaa86be/LICENSE.md)，上游作品沿用各自许可。
