# 场景色板与可读性

先确定用户明确指定的颜色约束。新产品和明确重新设计的产品优先选内置主题。已有项目平时延续原设计。下表提供十一套场景主题与四套经典配色。完整变量在 [themes.js](../scripts/themes.js) 中，打开 [外观设置](../assets/orbit.html?tool=appearance) 可导出正在使用的 CSS 变量。

| 业务参考 | theme | 明暗 | 原始色 | 用法 |
| --- | --- | --- | --- | --- |
| [生产监控](../assets/production.html) | `production` | 深 | #161616 / #EFE8DB / #D69C70 | 石墨底和暖瓷白读数突出当前工位，铜杏标注对照产量，雾紫仅用于独立系列。 |
| [电商仪表盘](../assets/commerce.html) | `commerce` | 深 | #0F0F0F / #282828 / #C1E704 | 用炭黑区分层级，用酸黄绿标出主指标，紫色用于并行系列。 |
| [黑透白](../assets/orbit.html?theme=glass&tool=precision) | `glass` | 深 | #000000 / #E4E4E8 | 保留黑白对比，明度、线型与标签共同区分系列。 |
| [白透黑](../assets/orbit.html?theme=ink&tool=precision) | `ink` | 浅 | #F1F1F2 / #FFFFFF / #202023 | 浅灰画布衬白色卡面，墨黑用于操作与读数，内嵌区保持灰阶。 |
| [船舶监控](../assets/orbit.html?theme=fleet#catalog) | `fleet` | 深 | #101721 / #E7CCA1 / #92A4E5 | 夜海蓝底上用浅金标记当前船舶，长春花蓝绘制计划航迹，偏差另配线型。 |
| [机械臂监控](../assets/orbit.html?theme=robot#catalog) | `robot` | 浅 | #EFEFEE / #313236 / #A37249 | 常规操作和读数用石墨色，风险用红色与状态标签。 |
| [物流工作台](../assets/orbit.html?theme=logistics#catalog) | `logistics` | 浅 | #EFF0F2 / #254776 / #B46D4E | 墨蓝标注选中运单与主线路，陶土色只在比较流向时出现。 |
| [招聘台](../assets/hiring.html) | `hiring` | 浅 | #EFF1ED / #244A3B / #63816F | 森林绿标出主操作，鼠尾草绿区分团队或阶段，录用和退回另写结果。 |
| [航空调度](../assets/orbit.html?theme=flight#catalog) | `flight` | 浅 | #F1F0EF / #30385F / #B36047 | 珍珠浅底与墨靛色区分当前航班，赤陶色标记对照时段，雾紫区分第三组资源。 |
| [轻量后台](../assets/orbit.html?theme=paper#catalog) | `paper` | 浅 | #F1EFEA / #302D29 / #786956 | 暖白底和深墨文字区分层次，适合长表单与日常核对。 |
| [数据统计](../assets/orbit.html?theme=stats#catalog) | `stats` | 浅 | #F1F0F3 / #483966 / #A67837 | 暗紫主线与琥珀色对照系列，附直接标签或实虚线。 |
| [群青蓝](../assets/orbit.html?theme=blue#catalog) | `blue` | 浅 | #EFF0F4 / #304FA8 / #AB7448 | 群青统一选中状态和主线，柔和赭色用于对比。 |
| [鸢尾紫](../assets/orbit.html?theme=violet#catalog) | `violet` | 浅 | #F2EFF3 / #624393 / #B56676 | 鸢尾紫标记当前进度，玫瑰色用于对照。 |
| [松石青](../assets/orbit.html?theme=teal#catalog) | `teal` | 浅 | #EDF1EF / #155F55 / #AC7056 | [门诊](../assets/medical.html)用松石青标出所选号码和主操作，暖陶色用于可比系列。 |
| [陶土橙](../assets/orbit.html?theme=amber#catalog) | `amber` | 浅 | #F3EFEB / #94452A / #535E87 | 陶土色强调当前值，靛蓝区分对照。 |

## 场景选择与撞色

选色看常驻内容和最频繁的操作。媒体制作台可借用 `commerce` 的炭黑、石墨灰、酸黄绿，对比审片可试 `glass`，明亮环境的运营统计可试 `stats`。沿用业务自身的导航和操作。照片与视频保留原色。

固定项目色板后，逐页说清「第一眼要认出谁，需要与谁区分」。按数据关系选一种主要方式，辅助区域可以收敛到微强调。中性面、主色、辅助色的 **85% / 10% / 5%** 只供起稿参考，不按像素占比判定合格。主色与状态色相近时以图标和文字另标异常。装饰面积、饱和度与文字对比度分别调整。

| 数据关系 | 撞色方式与 `emphasis` | 落点与退路 |
| --- | --- | --- |
| 反复查找、批量核对 | 微强调 `micro` | 中性列表只突出当前行、关键值或主动作。选中项另加勾、边线或「当前」标记 |
| 两个口径可比，或总量与拆分相互解释 | 双强调 `dual` | 主线和对照分别绑定系列色，固定图例顺序并用实虚线或形状区分。缺对照时撤去相应图例与颜色 |
| 一个结果决定下一步 | 大面积撞色 `feature` | 一张重点卡用成对的背景与前景色，其他卡退回普通面。无优先项时收回整面强调 |
| 选中设备的实测状态发生变化 | 局部光影 `glow` | 光影局限在设备或读数旁。目标与实测分列，回执前不显示已生效。离线或缺依据时撤光并标明状态 |
| 多轨剪辑、复杂图表 | 多系列撞色 `series` | 依稳定系列标识配色，轨道色混入表面色，标签、线型、纹理共同区分。筛选后保持映射，缺系列时精简 |
| 长时阅读、多种状态同时出现 | 低饱和撞色 `muted` | HR、医疗、协作等用柔和分组底和清晰文字。保留异常图标、状态词、可见焦点和高对比操作 |

例如同一套视频制作主题，首页看趋势和分类可用双强调，重点金额或数量另由一张主卡承载。查项目时恢复中性底，只标当前项目与主操作。编辑时按音轨、画面、字幕分系列，播放头保留主强调色。库外「片段复核」也按动作拆分，筛选行沿用微强调，跳到轨道后复用原系列与当前帧，失败时显示原因和重试入口。

## 视觉风格

先用任务确定[页面结构](page-layout.md)，再按使用环境和操作姿势处理分区。风格可独立试换，确认后同一工作区沿用公共尺寸与图标。局部差异要能说明对操作的帮助。已有项目的已知规格优先。

| 使用方式 | 视觉风格与 `style` | 影响的布局和部件 |
| --- | --- | --- |
| 桌面连续核对 | 极简专业 `minimal` | 细分割线、小圆角、弱阴影，压缩行距并对齐列轴，留足点击区域 |
| 浏览摘要和协作内容 | 柔和悬浮 `soft` | 放宽组间距，用较大圆角、柔和阴影或轻渐变分组，少嵌套容器 |
| 值班监控与精确定位 | 精密工业 `industrial` | 紧凑行列、等宽数字、刻度与固定单位槽，告警有形状和文字 |
| 低照度值守、审片 | 沉浸暗色 `immersive` | 深浅表面分层、弱边框、当前对象局部提亮。固定浅色品牌时保留其明暗，另评估暗色版本 |
| 连续编辑与多区联动 | 编辑工作站 `workstation` | 工具栏靠近内容，分区可调整、独立滚动，共用时间轴或选中对象。窄屏保留上下文和返回路径 |
| 直接控制房间或设备 | 空间控制 `spatial` | 位置、设备与仪表联动，调节过程中数值即时响应。无位置数据时改分组列表 |

高频操作保持布局稳定，按下后立即给局部反馈，减少入场与重复过渡。低频查看可以放宽分组，必要时用短过渡解释变化。触屏优先命中区，减少动态效果时直接给终态。不可为风格新增无数据的面板、权限或写操作。

## 中性色层级

先固定数据、交互和密度，分别设计浅色与深色。浅色主题先按白透黑的明度关系排版。让画布略深于卡面，保留主题本身的冷暖倾向，暂时收起装饰和品牌色，检查能否找到工作区、选中对象和主操作。深色逐层提亮可操作表面，靠明度差和局部亮边保留轮廓。分别从真实背景校正次要文字、禁用图标和焦点。

| 部位 | 变量 | 复核 |
| --- | --- | --- |
| 页面与分组 | `--canvas`、`--soft` | 先拉开画布与内容的明度，再用间距和对齐分组。密集表格内用细分隔线 |
| 卡面 | `--surface`、`--surface-edge`、`--surface-shadow` | 按视觉风格选细边或轻投影。关掉阴影仍能看清分组，嵌套内容避免重复抬高 |
| 内嵌底槽 | `--recessed`、`--inset-shadow` | 浅色下压暗轨道或分段选择器底槽，必要时只沿内缘加浅影 |
| 手柄与活动按钮 | `--control`、`--control-shadow` | 在底槽上保留清晰轮廓，短投影跟随可移动部位，检查轨道两端与按下状态 |
| 悬停与选中 | `--hover`、`--selected` | 悬停邻项时保留当前勾选、形状或文字。焦点另用轮廓 |
| 菜单与浮层 | `--raised`、`--surface-shadow` | 在卡面、反色主卡和表格上分别打开，检查边界、遮挡和焦点 |

按 `design.color.mode` 和 `design.color.neutrals` 核对宿主变量，按 `design.material.target` 把材质落实到对应部位。可用[同组件对照](../assets/orbit.html?tool=lab&scene=components)比较 `ink` 和 `glass`，再换目标主题。已有项目保留确认过的色值和阴影，只补缺失的职责。

## 色彩职责

- 边线 `line` 用于分区，`hair` 标出相邻行。用色差和间距表达层级，避免一层操作套一层描边。
- 主操作同时指定 `primary` 和 `on-primary`，强调色 `accent` 配 `on-accent`，弱强调背景用 `tint`。文字色按相邻背景校正。辅助色用于确实需要区分的第二组数据，避免把同一高亮铺到按钮、整行、徽章和图表。
- 单独设置重点卡的 `feature`、`on-feature` 和 `feature-line`。浅色概览可用一张深墨主卡，其他读数留在亮面。切到核对列表时收回整面强调。卡内箭头、图标、趋势线和焦点按局部底色校验。
- `danger`、`success`、`warning`、`info` 分别提供浅色与深色模式的状态色，切换时一起更新底色、实心标记上的 `on-*` 和浅底标签的 `*-ink`。保留图标和文字。支出增长用数字、箭头和对照线，超过明确预算上限才标超支。机械臂主操作用石墨色，红色留给风险。
- 用小字、控件、图表、告警和真实详情对照试排。正文与背景对比度目标 4.5∶1，关键图形与较大文字目标 3∶1。混色图层按合成后颜色验算。对渐变、截图、头像和图形须另看真实渲染。检查键盘焦点和强制颜色模式。

## 按部位绑定主题

先在宿主已有组件中确认职责，再对新增控件的每个部位做同样的映射。库外组件也应从交互类型推导。下表的变量可以换成宿主的同义变量。

| 部位 | 取色 | 核对方式 |
| --- | --- | --- |
| 面板、弹框与输入 | 按[中性色层级](#中性色层级)选底，文字用 `ink`、`muted` | 打开弹框后检查浮层是否继承主题。原生下拉箭头用 `select-arrow`，换色后复查内距。 |
| 按钮、勾选、开关与滑块 | `primary` 配 `on-primary`，`accent` 配 `on-accent`，选中底用 `selected` | 区分填色与前景。按下后切换主题，检查焦点、滑块手柄和已选项。 |
| 图表、波形与进度 | `accent`、`chart-2`、`chart-3`、`chart-neutral`，额外填充用 `chart-4`、`chart-5` 配纹理 | 标签用 `ink` 或已提供的系列文字色。关键细线在实际底色上不足 3∶1 时使用可读色。 |
| 反馈 | `warning` 等表示状态，`warning-ink` 用于小字，`on-warning` 用在实心警告底上 | 失败不能只看颜色，需保留图标、原因与恢复动作。 |
| 装饰与内容 | 纹理、渐变、阴影用主题变量。品牌标识、实物照片、颜色选项和媒体原图保留内容原色 | 内容上的文字、手柄和边框依旧需要对比度。透明蒙版中的黑白只定义覆盖强度。 |

同一项目复用首次确认的 `design.system`。按画布或面板的明暗补全角色。`new` 与 `redesign` 自动选择内置色板，保留传入的尺寸与图标。`existing` 沿用已知颜色。用户点名的 `theme` 优先。项目指定的低对比度组合会在 `warnings` 中列出，调整前先查项目规范。生成 CSS 时保留角色间的配对，切换时换入整组变量。单改一个品牌值不会自动更新已经计算出来的色阶和图像。

CSS 控件使用 `var()` 和 `currentColor`，内联 SVG 覆盖 `fill`、`stroke`、`stop-color`。图片 URL 内的 SVG 不继承宿主颜色，按主题生成资源或用蒙版。对 Canvas 和第三方绘图，更新系列、坐标、提示框及选区颜色，保留缩放、筛选与进度。业务数据变化与主题更新分开处理。

按 `design.color.series` 将样式绑定到稳定的业务键。参照[财务总览](../assets/orbit.html?tool=lab&scene=finance&pair=mono)，收支用实线与虚线，支出环图中相近的灰阶用斜纹与点纹，图例复用同一标记。新增系列从当前主题派生，换肤时同步更新纹理前景与底色。筛掉一类再按金额排序，核对保留项在图形、图例和明细中仍对应同一科目。

### 实测生成的页面

在目标项目把选择器换成真实控件。用 Playwright 的 `page.evaluate` 执行[主题检查脚本](../scripts/theme-audit.js)。`token` 核对实际颜色与主题容器的变量，`change` 用于预期改变的合成属性。若两套主题共享某个颜色，不要求该颜色变化。选择器应指向当前可见且已稳定的控件。

```js
const audit = require("./scripts/theme-audit.js");
const checks = [
  { selector: ".volume", property: "background-color", token: "--primary" },
  { selector: ".volume", pseudo: "::before", property: "background-color", token: "--on-primary" },
  { selector: ".level stop:first-child", property: "stop-color", token: "--accent" },
  { selector: ".summary", property: "background-image", change: true }
];
const first = await page.evaluate(audit, { checks });
await page.getByRole("button", { name: "招聘台" }).click();
// 等待本项目的主题更新完成，再取样。
const next = await page.evaluate(audit, { checks, previous: first.paint });
const issues = first.issues.concat(next.issues);
if (issues.length) throw Error(issues.join("\\n"));
```

主题挂在子树时传 `root` 选择器。脚本核对计算样式。另查截图里的文字对比、遮挡、画布和渐变叠色，验证键盘、减少动效及强制颜色。写入失败、已选择和空结果分别验收，不能用一次默认截图代替。

## 卡片换肤验收

1. 先区分业务优先级和事件状态。强调面和文字成对取色，常规操作用 `primary` 与 `on-primary`。告警、等待和成功用小面积状态色，保留图标和文字。处理完的队列降低强调，撤销后恢复。以[客服值班](../assets/orbit.html?tool=cards&item=dc-flag)为例，待接手卡用 `accent` 和 `on-accent`，接手按钮用主操作色，等待与已接手分别有状态点和文字。
2. 摘要面从 `surface` 混入少量强调色，选中、悬停、键盘焦点各有可辨识的边界。折线、容量条、点阵及摘要流线跟随主题。检查 SVG 的 `stop-color`、描边、伪元素纹理、窄屏覆盖规则和动态创建的图形。同步验收纹理最深和最亮处，给长标签留出不受纹理影响的空间。
3. 保留同一条已处理记录和另一条选中记录，依次切换同明度的两种色板、相反明度的色板，再切回原配色。用实际渲染核对背景、文字、色标和按钮，不能只检查根节点变量。换肤不重建队列、不重播入场、不改变当前选择。再测清空后切换与撤销，以及手机端、键盘和强制颜色模式。

## 主题实验室

打开 [Orbit 主题实验室](../assets/orbit.html?tool=lab)。离线使用时保留同目录的模板。浏览器直接打开本地文件时可能限制跨页读取，真实页面的文字抽检优先通过本地 HTTP 运行。在技能目录运行 `python3 -m http.server 4631 --bind 127.0.0.1 --directory assets`，打开 [本机明暗对照](http://127.0.0.1:4631/orbit.html?tool=lab&scene=components)。端口占用时换一个空闲端口，同时更换链接中的端口。

1. 两侧使用同一模板、同一页面、相同记录与屏宽，先固定风格和撞色，只换主题。再固定主题，只换风格。最后逐项调整撞色方式、强调面积或饱和度。对照时让两侧停在同一对象与状态。
2. 带着候选方案换业务场景。可在[产线监控](../assets/orbit.html?tool=lab&scene=production&theme=production&compare=fleet)比较生产与船舶两种暗色，在[跟进日程](../assets/orbit.html?tool=lab&scene=schedule&theme=flight&compare=ink)比较航空调度与白透黑。也可以用[同一账本](../assets/orbit.html?tool=lab&scene=finance&theme=flight&compare=ink)核对主卡内小字和环图纹理，或用[两套浅色控件](../assets/orbit.html?tool=lab&scene=components&theme=violet&compare=teal)核对底槽、手柄和禁用状态。回到目标项目复测长名称、窄屏、异常与权限差异。
3. 在「静态首屏」开启灰度、无动效和无悬停，对照[四个问题](#静态首屏验收)逐项确认。待页面稳定后重新抽检文字。「文字对比度」只抽检可测的纯色底文字，「图表辨识」用三系列样本比较配色。渐变、图上标注、选中叠色以及实际图表在灰阶下的辨识度另看渲染。未测到的状态留作待验。
4. 为采用的方案命名并在本机保存，导出单套 CSS 变量与 JSON 配置。浏览器禁用存储时直接导出。迁移时把变量绑定到宿主组件，并按配置实现分区和动效。导出文件不包含业务布局和操作代码。

### 出海方案对照

1. 打开[语言对照](../assets/orbit.html?tool=lab&scene=launch)。两侧默认使用同一主题和站点总览 A，左侧为 A5 专业生产力，右侧为 A6 精品品牌。用「视觉语言」选[其余方向](layout-diversity.md#视觉语言)，观察首要数字、站点阶段和逐日读数。单独预览时也可切换「方案 A」与「方案 B」。
2. 打开[版式对照](../assets/orbit.html?tool=lab&scene=launch&pair=layout)。两侧默认使用专业生产力，比较站点总览 A 和经营分析 B。用「出海版式」换成项目运营 C 或数据探索 D。按「版式对照」会把左侧的视觉语言、主题、风格和撞色设置复制到右侧，按「语言对照」则统一左侧的版式和用色，保留两套不同的视觉语言。
3. 实验室的两个预览独立操作。分别选同一期间、站点与指标，核对摘要、逐日数据与进入项目的路径。需要共用筛选和待办结果时，打开[工作台内并排对照](../assets/launch.html?view=A5&compare=A6)。回到实验室开启「静态首屏」时先把指针移出业务区域，复核当前指标、异常和下一步。

## 静态首屏验收

在[主题实验室](../assets/orbit.html?tool=lab)先试，再在交付页面复测。**关闭颜色、关闭动效、不移动鼠标**三项同时生效。使用灰度显示，启用减少动态效果，停用剩余动画并让图表和数值显示最终结果。指针停在内容外，从新打开的首屏开始，避免焦点、悬停或提示框提前暴露答案。只看截图逐项回答。

| 要辨认什么 | 首屏应看得见的证据 |
| --- | --- |
| 页面如何分区，数据属于谁 | 范围标题、主从分组、当前筛选与关键统计口径 |
| 当前对象是谁 | 常显选中标记，详情复述对象标识。尚未选择时有明确提示 |
| 异常在哪里 | 文字、图标或形状提示受影响的对象与原因。另用含异常的样本复测，数据未知与正常分开 |
| 下一步做什么 | 动作与目标在同一组，受限时说明原因和可行的下一步，只读页面保留查阅或返回入口 |

任一项只能靠颜色、移动或悬停说明时，调整层级、标签、位置或形状后重测。记录模板、页面、视口、当前范围、四项证据和未测项。`design.acceptance` 提供检查要求，是否通过以实际截图和交互为准。

恢复显示后逐一验证常态、悬停、键盘聚焦、选中、禁用、异常。再验证按下、加载、空结果、失败重试和强制颜色模式。用同一组数据切换同明度与相反明度配色，复查文字、图形、系列标签和选中对象。

## 编排与迁移

浏览器读取 `OrbitThemes.themes`，Node 端使用 `const themeKit = require("./scripts/themes.js")`。主题实验室和编排器导出的 CSS 共用 `pageTokens`（浏览器的 `OrbitThemes.pageTokens`，Node 的 `themeKit.pageTokens`）。用 `design.color.page` 核对本页相对项目色板的变化。使用 `css(design.system, design)` 导出当前页变量，单独传 `design.system` 可导出项目基色。系列较多时，额外填充可以直接使用 `background: var(--series-stripes)` 和 `background: var(--series-dots)`。已有项目沿用宿主变量，按 `design.color.bindings` 把变量落到实际组件。跨页传递原先确认的 `design.system`，避免把概览的强调面积和饱和度带入列表。用户明示主题优先，编排器预览与工作台可分别换肤。

参考 [Square UI 日历主题](https://github.com/zerostaticthemes/square-ui/blob/master/templates-baseui/calendar/app/globals.css) 的分层以及 [Dashboard Design 色彩](https://github.com/abdiraimov-otabek/dashboard-design-skill/blob/main/skills/dashboard-design/references/tokens.md) 的数据系列与文字校验方法。具体颜色采用本项目的色板。
