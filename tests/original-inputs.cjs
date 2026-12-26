"use strict";
// Serve only the built component modules through Playwright. No Orbit page or network.
const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const path = require("node:path");
const { chromium, webkit } = require("playwright");

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch({
    executablePath: engine === chromium ? process.env.CHROMIUM : process.env.WEBKIT,
  });
  const dir = path.resolve(__dirname, "../saas-ui-composer/components");
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.route("**/*", async route => {
      const { hostname, pathname } = new URL(route.request().url());
      if (hostname !== "original-inputs.test") return route.abort();
      if (pathname === "/") return route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: '<!doctype html><main style="width:360px"></main><aside style="width:360px"></aside>',
      });
      if (!/^\/(?:original\/)?[\w-]+\.mjs$/.test(pathname)) return route.abort();
      await route.fulfill({ contentType: "text/javascript", body: await readFile(path.join(dir, pathname)) });
    });
    await page.goto("https://original-inputs.test/");
    const ids = await page.evaluate(async () => {
      const { mount, catalog } = await import("./index.mjs");
      const host = document.querySelector("main");
      const all = catalog.filter(({group}) => ["choice", "precision", "flow", "tactile"].includes(group));
      for (const {id} of all) {
        const live = mount(id, host);
        if (live.root.querySelectorAll(".kit-cell").length !== 1 ||
            !live.root.getElementById(id)?.querySelector(".kit-body")) throw Error(id);
        live.destroy();
        if (host.firstElementChild) throw Error("Unreleased " + id);
      }
      window.testMount = (id, props, target = host) => {
        window.actions = [];
        window.live = mount(id, target, {
          ...props, onEvent: (type, detail) => actions.push({type, ...detail}),
        });
      };
      return all.map(x => x.id);
    });
    assert.equal(ids.length, 36);
    const mount = (id, props) => page.evaluate(([id, props]) => testMount(id, props), [id, props]);
    const action = () => page.evaluate(() => actions.at(-1));
    const main = page.locator("main");
    await mount("ck-period", {
      min:"2028-02-01", max:"2028-03-12", value:["2028-02-15","2028-02-16"], label:"入住时间",
    });
    await main.locator(".ck-period-open").click();
    await main.locator('[data-ck-day="29"]').click();
    await main.getByRole("button", { name: "下个月" }).click();
    await main.locator('[data-ck-day="2"]').click();
    await main.locator("[data-ck-confirm]").click();
    assert.deepEqual(await action(), { type:"change", value:["2028-02-29","2028-03-02"], days:3 });

    await mount("ck-tags", {
      options:[{id:1, label:"<a>测试</a>"}, {id:2,label:"乙"}, {id:3,label:"停用",disabled:true}],
      max:1, value:[],
    });
    assert.equal(await main.locator(".ck-options a").count(), 0);
    await main.locator(".ck-options button").first().click();
    assert.deepEqual(await action(), {type:"change", id:1, selected:true, value:[1]});
    assert.equal(await main.locator(".ck-options button:disabled").count(), 2);

    await mount("pk-quantity", {label:"工时", unit:"小时", min:0, max:4, step:0.5, value:1});
    await page.evaluate(() => testMount("pk-quantity", {value:6}, document.querySelector("aside")));
    await main.locator(".pk-qty button").last().click();
    assert.equal((await action()).value, 1.5);
    assert.equal(await page.locator("aside .pk-qty input").inputValue(), "6");
    await page.evaluate(() => live.destroy());
    await mount("pk-price", {min:10,max:50,step:10,bins:[1,2,3,4],value:[10,30]});
    await main.getByRole("slider").last().press("ArrowRight");
    assert.deepEqual((await action()).value, [10,40]);
    assert.match(await main.locator(".pk-hits").textContent(), /^6 /);
    await mount("pk-money", {label:"合同款",value:12050,symbol:"$",taxRate:0});
    const money = main.locator("#pk-received");
    assert.equal(await money.inputValue(), "120.50");
    await money.click();
    await money.fill("63.07");
    await money.press("Enter");
    assert.deepEqual(await action(), {type:"change", value:6307, tax:0});

    await mount("fk-reorder", {items:[{id:"a",label:"收件"}, {id:"b",label:"分拣"}]});
    await main.locator(".fk-grip").first().press("ArrowDown");
    assert.deepEqual((await action()).value, ["b","a"]);
    await mount("fk-team", {members:[{id:1,label:"甲"}, {id:2,label:"乙"}], value:[1]});
    await main.locator(".fk-stack").click();
    await main.locator("#fk-picker input").last().check();
    await main.locator(".fk-apply").click();
    assert.deepEqual((await action()).value, [1,2]);

    await page.evaluate(() => {
      let attempts = 0;
      testMount("tk-sync", {
        label:"同步", value:false,
        save: async ({signal}) => {
          window.savedSignal = signal;
          if (++attempts === 1) throw Error("offline");
        },
      });
    });
    const sw = main.getByRole("switch");
    await sw.click();
    await main.locator(".tk-sync-note button").waitFor();
    assert.equal(await sw.isChecked(), false);
    assert.deepEqual(await action(), {type:"error",value:false,attempted:true});
    await main.locator(".tk-sync-note button").click();
    assert.deepEqual(await action(), {type:"change",value:true});
    await page.evaluate(() => live.update({save:({signal}) => new Promise(resolve => {
      window.savedSignal = signal;
      window.finish = resolve;
    })}));
    await sw.click();
    assert(await page.evaluate(() => { live.destroy(); finish(); return savedSignal.aborted; }));
    assert.equal(await page.evaluate(() => actions.length), 2);
    assert.deepEqual(errors, []);
    console.log("36 个原版组件独立挂载通过，已核验跨月、筛选、步进、金额、排序、成员和保存回执");
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
