# 一套实页走查

先独立缩看成品，记第一眼看见的判断。再放大看关键卡，检查辅助信息有无重复、主次和留白是否服务判断。实点下一步，核对对象与范围。将结果与 trace.reading、trace.observed.reading 对照，若取舍不成立，只修影响最大的区域后复测。

## 首稿和交付前都实跑

用能解析 Playwright 的 Node 运行，必要时指定 CHROMIUM_PATH。给每条关键写操作一份独立的本地 walk.cjs，先固定断言再打开成品。工作目录默认保存 walk-proof，下例显式指定。脚本只用本地测试数据，禁止触达生产写入。

```sh
node "$S/scripts/verify-page.cjs" app/index.html walk.cjs first walk-proof
node "$S/scripts/verify-page.cjs" app/index.html walk.cjs retest walk-proof visual.json
```

每次留存独立目录。走查包含入口所在目录和页面目录下实际加载的本地 CommonJS 依赖，不含 node_modules。frames.json 给出文件清单，在两个目录内的本地副本按摘要存放在 sources/ 中。目录外页面资源只存摘要。证据可能包含业务数据，只保留在受信的本机目录。打开 frames.json 和实图走查，在脚本外单独写 visual.json，按下文填写 reviewer、findings、status，revision 取本次 result.json，source 指向本修订实际截图的路径（相对 visual.json 或绝对路径）。修稿后先省略 visual.json 重测拿新图，再附新走查记录复测。模板未验返回非零。随意改对象、动作、定位、期望文本或步骤不能沿用首稿。只读任务按实报告，不补造写入。发布层另验。

walk.cjs 导出 {object, action, steps}，对象与动作是预期业务键。steps 按下文给出七步，每步都要有实点或读取函数 run 和至少一条本步断言。可传 viewport:{width,height} 验矮屏。refresh 自动刷新。run 返回实际观察，等待异步数据稳定后再返回。以下为其中一步，sample 来自独立数据，readReceipt 读实际回执及其发起窗口。

```js
{
  phase: "receipt",
  checks: [{key:"receiptMessage", region:"result", locator:"#result output", text:sample.message}],
  async run(page) {
    const {object, action, origin, visible} = await readReceipt(page)
    return {object, action, origin, visible}
  }
}
```

每个断言用唯一 key 和 CSS 定位，region 对应结果最近的 data-o-region，或用 "#id" 指向未标区域的容器。实际对象和动作从结果或祖先的 data-o-object（也识别 data-o-item、data-o-selected-id）与 data-o-action 读取，随真实选择、提交或回执变化。不要拿预期键填入 DOM。零项须直接选中本集合可见的 data-o-outcome="empty" 节点。读取失败、加载中、办结、普通标题与空态不同。不要用内层文字或同一节点分别证明多个结果。需要单行的读数加 lines:1。图形首次打开保留指针位置，静止不能遮挡目标，主动移动或键盘聚焦后再查预览。

## 检查页面

1. 按[净宽与高度](page-layout.md)缩看各页，再在页顶运行 OrbitCheck()。看 blockers、product.attention、workspace、graphics 与最相似的一对 review。分别辨认第一眼和下一步，分开核实静态与悬停。装饰用空 alt 或 aria-hidden。提示不能当审美分。
2. 区域用 data-o-region，真实字段用 data-o-value，动作用 data-o-next。若 flow.opening 存在，逐行用 data-o-item="对象键"，绑定 opening.fields 的实际字段及行内动作。动作跨区时 data-o-selected-id 和 data-o-action-id 对应同一对象。首个须优先处理的异常行标 data-o-urgent，确无异常时在区域写 data-o-urgent="none"。不可办行标 data-o-blocked，原因标 data-o-reason。空结果或办结用可见文案 data-o-outcome="empty" 或 "complete"。
3. 按当前页原始数据传入 OrbitCheck({expect:{[job]:{rows}}})，每行给 id、values、urgent 和 actionId，不可办时给 blocked 和可见原因，确实为空传 []。动作标 data-o-action-id。核对 product.fit 实际导航、区域净宽与 product.opening 的 complete、usable、missing。对照真实记录检查例外项能否一眼找到，区域总入口不能代替逐项操作。unverified 时核实原件内部证据，未证实就保留待验。不要移除标记逃避检查。只修受影响区域，复测失败尺寸及相邻断点。
4. 按 reuse.suggestions 复核[原件](region-reuse.md)。实点筛选、切换、分页、办理、错误恢复、最短和最长弹层。核实加载、减少动态效果、焦点、边界及业务回执。分开报告实见与可信事件。

