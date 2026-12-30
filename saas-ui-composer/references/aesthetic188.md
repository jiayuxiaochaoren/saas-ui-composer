# 核心定制区的独立评审与复测

新计划采用 `reviewVersion:"1.8.8"`。没有核心定制区时，设计结论为 `not-applicable`，不计通过率。旧计划按[旧版盲评](visual187.md)回放。新计划不得用旧回执替代新版评审。

- 只评匿名终稿时读[静态外评](#静态外评)。使用统一量表，另列未测项。
- 要比较多稿时再读[独立校准](#独立校准)和[试排与实测](#试排与实测)。
- 等待回复或返工时读[回执与复测](#回执与复测)。证据不足时保留原稿和待办。

## 静态外评

外评方只看匿名截图、一句话任务、共同参照和八项静态量表。去掉作者、版本、方案说明、品牌外的识别标记、目录名、候选推荐、自动分数和其他评审意见。确认截图已脱敏。每项直接给 0 到本项满分，并指明画面位置、可见事实与对任务的影响。没有参照不能推断跨页一致性。无法判断的轴留空，继续记录可判断的项。

| 字段 | 满分 | 核对依据 |
| --- | ---: | --- |
| composition 构图 | 15 | 主体面积、重心与留白是否服务首要判断 |
| hierarchy 主次 | 15 | 缩小后首先看到的对象、异常和下一步 |
| typography 排版 | 10 | 字阶、单位、数字末位和长值断行 |
| spacing 间距 | 10 | 分组边界、列轴、局部内距与首屏容量 |
| color 配色 | 10 | 语义、层次、对比及去色后的表达 |
| craft 细节 | 10 | 边角、分割、图标、阴影和裁切 |
| task 业务关系 | 10 | 能否从画面找到任务答案和对应操作 |
| consistency 辨识与一致性 | 5 | 对象可区分，同一角色遵循同一视觉规则 |
| interaction 交互 | 8 | 仅内部实测，命中、键盘、结果、恢复各 2 分 |
| responsive 响应 | 7 | 仅内部实测，宽度、溢出、主体、记录、目标可见、命中、容器范围各 1 分 |

在技能目录执行，以下示例只检查漏项，不生成评审意见。

```sh
node -e 'const a=require("./scripts/aesthetic-review");console.log(a.staticScore({composition:12}))'
```

`staticScore(scores)` 只接收前八个静态键。齐全时给出 `points / 85` 与等比百分数 `percent`，始终单列 `untested` 的交互和响应。缺项时返回 `missing`，总分为空。越界或猜测动态项返回 `invalid`。匿名终稿间可以比较静态分布，不得把它换算成完整交付分或真实操作速度。

## 独立校准

先用同一组对象的五种质量级别校准读图者。D 到 S 依次为不可用、干扰明显、可用但粗糙、成熟和精修参照。基准含主次扁平、留白错位、混色、业务关系断开、层层套框、数字错位、溢出、重复强调。以下命令可本地打开，同一基准还可逐项注入缺陷。

```sh
node -e 'process.stdout.write(require("./scripts/aesthetic-benchmark").render(5,{defects:["spacing","color"]}))' > /tmp/saas-calibration.html
```

用独立的 Playwright 页面调用 `await benchmark.capture(page,{dir})`。只传 `bank.public` 和匿名 PNG，隐藏等级、HTML、校准答案和题目顺序。每位评审返回 `{id,reviewer,answers:[{code,percent,defects}]}`。id 来自公开题组，percent 为该图静态百分数，defects 使用公开字典中的键。只供内部复核的 `benchmark.verify(bank,reply)` 重读五张图、复算答卷。每级需正确排序，D/C/B 不到 88，S 至少 88。缺陷召回至少 60%，各级至多误报一项，S 不允许误报。失败须重新校准。修订基准后旧校准失效。

## 试排与实测

沿用[定制区验收](custom-review.md)的场景及主键断言。在 `plan.designScenes` 冻结 route、region、state、width、theme、可选 view、task、reference 和 `sampleHash:blind.hash(sample)`。同一任务同一有序输入实际渲染三种结构，按[独立设计](independent.md)选择主体与动作。保持浏览器、语言、主题、视口、焦点和滚动位置相同。只有两种结构可行时准备包指定 `minimum:2`，场景写明 `twoDraftReason`。近似分布、换色和轻微挪动会被拒绝。

以下示例在已装 Playwright 且有 Chromium 时可直接运行。它创建校准题组、三稿及动态实测，停在待评。示例按钮只显示可恢复的本地回执。真实应用须使用授权样本和可安全恢复的操作，写入只限隔离账套。

```sh
node <<'JS'
const {chromium}=require("playwright")
const fs=require("node:fs"),os=require("node:os"),path=require("node:path")
const blind=require("./scripts/blind-review")
;(async()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),"review188-"))
  const browser=await chromium.launch()
  try {
    const page=await browser.newPage({viewport:{width:960,height:720}})
    const bank=await blind.aesthetic.benchmark.capture(page,{dir:path.join(root,"calibration")})
    const sample=[22,14,0,3],candidates=[],trials={}
    const layouts={
      rows:"section{grid-template-columns:2fr 1fr 1fr}",
      pairs:"article{display:grid;grid-template-columns:1fr 1fr}section{gap:12px}",
      columns:"article{display:flex}section{flex:1;gap:32px}"
    }
    for(const [id,css] of Object.entries(layouts)){
      await page.setContent(`<!doctype html><style>
        body{margin:0}main{padding:16px}section{padding:12px;display:grid}
        button{min-height:36px}${css}
        @media(max-width:600px){article{display:block}section{gap:0}}
        </style><main><h2>偏差核对</h2><article>
        ${sample.map((v,i)=>`<section><span>对象 ${i}</span><strong>${v}</strong>
        <button id="b${i}" onclick="document.querySelector('output').textContent='详情 ${i}'">查看</button>
        </section>`).join("")}</article><output></output></main>`)
      const candidate=await blind.capture(page,{id,structure:id,sample,rows:"section",
        file:path.join(root,id+".png")})
      candidates.push(candidate)
      trials[id]=await blind.aesthetic.captureTrial(page,{candidate,rows:"section",target:"#b0",
        feedback:"output",expected:"详情 0",dir:path.join(root,id),
        restore:p=>p.locator("output").evaluate(el=>el.textContent="")})
    }
    const pack=blind.prepare({reviewVersion:"1.8.8",route:"check",region:"records",state:"ready",
      task:"查找偏差最大对象并定位详情",reference:"同一角色的对象编号、数字及操作区保持一致",
      sample,author:"designer",dir:path.join(root,"anonymous"),candidates,trials})
    const round=blind.record(pack,{ballots:[]})
    fs.writeFileSync(path.join(root,"private.json"),JSON.stringify({bank,round}))
    console.log(root,blind.history([round]).status)
  } finally { await browser.close() }
})()
JS
```

应用中把每个候选的规划对象传给 `blind.capture` 的 `composition`，以便比较任务路径与实际几何。两次采集的 `scope` 和 `rows` 必须一致。初始为窄屏时将 `alternateWidth` 改成实际桌面宽度。交互探针通过 Tab 和 Enter 激活，可显式指定 `tabKey:"Alt+Tab"`、`key:"Space"`。macOS WebKit 默认用 Option+Tab。保留聚焦、回执、恢复和另一宽度的实图。此处只检查一个可恢复主动作和另一宽度，复杂表单、权限、其他断点和错误态仍须[完整交付验收](delivery-audit.md)。

## 回执与复测

1. 给两位独立评审相同的 `pack.public` 与匿名目录里的图片。每位返回 `{id,reviewer,pick,reason,scores,notes,blockers}`，其中 id 为 `pack.public.id`。scores 和 notes 按匿名图代号再按八个静态键填写。blockers 按代号列阻断位置和影响。pick 必须是本人静态无阻断最高分之一，或全退 null。内部附上同一评审的 `calibration:{pack:bank,reply}`。身份由发起方确认，必须隔离上下文。摘要只校验归档一致性。
2. `blind.record(pack,{ballots})` 保存原始答卷和回执，`blind.history(rounds)` 重新验证。初评取逐项均值。选择不同、分差超过 8 分、单项是否达标或阻断结论不一，需第三位重新盲评。初评所选达到 95 也须第三评。三人取逐项中位数。保留每稿与各轴的均值、中位数、极差、标准差、票数及分歧。构图、主次、业务关系、交互、响应须达到各自的 80%，其余至少 60%。实测失败、主体缺失、横向溢出或多数阻断均退回该稿。综合分至少 88、合格稿中最高且获至少两票才能定稿。95 及以上还须三票一致才列精品。
3. 异步调用 `await blind.iterate({reviewVersion:"1.8.8",render,readers,rounds,limit:3})`。render 接收 `{round,previous}` 并返回新 pack。readers 为隔离的评审回调，分别只收到公开题组，由调用方附上校准回执。缺席、无回复或缺实测停在 pending，保留返回的 rounds，补评时只传新增读者。可用 `blind.refinement.collect(pack,{ballot,readers})` 继续收件，缺失的实测可通过 ballot.trials 补齐，不能覆盖已有实测。无读者时不要自行填写。答卷无效时保留原件并更正来源。
4. 仅 revise 可以返工。按 `previous.findings` 追到出问题的原稿，布局问题回到分区，交互回到动作，跨页共性问题修共享实现。新包传 `repair:{receipt:previous.receipt,from,to,fixes:[{finding,change,verification}]}`。from、to 是私有原稿和复测稿 id。fixes 逐条关联该原稿的 finding id、实际改动与复测结果。使用新目录重拍并重新盲评。不能重选退回图、替换样本或绕过未解决问题。轮次耗尽仍退回就报告缺口。
5. 把 rounds 保存至同一 designScene。选中稿存在版面提醒要填 disposition。交付验收重读原图、匿名图、校准与实测图，核对选中稿和最终业务页同场景截图摘要。单独保留终稿外评的静态结果及未测项。
