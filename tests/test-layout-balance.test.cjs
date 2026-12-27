"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {collect} = require("../saas-ui-composer/scripts/layout-balance.js");

// Like the delivery browser suite, these checks need actual rendered rectangles.
// Run DELIVERY_BROWSER=1 node --test tests/test-layout-balance.test.cjs
if (process.env.DELIVERY_BROWSER === "1") {
  test("检查操作卡组、短行和窄内容侧栏，忽略稀疏末组、真实辅助区和隐藏窗口", async t => {
    const engine = require("playwright")[process.env.ENGINE || "chromium"];
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({viewport:{width:2560,height:1440}});
    const inspect = async (body, css="") => {
      await page.setContent('<style>main{background:white}button{border:0;background:transparent}'+css+
        '</style><div role="dialog" aria-modal="true" style="display:none"></div><main>'+body+'</main>');
      return page.evaluate(collect);
    };
    const group = '<section><div>'+ '<button>单据</button>'.repeat(3) +'</div></section>';
    const cardCSS = 'section div{display:flex;gap:16px}button{height:130px;width:240px}';
    assert.match((await inspect(group.repeat(3),cardCSS)).join(),/连续多组/);
    assert.deepEqual(await inspect(group,cardCSS),[]);
    assert.deepEqual(await inspect(group.repeat(3),cardCSS+'button{flex:1}'),[]);
    const list = '<div>'+'<button>待处理</button>'.repeat(4)+'</div>';
    const tasks = 'main div{display:grid;width:380px}button{height:135px}';
    assert.match((await inspect(list,tasks)).join(),/短操作/);
    assert.deepEqual(await inspect(list,tasks+'button{height:56px}'),[]);
    const panel = '<section></section><aside>摘要</aside>';
    const split = 'main{display:grid;grid-template-columns:3fr 1fr;align-items:start}aside{height:110px}';
    await inspect(panel,split);
    await page.evaluate(() => {
      document.querySelector('section').attachShadow({mode:"open"}).innerHTML =
        '<table style="height:600px;width:100%"><tr><td>清单</td></tr></table>';
    });
    assert.match((await page.evaluate(collect)).join(),/长表旁/);
    await page.addStyleTag({content:"aside{height:460px}"});
    assert.deepEqual(await page.evaluate(collect),[]);
    const metric = '<button data-alert><strong>00</strong></button>';
    const accent = 'main button{display:block;background:#6150d7;color:white;width:420px;height:240px}';
    assert.match((await inspect(metric,accent)).join(),/零预警/);
    assert.deepEqual(await inspect(metric,accent+"main{background:#222}"),[]);
    const active = metric.replace("00","23");
    assert.deepEqual(await inspect(active,accent),[]);
    assert.match((await inspect(active.repeat(2),accent)).join(),/同栏连续/);
    const account = '<button class="dc-account"><span class="dc-skin"></span><strong>¥90</strong></button>';
    const white = 'main{display:flex}button{width:450px;height:130px}.dc-skin::before{content:"";background:white}';
    assert.match((await inspect(account.repeat(4),white)).join(),/金额卡/);
    assert.deepEqual(await inspect(account.repeat(4),white+"button{border:1px solid #ddd}"),[]);
    assert.deepEqual(await inspect(account.repeat(4),white+"main{background:#eff0f4}"),[]);
    // The surrounding KPI panel may look healthy even when its plot shrinks away.
    const trend = '<section data-orbit-item="ui-trend"><h3>经营趋势</h3>' +
      '<div class="plot"><div class="ticks"></div></div></section>';
    assert.match((await inspect(trend,".plot{height:0}")).join(),/趋势图绘图区/);
    assert.deepEqual(await inspect(trend,".plot{height:164px}"),[]);
    assert.deepEqual(await inspect(trend,".plot{display:none}"),[]);
  });
}