有 parent 的页面，验证对象链接、直接打开、刷新和带原筛选返回。出错标记 detail-entry、detail-object、detail-return 分别核查真实入口、对象键与返回动作。

按[基础规范](foundation.md)分别验证默认、收起、弹层和列表状态。静态检查不会代替实际操作。非队列区也可传 expect[key].rows，以实际渲染的稳定键和 values 对照。主体图片缺失报 subject-media，CSS 背景、矢量和画布还须看实图，核实加载、取景与可辨识性。

同一排期望等高的兄弟区域标 data-o-equal="组名"，父级可标 data-o-gap="16"。优先测真实组件面，自绘内卡可标 data-o-face。约定对齐的标题或读数标 data-o-title、data-o-baseline，基线为首行估测。用原件参数 fillHeight:true、distribution:"center" 和 appearance 的 panelInset、rowInset 调整。换行、收起导航与超宽屏各复测 alignment。

新进入、刷新、深链首帧用 OrbitCheck({entry:true}) 查返回键。浮层打开只验当前层，关闭再核对背景。选择对象和曲线日期分别传 expect.区域.selectedId 和 point.id。重新换单、按键激活并核对提交回执。motion.js 随页挂载，检查数字、图、按钮切换、进出层与真实等待。局部 data-o-motion="off" 可退出。waiting 中的交互仍待触发。trace 里的可见、使用和候选分开记。

v1.10.12 的同步跳转从实点 data-o-to 所在行的 data-o-selected-id 或 data-o-item 取来源。在唯一 data-o-object 内、计划唯一的 ui-trace 区域自动接续。异步路由、多处追溯或刷新由宿主恢复 history 中的上下文，调用 `OrbitPage.open(route,{objectId,sourceId,sourceRoute,returnTo,region})`。可用 `OrbitPage.context()` 读取，region 指接续区域。自绘、主从和单独挂载的追溯可显式传 sourceId。直达无来源保留默认项。筛选排除原对象或明确切换时核实可见说明、当前详情、时间线和原返回位置。不要用来源键替换档案键。

`verifyStates(page,{scope,required:["select","date"]})` 记录 transitions，过渡中核对碰撞和浮层可达性，稳定后核对图标间距。正常动效和减少动态效果分别实测。超时只算待验。

## 核对当前结果

同一事实按同一个时间键、范围与单位取数。对照日期用实际日历键查原始数据，在主读数和图上选择相应点分别验证，不能拿数组中点代替。可给区域提供 point: {current: 格式化当前值, previous: 格式化对照值} 核对 ui-trend 上下方常驻读数。宿主外置读数用 values。

在已有实点测试中，把从独立数据或回执取得的格式化期望按区域键传入。可只提供本次涉及的字段。不要用页面文字充当期望。

```js
const {intent} = OrbitCheck({expect: {
  summary: {values: {metric: format(sample.total)}},
  source: {selectedId: sample.key},
  detail: {selectedId: sample.key, result: format(sample.delta), actionId: sample.target}
}})
```

values 对应 data-o-value，result 对应当前唯一的 data-o-result，selectedId 核对 data-o-selected-id。对象动作给实际可用的 data-o-next 加 data-o-action-id，随目标更新。读数用完整显示文本，空白会合并。用非敏感键。intent.verification.fields 只回传角色和状态。未提供期望为 unverified，部分核对为 partial，缺失或不符为 failed。matched 只证明被检查字段一致，仍要实点核对操作对象、权限与最终回执。

