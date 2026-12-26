"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { seed, stats } = require("../demo/launch-data.js");

test("出海工作台的站点、机会和任务以稳定 ID 关联，重建数据时互不影响", () => {
  const data = seed();
  const { projects, keywords, tasks } = data;
  const ids = new Set(projects.map(p => p.id));
  assert.deepEqual([projects.length, ids.size, keywords.length, tasks.length], [24,24,38,6]);
  assert.deepEqual([0,1,2,3].map(phase => projects.filter(p => p.phase === phase).length), [4,6,6,8]);
  assert.equal(tasks.filter(t => t.done).length, 2);
  assert.equal(new Set(keywords.map(k => k.term)).size, 38);
  assert.ok(keywords.every(k => !k.saved && k.trend.length === 14 && k.trend.every(v => v > 0)));
  for (const list of [keywords, tasks]) {
    assert.ok(list.every(item => ids.has(item.projectId)));
    assert.equal(new Set(list.map(item => item.id)).size, list.length);
  }
  const original = seed();
  assert.deepEqual(data, original);
  projects[0].daily[0].clicks = -1;
  tasks[0].done = false;
  keywords[0].trend.shift();
  assert.deepEqual(seed(), original);
});

test("出海工作台的 30 日图表、环比和按站点汇总可独立核对", () => {
  const { projects } = seed();
  const { series, previous, ...current } = stats(projects);
  assert.deepEqual(current, {
    clicks:12800, impressions:628000, conversions:86, revenue:1286, ctr:2.04, rank:12.8,
  });
  assert.equal(((current.clicks / previous.clicks - 1) * 100).toFixed(1), "23.4");
  assert.equal(((current.revenue / previous.revenue - 1) * 100).toFixed(1), "12.4");
  assert.equal(((current.impressions / previous.impressions - 1) * 100).toFixed(1), "17.9");
  assert.equal(+(previous.rank - current.rank).toFixed(1), 2.8);
  assert.equal(series.length, 30);
  assert.equal(series[0].date, "2025-01-01");
  assert.equal(series.at(-1).date, "2025-01-30");
  assert.equal(stats(projects.filter(p => p.phase === 3)).revenue, 1196);
  for (const p of projects) {
    assert.equal(p.daily.length, 60);
    assert.equal(p.daily[0].date, "2024-12-02");
    assert.ok(p.daily.every(d => d.impressions >= d.clicks && d.clicks >= d.conversions));
  }
  for (const key of ["clicks", "revenue", "impressions", "conversions"]) {
    assert.equal(series.reduce((n,p) => n + p[key], 0), current[key]);
    assert.equal(projects.reduce((n,p) => n + stats([p])[key], 0), current[key]);
  }
});

test("筛选单个市场时，7、14、30 天范围和上期各取相邻完整天数", () => {
  const market = seed().projects.filter(p => p.market === "美国");
  for (const days of [7,14,30]) {
    const result = stats(market, days);
    assert.equal(result.series.length, days);
    assert.deepEqual(result.series, stats(market).series.slice(-days));
    for (const [data, end] of [[result, 60], [result.previous, 60 - days]]) {
      const records = market.flatMap(p => p.daily.slice(end - days, end));
      assert.equal(data.revenue, records.reduce((sum,d) => sum + d.revenue, 0));
      assert.equal(data.clicks, records.reduce((sum,d) => sum + d.clicks, 0));
      assert.equal(data.impressions, records.reduce((sum,d) => sum + d.impressions, 0));
    }
  }
});

test("点击率和排名按曝光重新计算，新建站点和空选择不会改变其他站点数据", () => {
  const example = [
    {daily:[{date:"2025-01-30", clicks:1, impressions:2, revenue:0, conversions:0, rank:2}]},
    {daily:[{date:"2025-01-30", clicks:9, impressions:98, revenue:50, conversions:2, rank:12}]},
  ];
  const result = stats(example, 7);
  assert.equal(result.ctr, 10);
  assert.equal(result.rank, 11.8);
  assert.equal(result.series.at(-1).ctr, 10);
  assert.equal(result.series.at(-1).rank, 11.8);
  assert.deepEqual(stats([...example, {daily:[]}], 7), result);
  const empty = stats([], 7);
  assert.deepEqual(empty, stats([{daily:[]}], 7));
  assert.equal(empty.series.length, 7);
  for (const key of ["clicks", "revenue", "impressions", "conversions", "ctr", "rank"]) {
    assert.equal(empty[key], 0);
    assert.equal(empty.previous[key], 0);
    assert.ok(empty.series.every(d => d[key] === 0));
  }
});

test("7、14、30 天每个时段均有独立的每日序列及可核对的总额", () => {
  const { projects } = seed();
  for (const list of [projects, [projects[17]], []]) {
    for (const n of [7,14,30]) {
      const current = stats(list,n);
      for (const period of [current.previous,current]) {
        assert.equal(period.series.length,n);
        for (const key of ["clicks","impressions","revenue","conversions"])
          assert.equal(period.series.reduce((sum,day)=>sum+day[key],0),period[key]);
      }
      const dates = [...current.previous.series,...current.series].map(day=>Date.parse(day.date));
      assert.ok(dates.slice(1).every((d,i)=>d-dates[i]===86400000));
    }
  }
});

test("图表路径不跨越缺报，单调曲线在不等时间间隔下也不生成假峰谷", () => {
  const { chartPath } = require("../saas-ui-composer/scripts/chart-path.js");
  assert.equal(chartPath([]),"");
  assert.equal(chartPath([[1,0],[2,5],null,[3,null],[4,8],[6,NaN],[7,0]],"monotone"),"M1,0 L2,5 M4,8 M7,0");
  assert.throws(()=>chartPath([[5,0],[5,6]]),RangeError);
  const points = [[0,0],[1,8],[10,8],[11,12],[13,-3],[15,-4],[40,-5],[43,16]];
  const commands = chartPath(points,"monotone").split(" C").slice(1);
  assert.equal(commands.length,points.length-1);
  commands.forEach((command,i)=>{
    const [x1,y1,x2,y2,x,y] = command.split(",").map(Number);
    const [x0,y0] = points[i];
    assert.deepEqual([x,y],points[i+1]);
    assert.ok(x0<x1 && x1<x2 && x2<x);
    for(let k=1;k<100;k++){
      const t=k/100, u=1-t;
      const v=u**3*y0+3*u**2*t*y1+3*u*t**2*y2+t**3*y;
      assert.ok(Math.min(y0,y)-1e-9<=v && v<=Math.max(y0,y)+1e-9);
    }
  });
});
