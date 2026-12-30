# 从业务到成品

S 为技能路径。使用一次 design 导出。先按业务判断构思。脚本补全未定项并报告不可用的选择。原组件 API 和显式旧版本仍可用。

多页模板按[工作区简报](product.md)统一导出，每页沿用此处的 scopes 和视觉接口。

## 1. 简报写事实

先用一条实际记录核对谁需要改变什么、根据什么、如何行动。数据集先看分布、反例和可联接的键。集中变化可追到具体对象，分散变化应保留分布。状态、顺序、时间差或空间冲突也能成为视觉主体。比较口径不同、缺数或关联不可靠时不下因果结论。没有样本时先依已知关系设计。简报不用抄入原始记录。

`brief.json` 使用 version "1.10.12"、goal 原文、access（read、local 模拟、已获授权的 write）。有依据时写 role、modules（一级入口名称数组）、frequency、environment（dim 暗环境、field 现场）、viewportWidth（设计视口宽度）、项目已有 system。已有产品保留原结构和设计锁。

```json
{
  "version":"1.10.12","goal":"值班时核对待办和剩余容量，逐条办理，交班能查到结果。",
  "access":"local","frequency":"high",
  "scopes":{
    "待办":{"id":"queue","primary":true,"queue":true,"task":"逐条核对待办","fields":{"record":"编号","stage":"状态","owner":"负责人"}},
    "余量":{"id":"capacity","placement":"same","fields":{"used":"占用","capacity":"上限"}},
    "办理":{"id":"edit","placement":"action","follows":"待办","fields":{"record":"编号","detail":"处理内容"}},
    "交班":{"id":"log","placement":"history","fields":{"time":"时间","event":"动作","record":"编号"}}
  }
}
```

- primary 只标一个，构思后再定。主任务与视觉中心可不同。id 可省略，按名称生成稳定键；自定以字母开头，可含数字、连字符、下划线。follows 引用真实来源名。关系有歧义时写 placement。same 同页，selection 随对象联动，action 在办理时出现，history 用于回查，module 独立。relation 仍表示原有数据关系。
- record 指被办理记录，resource 指受限资源，start/end 是占用区间。可用 time、metric、forecast、group、zone、stage、alert、owner、detail、used、capacity、completed、total、event、related 等同区字段。按需加 count、unit、grain、fieldMeta、events 和 needs。仅明确需要时给桌面最低完整对象数 minItems 或内容宽度 minWidth。不能靠缩字或裁切达标。
- 明确的约束单独写在 constraints，如 `{"navigation":{"value":"sidebar","source":"user","evidence":"左侧导航"}}`。user 的 evidence 必须引用 goal 原文，project 写实际项目依据。字段限 navigation、layout、density、tone、theme、style、expression、emphasis。模型自己的建议放 vision。项目锁或真实限制矛盾时核对 conflicts，保留明确约束，说明无法兼顾处。

有连续记录的区域写清要查什么、按什么筛选、是否逐项处理、按何种时间口径比较。count 表示已知记录数，pageSize 为真实页容量，cursor:true 或 pagination:false 排除按总量分页。未知数量不要猜。复用在区域内按事实发现，不依赖 needs。若只收到自然语言，执行者先据此整理简报与设计提案，脚本不虚构字段。

办理历史用 history 和 follows。逐项决策的队列用 queue:true，标识字段用 record 或 resource 等对象角色，非队列的单一详情或聚合区用 queue:false。优先识别真实时限和异常，不从金额或行业推断。essential 列本区必要字段，later 列按需信息。队列优先时辅助区可下移，用户明确要求同屏的区域写 firstScreen:true。不要把每个统计量都当成同等紧急。

真正决定下一步的单一读数或对象，可在 scope 用 decisive 指向 fields 角色，生成必读 answer.value。它与 primary 办理任务及 spotlight 视觉中心可分属不同区域，三者应在首屏可核对。基准、依据和行动写在 answer。与已知业务主值冲突会报错。若主体是图形或队列，按真实关系选择表达，不必硬塞一张数字卡。把按需展开或下钻后才看的字段放入 later 数组，不能与首眼角色重复。必要范围用 essential，不把全部字段都列作首屏必需。办理与复核分别设 action 区，按需用 state 对应 data-o-state。