选中联动要实点前后两条、子操作与窄屏返回。用独立数据传 OrbitCheck({expect,selection:{panel,id,title,target}})，分别对应详情 DOM id、行键、可见标题、提交目标。执行后核实实际写入与刷新，仍展示该对象时传 receipt 和 result 核对可见 data-o-receipt-id 及回执全文。换到下一条时单独查原对象的结果。检查 delivery.checks 和 blockers，partial 只代表部分实证。导航收起再切页，查看 motion.events 的真实触发与减弱模式。loading 加 aria-busy，error 加 role=alert 与重试，readonly 显示原因，均用 data-o-outcome 标在实际区域。无数据核对 rows:[]。加载、隐藏、无期望都不能代替正常页通过。

## 从真实入口核对可见结果

先按任务列出不可漏的结果。在已有 Playwright 走查里，从独立原始数据按对象、筛选、日历键和单位算出期望。实点进入，等待内容稳定，保留指针位置和滚动位置。先截屏采集，再分别验证主动悬停、移开、滚动、切换和恢复。不要用后一步的成功覆盖入口失败。自绘区域同样需要真实归属。

```js
const {verifyOutcomes} = require(process.env.S + "/scripts/verify-outcomes.cjs")
await page.screenshot({path: source})
const entry = await verifyOutcomes(page, {revision, source, checks: [
  {key: "points", locator: plotPoints, count: daily.size},
  {key: "selected", locator: selectedReadout, text: format(sample.amount)},
  {key: "next", locator: confirmButton, action: true, enabled: true}
]})
```

只列当前任务需要的项。locator 用当前页的 Locator 或 CSS 选择器，限定到实际结果，尤其是同页多条记录和图上所选点。count 核对渲染项数，允许滚动范围内的项。零项用 CSS 字符串定位行，另用 empty 指向有文案的空态标记本身。单集合如 {key:"results", region:"items", locator:"tbody tr", count:0, empty:"#none"}。单个简单选择器或标准表格行 tbody tr 描述本区内的行。同区多集合使用两个由空格分隔的简单选择器，如 "#listA .row"、".orders .row" 或 '[data-kind="orders"] tr'。第一个须唯一命中本区内实际包含空态的集合，第二个定位其中的行。零项不支持任意 CSS 组合、伪类或 Locator 对象作为行定位。行用 data-o-item 标记。采集器在同一帧复核集合范围、真实行、可见状态及空态节点归属。非标准行定位、无法证明归属或缺少空态标记时，请补齐证据。判断冲突时查看文字片段、图形与生效的矩形裁剪。滚动可达的行仍算有数据。复杂蒙版、非矩形裁剪或不确定的可见性要在实图复核，不能据此自动放行。早期无标记回执仅能证明当时看到的文字与行数。子观察只属于同键零计数，继承父样本与报告的身份和来源，不能跨区复用、覆盖失败或挂在非空分支上。text 核对唯一可见读数的完整文本。action 核对唯一控件在当前视口内完整呈现，另给 enabled 核对可用性。滚动才能到达的操作在滚动后单独验证，首屏承诺另验入口。检查会报已能确定的纯色同色字。叠图、渐变、画布、细微遮挡和实际可读性仍须看图，实际可操作性仍须点按。

保留每次返回值和对应截图。检查 issues、missing 与 status，缺项留待验。v1.10.12 模板及发布的写操作验收在顶层 requiredOutcomes 写预先列出的非空唯一键列表，checks.outcomes 收本修订的单次结果或数组。不同必验步骤、对象或期望用不同键。采集器在同一帧记录视口与未舍入的矩形，实测字段原样传给回放。入口与滚动后分别记录，不拼接不同视口的数据。帧、结果区域或可见空态缺证时重新采集。同一键多次测量都要成立，样本若带版本、修订、对象、动作和来源，必须与所属证据一致。缺证、冲突、失败均不能通过。只读核对单独报告实测范围，仍需汇总 OrbitCheck 和运行异常。

## 实际使用与跨步验收

