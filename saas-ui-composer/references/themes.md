# 场景色板与可读性

先确定用户明确指定的颜色约束。新产品和明确重新设计的产品优先选内置主题。已有项目平时延续原设计。下表提供试排起点，生产监控、电商仪表盘、招聘台链接至独立交互页，其余链接在同一组业务组件上比较配色。前十项是指定的搭配，后四项沿用原有配色。完整变量在 [themes.js](../scripts/themes.js) 中，打开 [外观设置](../assets/orbit.html?tool=appearance) 可导出正在使用的 CSS 变量。

| 业务参考 | theme | 明暗 | 原始色 | 用法 |
| --- | --- | --- | --- | --- |
| [生产监控](../assets/production.html) | `production` | 深 | #042529 / #98A9B4 / #C1E704 | 用酸黄绿突出当前产量或选中设备，银灰承载基线。 |
| [电商仪表盘](../assets/commerce.html) | `commerce` | 深 | #0F0F0F / #282828 / #C1E704 | 用炭黑区分层级，用酸黄绿标出主指标，紫色用于并行系列。 |
| [黑透白](../assets/orbit.html?theme=glass#catalog) | `glass` | 深 | #000000 / #E4E4E8 | 保留黑白对比，明度、线型与标签共同区分系列。 |
| [船舶监控](../assets/orbit.html?theme=fleet#catalog) | `fleet` | 深 | #243844 / #8A8A9A | 以冷灰表示参考线，浅青用于航线与当前对象。 |
| [机械臂监控](../assets/orbit.html?theme=robot#catalog) | `robot` | 浅 | #F8F8F8 / #D8D8DF / #D71018 | 正红标记异常和关键位置，常规操作使用石墨色。 |
| [物流工作台](../assets/orbit.html?theme=logistics#catalog) | `logistics` | 浅 | #FFFFFF / #E0E0E0 | 用浅灰划分密集行，以蓝色标记当前运单。 |
| [招聘台](../assets/hiring.html) | `hiring` | 浅 | #E0E7E0 / #184120 / #30D018 | 森林绿承载文字和主操作，亮绿标记通过与完成。 |
| [航空调度](../assets/orbit.html?theme=flight#catalog) | `flight` | 浅 | #F2F7F9 / #98A9B4 | 银灰用于航班分界，深蓝突出选中班次。 |
| [轻量后台](../assets/orbit.html?theme=paper#catalog) | `paper` | 浅 | #FFFFF2 / #000000 | 黑色主操作与暖白底建立层次，次要信息留在浅底。 |
| [数据统计](../assets/orbit.html?theme=stats#catalog) | `stats` | 浅 | #F8F8F6 | 冰白大面积铺底，紫色主线与青色分类形成对照。 |
| [群青蓝](../assets/orbit.html?theme=blue#catalog) | `blue` | 浅 | #F6F7F9 / #315BDF | 用蓝色统一选中状态和主线。 |
| [鸢尾紫](../assets/orbit.html?theme=violet#catalog) | `violet` | 浅 | #F6F4FA / #6845CB | 用紫色标记工作进度。 |
| [松石青](../assets/orbit.html?theme=teal#catalog) | `teal` | 浅 | #F2F8F7 / #007969 | 让青色负责主操作，蓝色表示比较项。 |
| [陶土橙](../assets/orbit.html?theme=amber#catalog) | `amber` | 浅 | #FAF7F4 / #B34C18 | 陶土色用于强调，蓝绿用于比较。 |

## 场景选择与撞色

1. 选色看常驻内容和最频繁的操作。模板名是用例，一个媒体制作台也可以借用 `commerce` 的炭黑、石墨灰、酸黄绿。它能让视频保留本色，用亮色标出当前编辑点、淡紫标出另一音轨。对比审片可试 `glass`，明亮环境的运营统计可试 `stats`。沿用该业务自身的导航和操作。
2. 先决定一个区域要强调的动作或指标。以中性面承载高密度内容，在局部用高明度主色指示当前对象，低面积的另一色相区分并行数据。主色和状态色相近时同时使用位置、标识和文字。警告用带图标与说明的独立标记，不把装饰橙当作风险判断。
3. 大面积强调和微小操作有不同的亮度要求。仪表盘试一张强调面，编辑器将强色收回到播放头、选区或主按钮。轨道用同一组系列色混入表面色，标签用可读文字色。黑白主题补足线型、图标或纹理。照片与视频不跟随界面染色。
4. 在同一条真实记录、同样屏宽下比较不同主题。先不交互，找当前对象和下一步，再检查悬停、焦点、锁定、错误、空值及黑白模式。若只能靠颜色识别重要状态，补标签或形状。

## 色彩职责

- 先确定页面底色 canvas、卡片和浮层 surface、低层次分区 soft。边线 line 用于分区，hair 标出相邻行。用色差和间距表达层级，避免一层操作套一层描边。
- 主操作同时指定 primary 和 on-primary，强调色 accent 配 on-accent，浅选中背景用 tint。保留原始参考色，文字色按相邻背景校正。比如银灰 #98A9B4 可用于图表参考线，生产监控中的辅助文字会略微提亮。黑透白仍需图例标签和线型，以免单靠灰阶区分系列。
- 告警 #D71018、成功 #30D018、警告 #F76B1C、提示 #FFDD44 用于图标色块和标记。标签文字使用 danger-ink、success-ink、warning-ink、info-ink。用图标和文字再次说明含义。在机械臂主题中把普通主按钮改为石墨色，保留正红用于异常。
- 将大面积指标卡与主按钮分开设色。feature 是卡面，on-feature 是卡片文字，feature-line 用于趋势线。机械臂用银灰底和正红线，物流用浅灰底和蓝线，招聘台用森林绿底和亮绿线。生产监控和电商可用一张酸黄绿主卡突出当前值，邻近图表的参考期改用中性色和虚线。避免用酸黄绿同时表示选中与成功。
- 用小字、控件、图表、告警和真实详情对照试排。正文与背景对比度目标 4.5∶1，关键图形与较大文字目标 3∶1。混色图层按合成后颜色验算。对渐变、截图、头像和图形须另看真实渲染。检查键盘焦点和强制颜色模式。

## 按部位绑定主题

先在宿主已有组件中确认职责，再对新增控件的每个部位做同样的映射。库外组件也应从交互类型推导。下表的变量可以换成宿主的同义变量。

| 部位 | 取色 | 核对方式 |
| --- | --- | --- |
| 面板、弹框与输入 | `surface`、`ink`、`muted`、`line` | 打开弹框后检查浮层是否继承主题。原生下拉箭头用 `select-arrow`，换色后复查内距。 |
| 按钮、勾选、开关与滑块 | `primary` 配 `on-primary`，`accent` 配 `on-accent`，弱选中底用 `tint` | 区分填色与前景。按下后切换主题，检查焦点、滑块手柄和已选项。 |
| 图表、波形与进度 | `accent`、`chart-2`、`chart-3`、`chart-neutral` | 标签用对应的 `-ink`。关键细线在实际底色上不足 3∶1 时使用可读色。相似系列增加虚线、粗细或标签。 |
| 反馈 | `warning` 等表示状态，`warning-ink` 用于小字，`on-warning` 用在实心警告底上 | 失败不能只看颜色，需保留图标、原因与恢复动作。 |
| 装饰与内容 | 纹理、渐变、阴影用主题变量。品牌标识、实物照片、颜色选项和媒体原图保留内容原色 | 内容上的文字、手柄和边框依旧需要对比度。透明蒙版中的黑白只定义覆盖强度。 |

同一项目复用首次确认的 `design.system`。按画布或面板的明暗补全角色。`new` 与 `redesign` 自动选择内置色板，保留传入的尺寸与图标。`existing` 沿用已知颜色。用户点名的 `theme` 优先。项目指定的低对比度组合会在 `warnings` 中列出，调整前先查项目规范。生成 CSS 时保留角色间的配对，切换时换入整组变量。单改一个品牌值不会自动更新已经计算出来的色阶和图像。

CSS 控件使用 `var()` 和 `currentColor`，内联 SVG 覆盖 `fill`、`stroke`、`stop-color`。图片 URL 内的 SVG 不继承宿主颜色，按主题生成资源或用蒙版。对 Canvas 和第三方绘图，更新系列、坐标、提示框及选区颜色，保留缩放、筛选与进度。业务数据变化与主题更新分开处理。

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

## 编排与迁移

浏览器读取 OrbitThemes.themes，Node 端使用 require("./scripts/themes.js").themes。按标识读取对应 tokens，再映射到目标项目的语义变量。主题推荐基于结构化输入和有限的中文行业词，用户明示主题优先。编排器中的配色改变简报和布局预览，可与工作台正在预览的主题分别选择。

参考 [Square UI 日历主题](https://github.com/zerostaticthemes/square-ui/blob/master/templates-baseui/calendar/app/globals.css) 的分层以及 [Dashboard Design 色彩](https://github.com/abdiraimov-otabek/dashboard-design-skill/blob/main/skills/dashboard-design/references/tokens.md) 的数据系列与文字校验方法。具体颜色采用本项目的色板。
