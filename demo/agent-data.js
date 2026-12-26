// Local simulation only. Every view reads the same run and step receipts.
(function () {
  "use strict";
  const tools = [
    ["library", "产品知识库", "source", "读取产品档案、定价快照与版本记录。"],
    ["crm", "客户档案", "source", "读取已授权的线索、商机与合同摘要。"],
    ["desk", "服务工单", "source", "读取已脱敏的服务会话与回访标签。"],
    ["events", "事件仓库", "source", "读取活动、渠道和产品行为样本。"],
    ["web", "网页检索", "search", "匹配本地保存的产品公告与帮助文档快照。"],
    ["query", "数据查询", "search", "按任务范围筛选记录，返回分组结果。"],
    ["insight", "分析引擎", "analyze", "提取变化与例外，给出可回查的结论。"],
    ["writer", "文档生成", "compose", "将发现与建议整理为可下载的纯文本。"],
    ["feishu", "飞书消息", "send", "人工确认后生成群消息的本地模拟回执。"],
  ];
  const profiles = [
    ["research", "洞察研究员", "跟踪竞品定价、版本与市场变化", "library", "web", "增长策略组",
      "先核实产品档案和公开公告的日期，按影响排序。区分已发布的变化与建议。"],
    ["sales", "销售助理", "整理商机、合同与客户跟进建议", "crm", "query", "销售一组",
      "按客户去重，区分已签合同与预计商机。每项风险给出一个跟进行动。"],
    ["support", "客服质检员", "复核工单、响应时效和服务质量", "desk", "query", "服务体验组",
      "只引用脱敏工单，列出样本范围，区分首次响应和最终解决。"],
    ["growth", "运营分析师", "分析转化漏斗、留存和渠道表现", "events", "query", "产品运营组",
      "核对统计周期、分母和去重规则，标明异常环节与下一步验证方法。"],
  ];
  const kinds = ["source", "search", "analyze", "compose", "send"];
  const stageNames = {
    research: ["读取档案", "检索动态", "分析变化", "撰写周报"],
    sales: ["读取客户", "查询记录", "评估商机", "编写简报"],
    support: ["读取工单", "筛选样本", "分析问题", "整理反馈"],
    growth: ["读取事件", "筛选数据", "分析指标", "撰写报告"],
  };
  // One topic per run. The finding shown in a reply is the same finding
  // carried through analysis, the document and the proposed group message.
  const topics = [
    ["research", "竞品动态周报", "竞品|周报|定价|北辰|云桥|沐光",
      "汇总过去 7 天北辰、云桥和沐光的产品动态，重点看价格与 AI 功能，整理成周报发到增长策略组。",
      "6 月 11 日至 17 日 · 3 家协作产品的定价页与更新日志",
      ["北辰 · 06/12　团队版年付折算月价从每席 60 元降至 48 元，降幅 20%。",
       "云桥 · 06/15　上线 AI 会议纪要，专业版每月含 30 小时转写。",
       "沐光 · 06/17　企业版新增跨部门知识检索，默认沿用原文档权限。"],
      "北辰团队版降价 20%，云桥和沐光分别上线 AI 会议纪要与跨部门知识检索。",
      "优先复核 20 席团队的年付报价。按新单价计算，北辰全年费用减少 2,880 元。"],
    ["sales", "华东商机复盘", "华东|商机|谈判", "找出华东区停留在商务谈判阶段超过 14 天的商机。",
      "华东区 · 18 笔在谈商机", ["云帆科技 · 26.8 万元，停留 21 天。", "鹿鸣设计 · 7.2 万元，停留 16 天。"],
      "两笔商机超过 14 天未推进，预计金额合计 34 万元。", "先与云帆采购确认合同条款，再跟进鹿鸣的试用反馈。"],
    ["support", "重点工单回访", "回访|工单", "筛选昨天标记为需要回访的高优工单，整理给服务体验组。",
      "6 月 17 日 · 16 张高优工单", ["TK-327 · 账号同步延迟，待确认恢复。", "TK-336 · 导出超时，待补发文件。"],
      "16 张高优工单中有 2 张需要继续回访。", "跟踪 TK-327 的同步结果，并核对 TK-336 附件。"],
    ["growth", "试用转化分析", "试用|转化|漏斗", "拆解本周试用申请到首次激活的转化表现。",
      "6 月 11 日至 17 日 · 试用申请去重账号", ["新增试用 320 个，完成配置 256 个。", "首次激活 192 个，占申请账号的 60%。"],
      "从申请到激活共流失 128 个账号，配置前后各 64 个。", "向完成配置但未激活的账号展示首个任务模板。"],
    ["sales", "续费风险清单", "续费|合同|到期", "梳理未来 30 天到期的未续费合同。",
      "6 月 18 日至 7 月 17 日 · 9 份到期合同", ["启禾生物 · 6 月 24 日到期，4.8 万元。", "凌越汽车 · 7 月 6 日到期，9.6 万元。"],
      "两家客户尚未确认续费，涉及 14.4 万元。", "优先预约启禾生物，核对席位数量。"],
    ["research", "企业版价格对照", "企业版|价格|报价", "对比 50 席企业版的两份年度报价。",
      "6 月 17 日 · 50 席企业版含税年付报价", ["云桥 · 年费 48,000 元，含单点登录。", "沐光 · 年费 54,000 元，含年度培训。"],
      "两份报价相差 6,000 元，服务范围不同。", "补齐培训与单点登录报价后再比较总成本。"],
    ["growth", "渠道投入复盘", "渠道|获客|投放", "对比品牌搜索和行业社群的获客成本。",
      "6 月上半月 · 已核验新客", ["品牌搜索 · 花费 9,600 元，新增 80 家。", "行业社群 · 花费 5,400 元，新增 60 家。"],
      "社群获客成本为每家 90 元，比品牌搜索少 30 元。", "补看两个渠道的次周留存，再决定预算。"],
    ["support", "客服响应抽检", "响应|首响|抽检", "抽检晚班 5 分钟首响达标率。",
      "6 月 16 日晚班 · 随机抽取 80 个会话", ["5 分钟内首响 72 个。", "超时 8 个，其中 6 个发生在交接班前后。"],
      "首响达标率 90%，超时主要集中在交接班。", "试行 15 分钟交接重叠，下一班复测。"],
    ["growth", "新客留存观察", "留存|新客", "统计 6 月 8 日新客的第七日留存。",
      "6 月 8 日 · 200 名新注册用户", ["6 月 15 日回访 84 人。", "其中 56 人完成过协作邀请。"],
      "新客第七日留存率为 42%。", "分别观察完成和未完成邀请的两组用户。"],
    ["research", "产品发布摘要", "发布|版本|功能", "整理本月两项协作功能的发布时间。",
      "6 月 1 日至 15 日 · 产品更新日志", ["北辰 · 6 月 9 日开放共享日历。", "云桥 · 6 月 15 日开放会议纪要。"],
      "两次发布均覆盖团队协作流程。", "补测会议纪要导入共享日历的流程。"],
    ["sales", "线索分配检查", "线索|分配", "核对展会线索分配情况。",
      "杭州展会 · 去重后 64 条线索", ["已分配 58 条。", "余下 6 条缺失业务地区。"],
      "有 6 条线索待补充地区后分配。", "通过展会登记表查找对应城市。"],
    ["support", "导出故障归因", "导出|超时|故障", "整理导出失败相关工单的共同点。",
      "6 月上半月 · 导出相关工单", ["批量导出超时 9 张。", "权限不足 3 张。"],
      "12 张相关工单中，批量导出超时占 75%。", "复现超过一万行时的导出耗时。"],
    ["growth", "活动报名追踪", "活动|报名|直播", "汇总线上直播报名与出席情况。",
      "6 月 12 日 · 协作公开课", ["有效报名 450 人。", "实际进入直播间 315 人。"],
      "出席率 70%，135 人未出席。", "面向未出席用户整理回放目录。"],
    ["sales", "大客户跟进计划", "大客户|拜访|跟进", "列出本周有拜访安排的重点客户。",
      "6 月 15 日至 21 日 · 重点客户日历", ["知微数据 · 周四确认试点范围。", "万舟智造 · 周五讨论采购流程。"],
      "本周两场拜访分别涉及试点范围和采购流程。", "准备试点方案与采购材料清单。"],
    ["research", "帮助中心对照", "帮助|教程", "比较两家帮助中心的新手教程覆盖范围。",
      "6 月 12 日 · 新手教程目录", ["北辰 · 8 篇，含 2 条视频。", "沐光 · 6 篇，含 3 个练习模板。"],
      "北辰偏重视频讲解，沐光提供可直接练习的模板。", "在新手教程中加入可操作的练习。"],
    ["support", "满意度低分复盘", "满意度|低分", "归纳本周低分评价涉及的问题。",
      "6 月 8 日至 14 日 · 94 份评价", ["等待过长 4 份。", "未解决原问题 2 份。"],
      "低分评价共 6 份，等待时长是首要问题。", "优先跟进两条未解决的会话。"],
    ["sales", "报价审批进度", "审批|报价", "整理未完成审批的报价。",
      "6 月 14 日 · 11 份报价", ["财务复核中 2 份。", "销售主管待确认 1 份。"],
      "仍有 3 份报价等待审批。", "核对折扣依据与合同期限。"],
    ["growth", "邀请路径分析", "邀请|成员", "看一下成员邀请流程的完成率。",
      "6 月 8 日至 13 日 · 新建团队", ["创建团队 160 个。", "成功邀请成员 104 个。"],
      "65% 的新团队已完成首次邀请。", "核查其余 56 个团队的邀请链接状态。"],
    ["support", "服务知识缺口", "知识|自助", "根据转人工记录找出自助服务的知识缺口。",
      "6 月 12 日 · 38 条转人工记录", ["权限转移问题 11 条。", "发票重开问题 8 条。"],
      "两类高频问题占转人工记录的一半。", "补充权限转移与发票重开操作图解。"],
    ["research", "集成能力调研", "集成|接口|连接", "比较两家团队工具的第三方集成数量。",
      "6 月 12 日 · 集成目录快照", ["北辰 · 32 项集成。", "云桥 · 28 项集成。"],
      "北辰比云桥多 4 项公开集成。", "按团队实际使用的系统核对支持情况。"],
    ["growth", "注册来源分布", "注册|来源", "统计昨天注册用户的渠道分布。",
      "6 月 11 日 · 新注册用户", ["自然搜索 156 人。", "转介绍 84 人。"],
      "合计 240 人，自然搜索占 65%。", "拆分搜索关键词观察激活情况。"],
    ["support", "重复咨询检查", "重复|咨询", "汇总一天内二次咨询的原因。",
      "6 月 10 日 · 15 个二次咨询会话", ["补充材料 9 个。", "查询处理进度 6 个。"],
      "六成二次咨询用于补充材料。", "在首次提交时展示材料清单。"],
    ["research", "移动端更新记录", "移动|客户端", "提取近期移动客户端的更新记录。",
      "6 月上旬 · 应用版本日志", ["北辰 · 更新离线查看功能。", "云桥 · 修复附件上传问题。"],
      "两个客户端均更新了文件相关能力。", "复测弱网场景下的附件操作。"],
    ["sales", "本周签约摘要", "签约|成交", "对比两笔已签约订单的金额与范围。",
      "6 月 1 日至 7 日 · 已生效合同", ["森屿家居 · 5.6 万元，团队版。", "凌越汽车 · 8.4 万元，企业版。"],
      "两笔订单共计 14 万元。", "分别安排团队版培训和企业版交付。"],
  ].map(([agentId, title, tags, prompt, scope, facts, insight, next]) =>
    ({agentId, title, tags: tags.split("|"), prompt, scope, facts, insight, next}));

  function requireEntry(list, id, label) {
    const item = list.find(row => row.id === id);
    if (!item) throw Error("未找到" + label);
    return item;
  }
  function active(db, id, expected) {
    const run = requireEntry(db.runs, id, "运行记录");
    const step = run.steps.find(s => s.status === expected);
    if (run.status !== expected || !step) throw Error("运行状态已变化，请查看最新回执");
    return [run, step];
  }
  function unavailable(db, run, step) {
    const agent = db.agents.find(a => a.id === run.agentId);
    const tool = db.tools.find(t => t.id === step.toolId);
    if (!agent?.toolIds.includes(step.toolId) || !tool) return "当前助手没有此工具的调用权限";
    return tool.enabled ? "" : tool.name + "已停用，请先在工具管理中启用";
  }
  // Advance a fixed local clock so the same event yields identical evidence
  // in every layout. Pending and unattempted work never contributes usage.
  function clock(run) {
    const ms = run.steps.reduce((n, s) => n + (s.previous?.ms || 0) + (s.ms || 0), 0);
    return new Date(Date.parse(run.created.replace(" ", "T") + ":00Z") + ms).toISOString().slice(11, 19);
  }
  function mark(run, step, status, output = "") {
    run.status = step.status = status;
    step.at = clock(run);
    step.output = output;
    return run;
  }
  function start(db, run, index) {
    const step = run.steps[index];
    const topic = topics.find(t => t.title === run.topic);
    const input = [
      run.prompt + "\n" + run.instruction,
      topic.scope,
      topic.facts.join("\n"),
      topic.insight + "\n" + topic.next,
      "飞书群「" + run.target + "」\n" + run.artifact,
    ];
    step.input = input[index];
    const error = unavailable(db, run, step);
    if (error) return mark(run, step, "failed", error);
    return mark(run, step, step.kind === "send" ? "review" : "running");
  }
  function build(db, agent, topic, id, created, prompt, title, threadId) {
    // Snapshot parameters so edits to an agent never rewrite historical runs.
    const workflow = agent.workflow || agent.id;
    const profile = profiles.find(p => p[0] === workflow);
    if (!profile) throw Error("请选择可用助手");
    const steps = kinds.map((kind, i) => ({
      id: id + "-" + (i + 1), name: stageNames[workflow][i] || "发送飞书",
      toolId: [profile[3], profile[4], "insight", "writer", "feishu"][i],
      kind, status: "waiting", at: null, ms: null, tokens: null, input: "", output: "", attempts: 0,
    }));
    if (workflow === "research" && topic !== topics[0]) steps[3].name = "撰写简报";
    const run = {
      id, threadId: threadId || id, title, agentId: agent.id, created, steps, prompt,
      instruction: agent.prompt, target: agent.target || profile[5], topic: topic.title,
      reply: "", artifact: "", reason: "",
    };
    return start(db, run, 0);
  }
  function create(db, {agentId, prompt, title, threadId}) {
    const agent = requireEntry(db.agents, agentId, "助手");
    if (typeof prompt !== "string" || !prompt.trim()) throw Error("请先输入任务要求");
    prompt = prompt.trim();
    const parent = threadId && db.runs.find(r => r.threadId === threadId || r.id === threadId);
    if (threadId && !parent) throw Error("未找到当前会话");
    const available = topics.filter(t => t.agentId === (agent.workflow || agentId));
    const topic = available.find(t => prompt.includes(t.title))
      || available.find(t => t.tags.some(word => prompt.includes(word)))
      || available.find(t => t.title === parent?.topic) || available[0];
    const latest = db.runs.reduce((max, r) => r.created > max ? r.created : max, "");
    const next = latest ? Date.parse(latest.replace(" ", "T") + ":00Z") + 60000 : Date.UTC(2026, 5, 18, 10, 24);
    const created = new Date(next).toISOString().slice(0, 16).replace("T", " ");
    const id = "R-" + created.slice(2, 10).replace(/-/g, "") + "-" + created.slice(11).replace(":", "");
    const name = title?.trim() || Array.from(prompt.split("\n")[0]).slice(0, 20).join("");
    const run = build(db, agent, topic, id, created, prompt, name, parent?.threadId);
    db.runs.unshift(run);
    return run;
  }
  function tick(db, id) {
    const [run, step] = active(db, id, "running");
    const error = unavailable(db, run, step);
    if (error) return mark(run, step, "failed", error);
    const topic = topics.find(t => t.title === run.topic);
    const index = run.steps.indexOf(step);
    const detail = topic.facts.join("\n");
    const summary = topic.insight;
    const sample = run.prompt !== topic.prompt;
    if (step.kind === "analyze") run.reply = (sample ? "本地样例 · " : "") + summary;
    if (step.kind === "compose") {
      run.artifact = [run.title, sample && ("任务要求\n" + run.prompt + "\n\n本地样例 · " + topic.title),
        topic.scope, "主要发现\n" + summary, "依据\n" + detail, "建议\n" + topic.next].filter(Boolean).join("\n\n");
    }
    const output = [topic.scope, detail, summary, "已生成「" + run.title + "」，待核对发送范围。"];
    // Fixed sample telemetry, not measurements of network or model activity.
    step.ms = [1280, 6420, 3730, 2140][index] + (topic.facts.length - 2) * 160;
    step.tokens = [320, 1460, 2280, 860][index] + step.input.length;
    step.attempts++;
    mark(run, step, "done", output[index]);
    return start(db, run, index + 1);
  }
  function receipt(run, step) {
    return mark(run, step, "done", "飞书群「" + run.target + "」已接收 · 模拟回执 FS-" + run.id.slice(2));
  }
  function decide(db, id, approved, reason = "") {
    const [run, step] = active(db, id, "review");
    if (typeof approved !== "boolean") throw Error("请确认审批结果");
    if (!approved) {
      run.reason = reason.trim() || "请调整后重新提交";
      return mark(run, step, "rejected", "已退回，未发送。" + run.reason);
    }
    const error = unavailable(db, run, step);
    if (error) return mark(run, step, "failed", error);
    step.attempts++;
    step.ms = 780;
    step.tokens = 0;
    return receipt(run, step);
  }
  function retry(db, id) {
    const [run, step] = active(db, id, "failed");
    const error = unavailable(db, run, step);
    if (error) throw Error(error);
    // Only replay the failed step. A failed send always needs fresh review.
    if (step.ms !== null) {
      step.previous = {output: step.output, ms: step.ms, tokens: step.tokens, at: step.at};
      step.ms = step.tokens = null;
    }
    return start(db, run, run.steps.indexOf(step));
  }
  function verify(db, id) {
    const [run, step] = active(db, id, "unknown");
    const error = unavailable(db, run, step);
    if (error) throw Error(error);
    // This lookup resolves an existing request. It cannot create another one.
    return receipt(run, step);
  }

  function seed() {
    const db = {
      agents: profiles.map(([id, name, description, source, search, target, prompt]) =>
        ({id, name, description, toolIds: [source, search, "insight", "writer", "feishu"], target, prompt})),
      tools: tools.map(([id, name, kind, description]) => ({id, name, kind, description, enabled: true})),
      runs: [],
    };
    const starts = [
      "18 10:24", "18 10:18", "18 10:05", "18 09:54", "18 09:38", "18 09:16",
      "17 18:07", "17 17:42", "17 16:30", "17 15:46", "17 13:02", "17 10:28",
      "16 16:50", "16 14:34", "16 11:05", "16 09:48", "15 17:22", "15 13:09",
      "15 10:58", "15 09:14", "12 18:02", "12 15:22", "12 11:24", "12 09:37",
    ];
    topics.forEach((topic, i) => {
      const agent = requireEntry(db.agents, topic.agentId, "助手");
      const id = "R-2606" + starts[i].replace(" ", "-").replace(":", "");
      const run = build(db, agent, topic, id, "2026-06-" + starts[i], topic.prompt, topic.title);
      db.runs.push(run);
      const failedAt = i === 1 ? 1 : i === 10 ? 2 : -1;
      while (run.status === "running") {
        const step = run.steps[failedAt];
        if (step?.status === "running") {
          step.attempts = 1;
          step.ms = 8000;
          step.tokens = 0;
          mark(run, step, "failed", "查询超过 8 秒，连接已关闭。可从本步重试。");
        } else tick(db, run.id);
      }
      if (i === 2) {
        const step = run.steps.at(-1);
        step.attempts = 1;
        step.ms = 12000;
        step.tokens = 0;
        mark(run, step, "unknown", "群消息请求已提交，回执超时。请先查证，避免重复发送。");
      } else if (i === 7) decide(db, run.id, false, "请补充交接班期间的人员安排。");
      else if (run.status === "review" && ![0, 4, 6].includes(i)) decide(db, run.id, true);
    });
    return db;
  }
  function addAgent(db, {name, workflow, target, prompt}) {
    const template = requireEntry(db.agents, workflow, "工作流");
    if (template.workflow) throw Error("请选择内置工作流");
    if (![name,target,prompt].every(x => typeof x === "string" && x.trim())) throw Error("请填写名称、目标群和执行指令");
    if (db.agents.some(a => a.name === name.trim())) throw Error("该智能体名称已存在");
    const id = "custom-" + (db.agents.length + 1);
    const agent = {id, name:name.trim(), workflow, description:template.name + "工作流", prompt:prompt.trim(),
      target:target.trim(), toolIds:[...template.toolIds]};
    db.agents.push(agent);
    return agent;
  }
  const api = {seed, create, tick, decide, retry, verify, addAgent};
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else globalThis.PrismData = api;
})();
