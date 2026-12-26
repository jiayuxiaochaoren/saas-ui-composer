// Fictional observations shared by every layout. Dates never follow the host clock.
const LaunchData = (() => {
  const dates = Array.from({length: 60}, (_, i) =>
    new Date(Date.UTC(2025, 0, i - 29)).toISOString().slice(0, 10));

  // Identity, stage, days in stage, next step, market, clicks in January and prior 30 days.
  const sites = [
    ["SiteUD", "siteud.com", 1, 12, "完善首页 A/B 测试", "美国", 1562, 1280],
    ["Skills.lc", "skills.lc", 2, 8, "发布 3 篇外链文章", "英国", 1260, 978],
    ["Linguadiary", "linguadiary.com", 0, 16, "完成核心功能首版", "日本", 54, 0],
    ["RandNext", "randnext.com", 2, 23, "分析转化并优化落地页", "美国", 1125, 936],
    ["PixNest", "pixnest.io", 3, 92, "复盘高清下载套餐", "美国", 1720, 1040],
    ["Paperway", "paperway.app", 3, 65, "检查导出页跳出率", "德国", 1010, 1083],
    ["Writeleaf", "writeleaf.co", 3, 107, "跟进年付订阅续费", "加拿大", 842, 958],
    ["TypeScan", "typescan.io", 3, 52, "开放批量识别试用", "英国", 690, 548],
    ["Metricly", "metricly.tools", 3, 78, "修复移动端结算流程", "澳大利亚", 600, 729],
    ["WaveFold", "wavefold.app", 3, 47, "上线播客去噪年包", "美国", 587, 400],
    ["PromptGarden", "promptgarden.ai", 2, 19, "发布模板分类页", "新加坡", 490, 294],
    ["MapNest", "mapnest.io", 1, 11, "比较两版路线预览", "法国", 232, 115],
    ["Huebox", "huebox.tools", 2, 13, "更新社交分享卡片", "日本", 386, 269],
    ["Clockmate", "clockmate.app", 1, 22, "核对跨时区会议需求", "加拿大", 158, 60],
    ["ClipKind", "clipkind.co", 0, 9, "完成字幕预览", "美国", 29, 0],
    ["Markflow", "markflow.dev", 3, 38, "测试团队版升级入口", "德国", 556, 407],
    ["Fontkit", "fontkit.design", 3, 83, "检查字体授权页", "法国", 418, 534],
    ["Cropdeck", "cropdeck.io", 2, 31, "排查图片索引下降", "英国", 240, 270],
    ["Pacebook", "pacebook.run", 1, 7, "验证配速计算器需求", "澳大利亚", 143, 70],
    ["Maildrop", "maildrop.tools", 0, 6, "配置邮件预览环境", "新加坡", 14, 0],
    ["Stocknote", "stocknote.app", 1, 18, "跟踪清单导出转化", "美国", 180, 100],
    ["QR Frame", "qrframe.co", 2, 16, "扩充二维码样式库", "日本", 410, 242],
    ["Dayform", "dayform.io", 0, 4, "接入预约表单", "德国", 12, 0],
    ["PinBoard", "pinboard.design", 1, 5, "测试灵感板分享率", "法国", 82, 60],
  ];
  // Paid conversions, including two growth-stage sites piloting paid offers.
  // Each row lists price in USD, current orders and prior orders.
  const sales = {
    p2:[16,4,5], p4:[13,2,2], p5:[19,18,14], p6:[17,13,9], p7:[14,10,11],
    p8:[10,9,7], p9:[10,8,11], p10:[22,8,6], p16:[12,7,6], p17:[9,7,9],
  };
  const terms = [
    ["ai image enhancer", 1, 74000, 28, 92],
    ["pdf to word online", 6, 201000, 34, 89],
    ["grammar checker free", 7, 165000, 41, 86],
    ["image to text", 8, 90500, 32, 84],
    ["unit converter", 9, 122000, 29, 81],
    ["remove background hd", 5, 60500, 39, 80],
    ["resume skills examples", 2, 49500, 38, 79],
    ["random name picker", 4, 40500, 24, 78],
    ["language journal", 3, 12100, 18, 77],
    ["podcast noise reduction", 10, 9900, 21, 76],
    ["ai writing prompts", 11, 33100, 35, 75],
    ["map route planner", 12, 27100, 29, 74],
    ["color palette generator", 13, 110000, 54, 73],
    ["meeting time planner", 14, 18100, 25, 72],
    ["auto caption video", 15, 40500, 45, 71],
    ["markdown to html", 16, 49500, 31, 70],
    ["font pairing tool", 17, 14800, 24, 69],
    ["crop image online", 18, 90500, 62, 68],
    ["running pace calculator", 19, 33100, 36, 67],
    ["email template preview", 20, 6600, 19, 66],
    ["inventory spreadsheet", 21, 12100, 28, 65],
    ["custom qr code", 22, 74000, 58, 64],
    ["free booking form", 23, 8100, 30, 63],
    ["mood board maker", 24, 27100, 41, 62],
    ["ai photo sharpener", 1, 22200, 43, 61],
    ["skill gap analysis", 2, 12100, 26, 60],
    ["daily writing exercises", 3, 4400, 14, 59],
    ["random team generator", 4, 18100, 37, 58],
    ["bulk image upscaler", 5, 8100, 33, 57],
    ["merge pdf files", 6, 246000, 74, 56],
    ["proofread essay", 7, 9900, 42, 55],
    ["ocr scanned documents", 8, 5400, 19, 54],
    ["convert feet to meters", 9, 135000, 69, 53],
    ["clean audio online", 10, 14800, 44, 52],
    ["prompt library", 11, 8100, 30, 51],
    ["hex to rgb", 13, 301000, 78, 50],
    ["timezone converter", 14, 201000, 72, 49],
    ["image enhancer free", 1, 90500, 64, 48],
  ];
  const agenda = [
    ["复盘 Skills.lc 的流量与转化数据", 2, true],
    ["发布 Linguadiary 的产品功能更新公告", 3, true],
    ["为 SiteUD 补充 5 个长尾关键词并上线", 1, false],
    ["提交 RandNext 的外链资源（3 个域名）", 4, false],
    ["筛选 10 个新的工具站机会并初步评估", 11, false],
    ["整理本周收入数据并更新月度目标", 5, false],
  ];

  // Rounding cumulative shares preserves integer totals, including small sites.
  function allocate(total, weights) {
    const sum = weights.reduce((a, b) => a + b, 0);
    let partial = 0, assigned = 0;
    return weights.map(weight => {
      partial += weight;
      const next = sum ? Math.round(total * partial / sum) : 0;
      const amount = next - assigned;
      assigned = next;
      return amount;
    });
  }

  function populate(projects, offset, impressions, meanRank) {
    const points = [];
    projects.forEach((project, i) => {
      const [price, orders, prior] = sales[project.id] || [0,0,0];
      const current = offset === 30;
      const change = sites[i][6] < sites[i][7] ? -0.4 : 0.8;
      const weights = dates.slice(offset, offset + 30).map((_, day) => {
        if (project.phase === 0 && day < 30 - project.age) return 0;
        return 1 + (day / 29 - 0.5) * (current ? change : 0.2)
          + 0.11 * Math.sin(day * 0.87) + 0.14 * Math.cos(i + day * 0.6)
          + 0.06 * Math.cos(i * 5 + day * 1.58);
      });
      const clicks = allocate(sites[i][current ? 6 : 7], weights);
      const conversions = allocate(current ? orders : prior,
        clicks.map((n, d) => n * (1 + 0.76 * Math.sin(2.81 * i + 1.45 * d))));
      clicks.forEach((count, day) => {
        const rank = (i * 7 % 12) - 5 + (15 - day) * change / 5 + Math.cos(day / 3 + i);
        const point = {
          date:dates[offset + day], clicks:count, conversions:conversions[day],
          revenue:conversions[day] * price, rank,
        };
        points.push(point);
        project.daily.push(point);
      });
    });
    const exposures = allocate(impressions, points.map(p => p.clicks * (24 + p.rank)));
    const shift = meanRank - points.reduce((n,p,i) => n + p.rank * exposures[i], 0) / impressions;
    points.forEach((p, i) => {
      p.impressions = exposures[i];
      p.rank = p.impressions ? +(p.rank + shift).toFixed(1) : 0;
      p.ctr = ctr(p.clicks, p.impressions);
    });
  }
  const ctr = (c, n) => n ? +(100 * c / n).toFixed(2) : 0;
  function seed() {
    const projects = sites.map(([name, domain, phase, age, task, market], i) =>
      ({id:"p" + (i + 1), name, domain, phase, age, task, market, daily:[]}));
    populate(projects, 0, 532655, 15.6);
    populate(projects, 30, 628000, 12.8);
    const keywords = terms.map(([term, site, volume, difficulty, score], i) => ({
      id:"k" + (i + 1), term, projectId:"p" + site, volume, difficulty, score, saved:false,
      trend:Array.from({length:14}, (_, d) => Math.round(volume / 30 *
        (1 + (d - 6.5) * (i % 7 === 6 ? -0.04 : 0.045) + 0.09 * Math.sin(d + i * 5) + 0.06 * Math.cos(3 * i + d / 2)))),
    }));
    const tasks = agenda.map(([text, site, done], i) =>
      ({id:"t" + (i + 1), text, projectId:"p" + site, done}));
    return {projects, keywords, tasks};
  }

  // Totals use raw daily figures. Rank is weighted by impressions, CTR by actual clicks.
  function summarize(rows) {
    let clicks = 0, impressions = 0, revenue = 0, conversions = 0, positions = 0;
    for (const p of rows) {
      clicks += p.clicks;
      impressions += p.impressions;
      revenue += p.revenue;
      conversions += p.conversions;
      positions += p.rank * p.impressions;
    }
    return {clicks, impressions, revenue, conversions, ctr:ctr(clicks, impressions),
      rank:impressions ? +(positions / impressions).toFixed(1) : 0};
  }
  function stats(projects, days = 30) {
    days = Number(days);
    if (![7,14,30].includes(days)) throw new RangeError("请选择 7、14 或 30 天");
    const span = dates.slice(-2 * days);
    const rows = new Map(span.map(date => [date, []]));
    for (const project of projects)
      for (const row of project.daily) rows.get(row.date)?.push(row);
    const current = span.slice(days), prior = span.slice(0, days);
    const series = current.map(date => ({date, ...summarize(rows.get(date))}));
    return {...summarize(current.flatMap(date => rows.get(date))), series,
      previous:{...summarize(prior.flatMap(date => rows.get(date))),
        series:prior.map(date=>({date,...summarize(rows.get(date))}))}};
  }
  return {seed, stats};
})();
if (typeof module !== "undefined" && module.exports) module.exports = LaunchData;