对象识别依赖图像时，主区用 mediaRole 为 identity（以实物图为主时自动推断），纯辅助用 optional。实物条目标 data-o-item 和业务键，图片用 img 或标注 role="img" 的实际图形。data-o-primary 放在与工具同键的主体 data-o-region 上。对照 intent.subject 的字段、主图与动作，用真实对象核对图像失效、长值和宽窄屏。

## 2. 自主设计与可核验的选择

多页 vision 顶层只放 pages 以及共享的 navigation、theme、palette、tone、style、expression、mode、sizing、why。密度 density 和强调方式 emphasis 放入各自的 `pages.<页面>`，不用时省略。可选的 `vision.mode` 是创作倾向（classic、modern、brand、explore）。明暗由 theme 或 palette 决定，输出的 mode 才是 light 或 dark。

focus 记主判断，structure 说清证据和空间，graphic 写图形用途。文字不控制布局。按 flow.job、cue 和 opening 在真实页面绑定对象与证据，见[实测](page-review.md)。主次相反时先修实际布局，不能只改 spotlight。项目、权限与用户要求优先。

- 数值或对象为主时，用 answer 如 `{"key":"main","value":"metric","compare":"baseline","evidence":["stage"],"action":true}`，除 value 外按需填写。value 与 compare 控制主次。evidence 列出判断所需的其余字段。所有这些及简报 essential 在对应区的真实内容标 `data-o-value="角色键"`。action 为真时给同区下一步可操作元素标 data-o-next。图形主体可用 spotlight 与 data-o-type，作者接管排印用 data-o-own。勿虚构字段。
- 同一选中键跨区变化时给 sync 如 `[["source","detail"]]`。源与目标的实际选中内容标 data-o-selected-id 并随选择更新。ui-trend 用 selectedId。目标把 data-o-result 放在随之变化的短读数上。若结果离屏，在源区给出可见、可操作的定位入口，用 aria-controls 指向目标区的真实 DOM id，点击后移至结果。键不含个人资料。
- 主体独立绘制也可挂同区子件。确有差异时用 [adapt](region-reuse.md) 表达取舍。组件选择不能引入权限、业务数据或虚假动作。

图形说明可用原有文字。要核实具体绘制层时，可在 graphic 用 {"key":"main","role":"data","field":"total","description":"按总量分解"}，在对应区域真实图形标 data-o-graphic="data"，图内实际值标 data-o-value="total"。对象图用 identity 和 data-o-object，装饰用 decoration，无需 field。传 expect.main.objectId 复核身份。OrbitCheck().product.reading 含实际区域顺序、位置、可见比例和绘制层，文字构图需与实图对照。

只补全已有事实时可省略 vision.json。spotlight 指向主体区域名或键，主值与标题采用重点层级。空间由作者安排时用 `"rows":"host"`，不传 layout 或 columns。保留 data-o-region 并标 data-o-layout="host"。默认 rows 可按局部组合，例如 `[{"primary":"待办","secondary":"余量","ratio":[7,5]}]`。主判断在某行主列，同区不重复，办理和回查放对应状态。一行可只含 primary。按对象与任务选择给各行不同比例，允许专用画布。作者建议的导航与推导冲突时，仅在有实际依据时写 `why.navigation`，重要结构取舍可写 `why.layout`。

| 可选项 | 取值 |
|---|---|
| navigation、layout | sidebar / top / local，split / master-detail / wide / stack。columns 给两个正数权重 |
| density、tone | compact / regular / open，neutral / warm / cool / vivid / quiet |
| theme 或 palette | [主题键](themes.md)或自配 canvas、surface、ink、brand，名称 name 可省，可加 muted、line、accent、feature、chart-2、chart-3 等六位十六进制色 |
| surface | 仅在主体需要独立表面时给 spotlight 指定一个主题键或完整自配色。生成局部色板并传给原件。明确主题、项目和可读性限制优先 |
| sizing | space 为工作区间距，panelRadius、controlRadius、controlHeight 分控面板与控件。受支持的显式尺寸自动带给原件，挂载参数优先。自配色中的尺寸不生效 |
| style | minimal、soft、industrial、immersive、workstation、spatial |
| expression | swiss、bauhaus、japanese、nordic、editorial、instrument、ledger、refined、airy、finance、data、productivity、brand |
| emphasis | micro、dual、series、feature、glow、muted |

```sh
node "$S/scripts/design.js" brief.json --vision vision.json --out orbit > design.json
```

