---
name: saas-ui-composer
description: 设计、实现或评审 SaaS 产品、多页管理模板、后台、工作台、数据看板和登录入口。自主构图、跨业务组件复用、改版和版本管理。
---

# SaaS UI Composer · v1.10.12

默认一套。新产品独立设计，隔离其他项目偏好。[改版](references/redesign.md)先看原页，[版本锁](references/versions.md)核对 active。S 为技能路径。

1. **任务。** 沿一笔记录核对角色、对象、统计范围、操作和回执。按[产品](references/product.md)区分入口、可回访详情、连续核对与短操作。写[简报](references/design.md)，必要时用 `node "$S/scripts/design.js" brief.json --guide` 核对事实。
2. **构图。** 从业务决定首要判断、证据和下一步。可从[实图](references/examples.md)自主选择适合迁移的关系与视觉特点，不适合就不借。自定[产品语言](references/themes.md)、导航与素材。按任务分别组织[各页](references/page-layout.md)，给文字和操作留空间。只写一份 vision，缺方向才用 --suggest。
3. **实现。** 按[基础规范](references/foundation.md)接入字段、状态、共享弹层。--out 一次导出并保留首个可运行稿。使用变量、page.js 和 motion.js。按行为与尺度[复用原件](references/region-reuse.md)，普通表格的 controlHeight 限 32–52，高内容自然撑开。缺口[自主设计](references/independent.md)。
4. **实测。** 首稿即按[走查](references/page-review.md)用业务脚本运行 `node "$S/scripts/verify-page.cjs" app/index.html walk.cjs first`，交付前同目标用 retest，实图记录单独提供。OrbitCheck 只查当前帧。缩看首屏主次，放大核对卡面、悬停内距、折叠导航、宽窄屏、键盘、动效和[弹层](references/business-dialog.md)。走到下一页核对对象、返回与回执。只修失效区域。交付成品、实际调用和限制，缺证留待验。发布时另核同一修订。

[兼容检查 · preflight → capture → replay → audit](references/delivery-audit.md)
