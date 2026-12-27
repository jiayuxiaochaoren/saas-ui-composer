// Exercise the portable module in a fresh page without relying on app CSS.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const engine = process.env.ENGINE || "chromium";
const source = fs.readFileSync(
  path.join(__dirname, "../saas-ui-composer/components/business-dialog.mjs"),
  "utf8",
);

async function run() {
  const browser = await require("playwright")[engine].launch();
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(2500);
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.setContent('<button id="edit">Edit</button><dialog></dialog>');
    await page.addScriptTag({
      type: "module",
      content: source + `
        const host=document.querySelector("dialog");
        window.show=(props)=>openBusinessDialog(host,props);
        window.dismiss=()=>requestDialogClose(host);
        document.querySelector("#edit").onclick=()=>show({kind:"edit",title:"编辑商品",html:'<form><input name="title"></form>'});
      `,
    });
    await page.waitForFunction(() => !!window.show);
    const dialog = page.locator("dialog").first();
    const modes = { confirm:416, quick:528, search:776, detail:784, edit:896, batch:1120 };
    for (const [width,height] of [[1440,900],[390,844],[640,320]]) {
      await page.setViewportSize({width,height});
      for (const [kind,desired] of Object.entries(modes)) {
        await page.evaluate(kind => window.show({
          kind,
          title:"业务任务 · " + kind,
          html:"<p>单据内容</p>".repeat(90),
          footerHTML:"<button>确定</button>",
        }), kind);
        const result = await dialog.evaluate(el => {
          const r=el.getBoundingClientRect(), body=el.querySelector(".content");
          const edges=()=>[
            el.querySelector(".head").getBoundingClientRect().bottom,
            el.querySelector("[data-bd-actions]").getBoundingClientRect().top,
          ];
          const before=edges();
          body.scrollTop=body.scrollHeight;
          const b=body.getBoundingClientRect();
          return {
            width:r.width,
            overflow:el.scrollWidth>el.clientWidth || r.y<0 || r.bottom>innerHeight,
            fixed:before.join()===edges().join() && b.top>=before[0] && b.bottom<=before[1],
            scrolled:body.scrollTop>0,
          };
        });
        assert.deepEqual(result,{width:Math.min(width-24,desired),overflow:false,fixed:true,scrolled:true});
        await page.keyboard.press("Escape");
        await dialog.waitFor({state:"hidden"});
      }
    }
    // Safari intentionally leaves pointer-clicked buttons unfocused. Test an
    // opener with keyboard focus so the return target is defined in both engines.
    await page.locator("#edit").focus();
    await page.keyboard.press("Enter");
    const input = dialog.locator("input");
    await input.fill("未保存的款式");
    assert.equal(await page.evaluate(() => window.show({kind:"search",title:"全局搜索"})), false);
    await page.keyboard.press("Escape");
    await page.getByRole("button",{name:"继续编辑"}).click();
    assert.equal(await input.inputValue(),"未保存的款式");
    assert.equal(await page.evaluate(() => window.dismiss()), false);
    await page.getByRole("button",{name:"放弃更改"}).click();
    await dialog.waitFor({state:"hidden"});
    assert.equal(await page.evaluate(() => document.activeElement.id),"edit");
    assert.deepEqual(errors,[]);
    console.log(engine + " · six dialog types, three viewports, draft guard and return focus passed");
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode=1; });
