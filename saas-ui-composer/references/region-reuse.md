# 按区域复用能力

构图由作者决定。按本区字段、权限、单位、事件、选中键和净宽复用成熟行为。先试整件、嵌入和宿主扩展，再独立实现确有缺口的部分。不要为凑组件补字段、重复呈现或改变任务。

看 page.flow.operations。按编号查找或查询是 search，按条件收窄集合是 filters，查看对象的历次事件是 trace-records。事件追溯需要本区对象、事件和时间，关联追溯需要可访问的关联键。操作写在所属 scope.task，明确禁止优先，不从构图补权限或跨区借字段。

从 v1.10.10 起，candidates 与 reuse 用 strategy 说明复用方式。whole 整件复用，appearance 调整外观或内嵌，behavior 保留子件行为并由宿主组织主体，custom 自绘。四种分别对应下文的 whole、inline、parts、custom。requiredBehaviors 列出适配后仍需实测的行为。

- 核对 binding.workflow。table 逐列浏览，object 查看一个对象，work-queue 逐项核对，master-detail 联动所选详情。binding.original 可供行为参考。已有自绘主从或对象画廊沿用 flow.behaviors，联动本身不要求增加表格。整行选择和键盘切换沿用同一稳定键，选择与操作分开，翻页、筛空与窄屏返回时核对详情和焦点。只读时省略写入及 onSubmit。
- 排名与构成用 binding.identity 追到原对象或分组。多个维度有歧义时，scope.activeDimension 指定源字段角色。真实 id 必须稳定、唯一，名称仅供显示。binding.metrics 保留原字段角色、名称和各自单位。scope.activeMetric 可指定当前指标，未指定时依次看适用的 decisive、任务中唯一点名的指标或唯一可用指标。activeMetric 为 null 时先让宿主提供当前选择，不能按字段顺序默认，也不能把数量和金额相加。切换时按[图表接口](../components/plot-props.md)同步排序、读数、单位、格式和分母。
- binding.share.source 为 raw 时保留原占比。另有原值时以原值绘图，对照原占比与分母。只有占比时须确认 complete 和 exclusive 均为 true，核实同一范围、同一单位且合计为 1 或 100%，显式传 format。computed 只用同范围非负、互斥可加总的数据。分母为零隐藏占比，非加性排行传 additive:false。

1. page.candidates 保留适配前的区域、能力、原件、来源、模式和取舍。page.reuse 为适配后应挂载的顶层组合，内部依赖无需另挂。portable 沿用[受限只读投影](../components/transfer185.md)。
2. 用 OrbitUI.appearanceSizes 查尺寸边界。ui-table 的 controlHeight 为 32–52，内容可撑高，不能把整行实测高度作为控件参数。越界时按挂载点和字段修正，不能吃掉错误或截断内容。vision.adapt 可选 whole、inline、custom 或 parts。差异只在排印或位置时用[外观参数](../components/appearance.md)和外置控件。例如 [ui-trend](../components/plot-props.md) 可设 curve、area 和 selectedReadout，选 host 时由宿主给出常驻读数。[ui-table](../components/control-props.md) 可用实体双行、动态操作、mobileLabels 与 adaptive 布局。sortMode 选 external 时由宿主先排序后分页。

   只有放弃已匹配整件才需写 gap。why 说明内嵌或外置为何不够用，gap.field 指本区字段角色，check 描述可在同一份成品中验证的条件。kind 可取 data、interaction、space、permission、expression。space 另给实测净宽 available 和所需宽度 required，单位 px。不要写敏感样本。脚本检查契约，走查时仍须核实缺口和替代实现。

   `{"key":"analysis","capability":"trend","mode":"parts","parts":["ui-segment"],"why":"单点联动无法表达用户拖选的连续区间","gap":{"kind":"interaction","field":"time","check":"拖动起点和终点，确认两端均保留且明细覆盖整个选区"}}`

   custom 与 parts 在主体标 `data-o-custom="能力名"`。parts 列出同区实际保留的顶层原件 id，主体没有匹配整件也可组合。主体已有候选且只剩一个可用子件时可省略列表。
3. 在实际 data-o-region 内设专用挂载容器。用 OrbitMount(id,host,props) 接入区域默认值或用 [mount 与 embedBusiness](../components/README.md)。更新用 update，卸载用 destroy。按[外观参数](../components/appearance.md)适配，不要注入内部样式。表格和查询见[交互接口](../components/control-props.md)。已知总量使用 list-pagination，total 传筛选后数量，page 从 1 开始，size 为页容量，change 返回 start 与不含右端的 end。换条件重置回首页，服务端按回执更新。只有游标时沿用宿主。
同区表格、队列、追溯互斥时，在当前 data-o-region 或所在层标 data-o-state="table"、"queue" 或 "trace"，随视图更新。业务办理状态优先。单页结果在区域上标 data-o-total 和 data-o-size 表示筛后总量与页容量。检查 reuse.required 与 inactive 的原因，各状态都要实点。

4. 读 OrbitCheck().reuse。按路由、区域、原件和字段对比 candidates、planned、mounted，实挂实例另计。mounted、issues、missing 只看当前页面或弹层。visible 表示有可见尺寸，integrity 标出身份和完整性，合法空分页标 empty。ESM 工程可将库命名空间设为 globalThis.OrbitUI。

   v1.10.12 的 ownership 与 trace.ownership 共用实测记录。owner 区分 whole、appearance、behavior、custom、candidate、inactive 和 missing。instances 只列完整可见的原件。parts 列实际子件，hosts 列本区自绘节点编号、净宽、内容和动作。只加自绘标记仍会漏挂，放弃原件须能回查候选的原因与缺口。首屏看 regions 中的 firstAction 和 items.actionable。手写主从沿同一行键、aria-controls 和详情选中键核对，再实点返回查焦点。

   interactions 只记受信操作触发的原件事件。unattributed 单列当前已找不到同一可见实例的事件，重绘后的新实例不能沿用。逐项实测键盘、选中和操作回执，不能凭挂载、行为清单或事件判成功。
5. suggestions 只报新增。按 route、key、操作、目标和状态复看。列表筛选的下拉与分段按同一操作核对，表单选值另计。歧义时在控件上用 data-o-operation="filters"、"select" 或 "segment" 标用途，data-o-target 标本区字段角色。核实后补简报，或用原命令加 `--observed observed.json` 回送已确认的建议到新路径。只复查变化，已说明缺口的自绘保留原判，漏挂仍看 missing。
