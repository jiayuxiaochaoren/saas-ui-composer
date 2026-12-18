# 场景色板与可读性

项目已确定品牌时保留品牌。下表提供试排起点，生产监控、电商仪表盘、招聘台链接至独立交互页，其余链接在同一组业务组件上比较配色。前十项是指定的搭配，后四项沿用原有配色。完整变量在 [themes.js](../scripts/themes.js) 中，打开 [外观设置](../assets/orbit.html?tool=appearance) 可导出正在使用的 CSS 变量。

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

## 色彩职责

- 先确定页面底色 canvas、卡片和浮层 surface、低层次分区 soft。边线 line 用于分区，hair 标出相邻行。用色差和间距表达层级，避免一层操作套一层描边。
- 主操作同时指定 primary 和 on-primary，强调色 accent 配 on-accent，浅选中背景用 tint。保留原始参考色，文字色按相邻背景校正。比如银灰 #98A9B4 可用于图表参考线，生产监控中的辅助文字会略微提亮。黑透白仍需图例标签和线型，以免单靠灰阶区分系列。
- 告警 #D71018、成功 #30D018、警告 #F76B1C、提示 #FFDD44 用于图标色块和标记。标签文字使用 danger-ink、success-ink、warning-ink、info-ink。用图标和文字再次说明含义。在机械臂主题中把普通主按钮改为石墨色，保留正红用于异常。
- 将大面积指标卡与主按钮分开设色。feature 是卡面，on-feature 是卡片文字，feature-line 用于趋势线。机械臂用银灰底和正红线，物流用浅灰底和蓝线，招聘台用森林绿底和亮绿线。生产监控和电商可用一张酸黄绿主卡突出当前值，邻近图表的参考期改用中性色和虚线。避免用酸黄绿同时表示选中与成功。
- 用小字、控件、图表、告警和真实详情对照试排。正文与背景对比度目标 4.5∶1，关键图形与较大文字目标 3∶1。混色图层按合成后颜色验算。对渐变、截图、头像和图形须另看真实渲染。检查键盘焦点和强制颜色模式。

## 编排与迁移

浏览器读取 OrbitThemes.themes，Node 端使用 require("./scripts/themes.js").themes。按标识读取对应 tokens，再映射到目标项目的语义变量。主题推荐基于结构化输入和有限的中文行业词，用户明示主题优先。编排器中的配色改变简报和布局预览，可与工作台正在预览的主题分别选择。

参考 [Square UI 日历主题](https://github.com/zerostaticthemes/square-ui/blob/master/templates-baseui/calendar/app/globals.css) 的分层以及 [Dashboard Design 色彩](https://github.com/abdiraimov-otabek/dashboard-design-skill/blob/main/skills/dashboard-design/references/tokens.md) 的数据系列与文字校验方法。具体颜色采用本项目的色板。