重点看 page.composition（独立、平行、主次、选择联动）和 decisions.rows 的实际比例与来源。可只提交想改变的行，why.rows 记录局部取舍。保留与业务一致的独立构图。先看 page.flow 的判断与参照，再核对 page.benchmarks 的局部提示。mode 仅提示创作倾向。实际生效值看 OrbitCheck().intent.observed。

--out 写入新目录，decision.json 保留输入与六类可用产物的摘要、建议、提案和采纳来源。保留第一份 vision，首个可运行稿和复测都按[实页走查](page-review.md)执行 verify-page.cjs。查看 OrbitCheck().trace，分别说明继承、选择与后改。仍可用 --css-out、--controls-out、--page-out、--motion-out、--icons-out、--plot-out 单独指定新路径。只引入存在并用到的文件，脚本用 defer。检查 page.decisions 的来源和 conflicts。parts 为同区域可用件，核对权限、事件、单位和实际空间。页面版用 OrbitMount(id,host,props) 接入已加载的 controls.js 原件，自动带入该区公开参数（显式 props 优先）。独立库或宿主接管时用 OrbitUI.mount(id,host,props)，实例可 update、destroy。ui-table 的 readOnly:true 保留查看，authorized:false 仅用于无查看权限。portable 走[ESM 投影](../components/transfer185.md)。

## 3. 让结构与视觉进入页面

全局设计值来自导出的 CSS。宿主直接使用 --canvas、--surface、--ink、--muted、--primary、--on-primary、--accent、--chart-2、--space、--panel-radius、--control-h 和 --control-radius。OrbitMount 从最近生效的变量取色与尺寸，按需局部覆盖。避免给整个页面和每个挂载实例另抄一套常量。主角和首要任务不同时，首屏须能定位重要对象、依据与下一步。

- 根 .o-page 设置 data-mode 为输出 mode。.o-shell 的直接子元素为 [data-o-nav] 和 [data-o-body]。入口用 data-o-destination 和 aria-current，保留原导航节点。主区放 .o-content。入口包含图标与可访问名称，收起保留可用图标或收回占宽。窄屏抽屉由 page.js 接管。
- [data-o-layout] 自动排布时按 rows 顺序放各区，直接子节点各用唯一 data-o-region="实际 key"。可用多个布局容器，配对区域须在同一个容器。页面运行时自动落槽。多页用 OrbitPage.open(id) 激活对应路由。复杂自定义区标 data-o-custom，独立构图，保留通用行为。
- master-detail 的主区按钮标 data-o-select="对象键"，次区每个详情标 data-o-detail="同一对象键" 并含 data-o-back 返回。办理区域标在实际表单或弹层。具体对象行或格标 data-o-item。实际只在首次展开才挂载的内容需在打开后检查。
- flow.behaviors 提示跨区关系，优先核对 ui-master-detail。自绘时，data-o-item 行内用唯一 type=button 的只读切换按钮，标 data-o-choice、data-o-action-id="行键"、aria-controls="详情 DOM id"，详情及选中行同步 data-o-selected-id。page.js 转发整行点击，保留键盘、子操作及选择文本。宿主维护选中键、重绘、窄屏返回和焦点，已有整行行为标 data-o-own。选中用轻底色与文字层级，避免逐行圆角卡套色边。写按钮独立标 data-o-write 和实际 data-o-target-id，严禁写操作充当切换。
- .o-panel、.o-head、.o-control、.o-action、.o-inset 用作局部表面与控件。data-o-type 可取 title、figure、number、unit、trace、tick、key。图形共用 --series，图标用 OrbitIcon。自有排印可局部标 data-o-own。整行着色用 data-o-row 留足内距。
- 主图可用 OrbitPlot.mount(host,{labels,values,compare,names,format,onSelect})，缺测用 null。小图用 OrbitPlot.spark。核对[图表契约](../components/plot-props.md)。用 data-o-number、data-o-chart、data-o-panel 标数字、图元、更新区。一个主读数标一次，保留币种、单位与小数子节点。原生 dialog 自动接入。保留切换节点与选态。真实等待用 OrbitMotion.busy(region,work)，失败可恢复并防重复。
- 用具体 id 获取业务 dialog。短确认用 data-o-overlay="dialog"，长表单 header、[data-o-body]、footer 三段，中间滚动。连续查阅用 data-o-overlay="drawer"。宿主管理时标 data-o-surface="host"。详见[弹层](business-dialog.md)。
