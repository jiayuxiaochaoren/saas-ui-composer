# 按任务复用组件

新建或调整整页时先做[区域清单与复用验收](region-reuse.md)。同一套后台的概览、列表、履约、详情分别按实际任务检查。写下每个位置的输入、输出与使用条件，展开复合控件中的独立操作。用 `library.js capabilities` 按数据关系找候选，逐项核对 `design.library.regions`，最后才用 `items` 合并导入。明确列出 `regions` 会替换自动推断，需包含希望验收的全部区域。

## 从参考页定位原件

1. 沿目标路由核对真实控件、请求、状态、权限、语言和测试。记录已有导入路径、受控值、回调和样式变量。满足要求时沿用原实现。只有外观不合时优先改主题或局部样式，保留原有键盘、焦点、校验与表单状态。
2. 对缺口读取 `design.library.items`。在技能目录执行 `node scripts/library.js plan --brief <简报路径>`，或查看[组件参考](../assets/orbit.html?tool=library)。不要仅凭行业名挑组件。按查询范围、稳定键、时间、状态和权限核对 `bindings`，按 `adapt` 和 `props` 设计映射。只改单个控件时可传 `component: {kind: "collection", name: "列表分页"}`。找不到时查 `node scripts/library.js list`、`inspect <id>` 与[清单](../components/manifest.json)。
3. 已经挂载独立库时，先查项目内的 `orbit-ui.json`、`index.mjs` 和现有封装。缺少某项时执行 `node scripts/library.js add <选中的 ID> --out /目标项目/src/orbit-ui`。全部匹配时可用 `add --brief <简报路径>`。用实际路径替换占位符。清单和校验值用于增量添加与防止覆盖项目修改。出现冲突时在临时目录生成，比较并仅合并需要的实现。无需把项目上传或引入整套 Orbit 页面。
4. [独立库接入示例](../components/README.md)给出模块入口、局部样式和生命周期。每个宿主元素只挂一个实例，查询结果变化时调用 `update`，页面离开调用 `destroy`。同一业务范围共享一份选中键、过滤和分页状态。拿真实返回值做适配，只在体验中心使用示例数据。确认项目权限后接回调，`permission=review` 走原复核流程，`read` 保留浏览并撤去写入口。控件只读属性用于锁定具体交互，不能用它代替服务端权限校验。
5. 在[组件参考](../assets/orbit.html#catalog)回放 `design.reuse.items` 里相关的 `example`，核对 `apply` 和 `fallback`。`unmatched` 是仅有示例或需要额外适配的引用。地图底图、冲突检测、对外发送、审批、重试等要另接宿主能力。若项目无法直接使用 DOM 组件，优先用原框架现有组件实现同一状态与事件契约，说明缺口。
6. 直接打开 `assets/orbit.html?tool=library&item=<id>`，按相同主题、状态和容器宽度比较项目中的实际挂载。尤其检查数量步进器内凹槽、数字分格宽度、双端分布柱、卡片悬浮、路线节点、时限刻度与焦点轮廓。差异应能追溯到目标项目已确认的规范。不要按标题、截图或功能重新画一个相似版本。缺少确切原件时，说明具体缺口再补全。
7. 验收时逐区核对实际导入、真实字段、状态变化与返回恢复。组件存在于文件夹、只引入样式或只链接参考均不算复用。报告关键区域的真实结果和必要例外，不设使用率配额。

脚本的 `inspect` 返回 `guide`、`usage` 和原站定位信息。按组查[输入与加载](../components/original-inputs.md)、[业务卡片](../components/original-cards.md)和[空间资源、AI 及协作](../components/original-domain.md)。`usage: reference` 是只供交互核对的示例。下表的 ID 是候选项，按真实数据结构逐项判断，禁止整行照搬。

## 场景与选择

| 已确认的业务关系 | 可直接引入的 ID | 应当收回的能力 |
| --- | --- | --- |
| 看双期趋势并核对来源 | `ui-segment ui-trend ui-donut ui-ranking` | 预设期间用分段选择器。自选日期用 `ck-period`。同口径才可对照。缺记录键不下钻。 |
| 筛选并逐笔处理交易、运单或工单 | `ui-filters ui-search ui-select ui-table ui-status list-pagination ui-detail ui-feedback` | 筛选内的搜索与单选分别绑定，保持唯一查询状态。游标接口不用页码。写操作以授权结果和回执为准。 |
| 核对完成率、分时量与待办 | `ui-progress card-integrated ui-table` | 分母为零时收起轨道，按小时计数不推算平均时长。需要逐条点选时保留单据键。 |
| 客户和阶段，带跟进记录 | `live-deal live-event live-timeline` | 仅有客户资料时省去看板，未授权移动时只查看。 |
| 站点之间有双向量与坐标 | `ops-routes ops-map` | 缺坐标只用线路卡，无法确认方向时回原始记录。 |
| 同一任务有起止、前置、人员和容量 | `weft-gantt weft-deps weft-load` | 分别判断排期、依赖和负载依据，缺一项只收起相应视图。 |
| 可定位楼层、房间和资源 | `res-location res-cards res-capacity res-timeline` | 缺预计时间只列当前状态。分组卡不替代真实楼层平面图。 |
| 执行批次与步骤 | `prism-steps prism-receipt` | 缺回执显示未知，查看步骤不能触发重试或外部发送。 |
| 账户内有统一预算和承诺额 | `motion-cash` | 跨币种或缺分母时不推导总占比，预算调整保留审批。 |

下面表中的源码路径用于维护仓库时定位原始体验。已安装版本通过 `components/` 直接使用独立模块，`assets/orbit.html` 可离线核对交互。

## 从业务动作找参考

| 要完成的动作 | 可操作示例与仓库源码 | 接到目标项目时核对 |
| --- | --- | --- |
| 改期间，同时更新指标和订单或业务明细 | [日期范围](../assets/orbit.html?tool=choice&item=ck-period) · `demo/choice-kit.js` | 草稿与已应用期间分离，沿用业务时区、截止边界和可查范围。确认只触发一次更新，取消不改变查询。保留既有期间选项。 |
| 查看某天的变化并定位来源 | [双期趋势图](../assets/orbit.html?tool=library&item=ui-trend) · `demo/commerce-plots.mjs` | 时间和指标独立，悬停只读，方向键移动，确认后沿用筛选。缺测留断点，缺记录键时只展示汇总。三组回款与指定周期可另查 `chart-quality`。 |
| 逐页核对订单、运单或历史记录 | [列表分页](../assets/orbit.html?tool=fields&item=list-pagination) · `demo/pagination.js`、`demo/catalog.js` | 只有一个分页状态来源。服务端已分页时不再本地切片。筛选回首页，返回恢复页码和原行。无总数时沿用游标，短列表省去多余翻页。 |
| 按时段查看履约状态 | [分时柱图](../assets/orbit.html?tool=cards&item=card-integrated) · `demo/card-library.js` | 订单按规定的时段、阶段和单号去重，明细与队列逐笔核对。仅对平均等待时长才使用 `dc-wait`。 |
| 在大量候选项中查找并保留多个选择 | [搜索多选](../assets/orbit.html?tool=choice&item=ck-tags) · `demo/choice-kit.js` | 使用稳定键和授权选项，筛选候选集时不丢已选项。只允许单选时沿用单选。 |
| 关联系统状态的开关 | [回执开关](../assets/orbit.html?tool=tactile&item=tk-sync) · `demo/tactile-kit.js` | 有写权限和接口时才允许提交。等待时仅锁定当前项，失败恢复已确认值。只读时提供状态和原因。 |

## 交付前回放一条操作

用 `observe` 采集各状态下真实渲染的组件，合并同页记录，用 `audit` 与该页计划比对。保留项目实现要说明原因，分别标注缺失、遗漏和适配项。新增独立组件时同时更新能力索引、输入约束、演示及跨业务测试。将原件放回来源页面，用同数据、主题、尺寸与交互状态对照，核对截图、键盘路径、焦点返回、授权和导出内容。

例如电商分析中选期间、看渠道、点某天、从第二页查看订单并返回。核对趋势、汇总和明细共享范围，翻页不改变总额。去掉订单号再试一次，保留读数，收回逐条定位。换成物流分析时用运单号定位，准时率用同一范围的分子和分母重算。

对每个关键区域简记「项目原控件 → 补了哪项行为 → 实测结果」。复测键盘、窄屏、空值、失败恢复和本人权限。组件数量不设指标，能证明少一次误选、保留上下文或覆盖原来遗漏的状态才值得改。