v1.10.10 中，`OrbitCheck().trace` 的 origin 是入口，route 是当前层归属，跨页共用弹层可在层上标 `data-o-owner-route`。controls 保留推荐 recommended、采纳 retained、计划挂载 planned、自主替换 replaced、计划外增选 added。实际挂载按 instance 与 target 分开，统计可见原件取 `mounted && visible && integrity`。used 只认同一实例同一目标的受信事件。重绘前的事件仍可在本页当前层 interactions 查到，新实例不继承。刷新前保存快照，实例编号只在同一文档内有效。

回放同一份已采集的结果时，证据须填实际版本与修订，不能省略版本或降级套用旧规则。跨步骤核对写操作时，在已有浏览器测试中记录一次办理，按真实观察填写，保留脱敏原始证据。运行 `node "$S/scripts/page-evidence.js" evidence.json`，追加 basic、template 或 release 可在该层未通过时返回非零退出码。也可直接调用下方函数。示例用独立采集的 observations，各阶段自己提供实际对象和动作，勿用预期值覆盖。

```js
const assess = require(process.env.S + "/scripts/page-evidence.js")
const result = assess({
  version: "1.10.12", revision: observations.revision,
  object: sample.key, action: sample.action,
  blockers: observations.blockers, requiredOutcomes: requiredKeys,
  checks: {...observations.checks, outcomes: observations.outcomes},
  steps: observations.steps, visual: observations.visual
})
console.log(result.levels, result.failed, result.unverified)
```

每份证据都带 `{revision, source, status}`。revision 是同一候选的唯一修订标识，source 指可复查文件或记录位置，status 用 verified、failed 或 unverified。缺证据直接留空。示例步骤为 `{"phase":"receipt","object":"sample-2","action":"approve","revision":"r7","source":"walk.json#receipt","status":"verified","visible":true}`。

- **基础检查 basic**。汇总所有实测 blockers，另给 checks.running 与 checks.foundation 证明可运行且基础规范正常。
- **模板验收 template**。在基础上提供 checks.interaction、checks.responsive，记录真实操作和宽窄屏复测。visual 沿用 reviewer 与 findings，后者写成 {first, support, next} 三条实看结论，分别说明第一眼、佐证与下一步，source 指向对应实图。模板验收即需提交。按顺序写 steps，每项均带 phase、object、action。selection 核对所选对象及写前 state，confirmation 查实际确认对象，submit 查真正提交的对象和动作，receipt 对照可见回执全文并给 visible，change 查独立数据的写后 state，refresh 查刷新恢复的 state。state 用非敏感摘要字符串，包含相关联动结果。另给一条 failure，核对错误操作被拒、before 与 after 摘要相同、恢复可用 recovered。分别核对每个重要动作，保留失败记录。
- **发布候选 release**。还需 checks.frozen、checks.regression、checks.independent、checks.package，分别核实冻结清单、历史回归、独立试用、安装包与受测副本一致性。

v1.10.12 写操作在 confirmation、submit、receipt 各步记录同一发起窗口的 origin，包含 instance 与 generation。流程组件用 `part.getOwner()` 取打开时的身份，`onSubmit(payload,{origin,signal})` 同时给出实际动作及 ids。将实际动作和提交目标列表写入 submit.origin.action 和 submit.origin.ids。单项办理只给该对象。批量办理在 confirmation.origin.ids 和 submit.origin.ids 记录同一顺序的完整目标，不能有重复或额外对象。核实真实提交与回执，禁止用重绘后的节点倒推。自绘窗口用本次挂载和修订的标识。归属未知保留待验。涉及跨对象进入时给同一份证据加 `entry:{objectId,sourceId,timeline:true}`，selection 记录实际 objectId、sourceId、selectedId、timelineId 和返回实见的 returnId。明确切换才填可见的 switchReason。无时间线省略 timeline 和 timelineId。

工具只检查已提交证据的关联、顺序与结论，不代读凭证或代做人工判断。任一层有失败就标 failed，证据不全标 unverified，合格才标 verified。仅执行基础检查时后两层保留待验。只读任务不补造写入结果。
