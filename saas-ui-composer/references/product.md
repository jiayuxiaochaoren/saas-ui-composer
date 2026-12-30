# 整套工作区

先走一遍[从岗位到入口](admin-composition.md#从岗位到入口)。谁每天从哪里开始，处理完回到哪里？能独立回访、拥有独立状态或权限的任务适合独立入口。只随对象出现的少量信息或操作留在上下文中。一次操作经过几种状态不等于需要几页。单页直接用[简报](design.md)。

## 详情放在哪里

先看离开列表后用户还要做什么。要收藏或刷新、查关联记录、分析历史、多组数据联动或从多个入口回访，优先独立对象页。连续对照多条记录优先同页主从。只核对少量字段、短编辑或确认可用浮层。不要因为有现成弹框就把多段任务塞进去。

独立对象页写进 pages，设置 "parent":"所属一级页面 id"，自有 scopes 和权限，沿用父入口高亮，不增加菜单。父页真实记录链接带 data-o-to，详情容器 data-o-object 标稳定对象键，返回链接标 data-o-back 与 data-o-to 指向父页。宿主用地址恢复对象、校验权限，空结果或失效链接不得错选其他对象。实点两个对象并刷新，验证详情、汇总和操作随对象变化，返回保留来源筛选、页码、焦点与滚动。

## 一份简报，按需核对

只有原文时可直接送给 --guide，intake 按原句提示待核对的对象与操作。已有结构化事实可直接导出。先定每个入口漏一条、看错一次或晚一步的代价。任务决定 primary，真实条件和时限进入 fields，必要字段写 essential，权限、筛选、联动与回执归入对应范围。全局目标不授权到每页。入口页主任务决定整套基调，辅助模块不能取代它。

同一业务键可在 scope 标 object，固定值标 fieldMeta.owner.readOnly，期间口径相同才共用 period。对象唯一且要回访时可标 revisit，连续核对标 continuous。核对 inferred 和 flow.surfaces。沿 follows 从列表经 selection 到 action 检查对象与权限，history 只作回查，未声明关联的办理不并入主任务。

默认 --guide 只核对已知条件、净宽和入口操作。先把需要同时看到的内容放在一起，决定哪些解释只在选择或下钻后出现。若仍缺方向，用 --suggest 看一项关系和空间建议。两种读取都不写文件。

## 自主选择整套方向

用户本次明确要求优先，保留已确认的系统与可读性、权限和净宽限制。新产品与隔离测试不读取工作区偏好文件。沿用同一产品的软偏好时给 productId、preferenceSource（product 与 productId 一致，source 写真实来源）及 preferences 中的 mode、navigation。无来源、跨产品、projectMode 为 new 或 isolated 时忽略。硬性规范走 system 或 constraints，不用偏好代替。

按工作环境、任务频率和素材质量独立设计，按[实图](examples.md)核对取舍。合法作者选择优先于偏好和自动补全，无需靠理由长度取得优先权。以净宽、操作可达性、内容对比与权限解决冲突，核对 conflicts。

## 一次编译

将 brief 的 scopes 移到各页，按实际入口给 pages 命名，key 为稳定的英文字母起始 id。首个为默认入口，可用 entry 另选。模块名由 pages 生成。下例只示范数据关系，实际页数、入口与导航由业务决定。

```json
{
  "version":"1.10.12","goal":"定位变化，进入对应记录办理并回查","access":"local",
  "pages":{
    "watch":{"name":"观察","scopes":{
      "变化":{"id":"shift","fields":{"delta":"增减","baseline":"基准","detail":"口径"},"decisive":"delta","later":["detail"]}
    }},
    "records":{"name":"记录","scopes":{
      "明细":{"id":"items","primary":true,"task":"检索并核对记录列表","fields":{"record":"编号","query":"名称","stage":"阶段","owner":"归属"},"count":98,"pageSize":10},
      "指派":{"id":"assign","placement":"action","follows":"明细","state":"new","fields":{"record":"编号","owner":"负责人"},"needs":["select"],"optionCount":6},
      "复核":{"id":"verify","placement":"action","follows":"明细","state":"pending","fields":{"record":"编号","detail":"说明"}}
    }}
  }
}
```

每页可有独立 goal、frequency 和不高于产品的 access。同页用 follows，跨页由宿主传入已授权的对象键，按目标页范围重查，返回保留原筛选。记录编号和资源编号分清。将办理状态标在本次可见的区域或其祖先，如 `<dialog data-o-state="pending"><form data-o-region="verify">…</form></dialog>`。仅激活当前步骤，别把指派的选人控件也要求在复核时出现。

vision 顶层共享 theme 或 palette、style、expression、sizing、navigation、tone、mode、why。只写需要的项。每页可以有自己的 focus、structure、graphic、rows 或 layout、columns、density、emphasis、spotlight、answer、surface、sync、adapt、why。如 `{"pages":{"watch":{"answer":{"compare":"baseline","to":"records"}}}}`。用 [design 命令](design.md#2-自主设计与可核验的选择)一次导出。对照 product.recommended、direction.source 与各页 fit。保留已有输入与导出结果。核对 conflicts、reviewRoutes 和 pairs。plan.page.routes 含各页决策和原件，plan.parts 已标 route。

## 实现与走查

- 共用一套导出资源、一个 .o-shell 和导航。每个一级入口用真实链接或按钮标 `data-o-destination="页面id"`。宿主负责路由、数据、销毁离页实例。首次及每次切换，先渲染当前内容容器，再调用 `OrbitPage.open(id)` 切换页面配置与样式，再用 OrbitMount 挂原件。只保留当前页可见。样式由根元素 data-o-route 激活。自排页仍标 data-o-layout="host"。宿主设计锁继续沿用原应用。
- 指定 answer.to 的区域内，真实去向用 `<a data-o-next href="#records">` 或 `<button data-o-next data-o-to="records">`。实点检验去向与对象。说明按钮不能代替业务动作。
- [核验](page-review.md)每个入口、典型办理状态和返回路径。每页在页顶运行 `OrbitCheck({expect:…})`。product.visited 仅表示当前文档中已检查到的入口。product.review 给出最需要复看的相似页对，structure 描述实际区域与动作。sameGeometry 仅作轮廓参考。自绘的关键区域也要标记。宿主手绘或图表内部的读数可通过业务测试直接验证。交付时分清哪些原件计划过、挂上了、实际用过，哪些只验证了显示。
