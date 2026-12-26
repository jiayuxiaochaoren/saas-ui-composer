"use strict";
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { chromium, webkit } = require("playwright");

async function run() {
  const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
  const browser = await engine.launch({executablePath:engine === chromium ? process.env.CHROMIUM : process.env.WEBKIT});
  try {
    const page = await browser.newPage({ reducedMotion:"reduce", viewport:{width:320,height:900} });
    page.setDefaultTimeout(4500);
    const issues = [];
    page.on("pageerror",e => issues.push(e.message));
    const files = new Map();
    for (const name of ["core.mjs","controls.mjs","core.css","controls.css"]) {
      files.set("/"+name,readFileSync(path.join(__dirname,"../examples/standalone-shop/legacy",name),"utf8"));
    }
    // Isolate from the Orbit demo, application CSS, and every network request.
    await page.route("**/*",route => {
      const url = new URL(route.request().url());
      if (url.hostname === "controls.invalid") {
        if (url.pathname === "/") return route.fulfill({contentType:"text/html",body:'<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="core.css"><link rel="stylesheet" href="controls.css"><style>main{width:100%;max-width:340px;padding:12px;margin-bottom:10px;box-sizing:border-box}</style><body></body>'});
        if (files.has(url.pathname)) return route.fulfill({contentType:url.pathname.endsWith(".css")?"text/css":"text/javascript",body:files.get(url.pathname)});
      }
      issues.push(url.href);
      return route.abort();
    });
    await page.goto("http://controls.invalid");
    await page.addScriptTag({path:path.resolve(__dirname, "../examples/standalone-shop/legacy/library-examples.js")});
    await page.evaluate(async () => {
      const modules = await import("./controls.mjs");
      window.handles = {};
      window.events = [];
      window.make = (name, patch = {}, key = name) => {
        const mount = modules[name];
        const host = document.createElement("main");
        host.id = key;
        document.body.append(host);
        handles[key] = mount(host, {...OrbitExamples[mount.meta.id],...patch,onEvent:(type,detail) => events.push({key,type,...detail})});
      };
      Object.keys(modules).forEach(name => make(name));
      make("period",{},"other");
    });
    const find = sel => page.locator(sel);
    const last = () => page.evaluate(() => events.at(-1));
    const changes = key => page.evaluate(k => events.filter(e => e.key === k && e.type === "change").map(e => e.value),key);
    await find("#period .occ-date").click();
    await find("#action .occ-trigger").click();
    for (const width of [225,320,780]) {
      await page.setViewportSize({width,height:900});
      assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll(".ocu")].filter(node => node.scrollWidth > node.clientWidth+1).map(node => node.className)),[]);
    }
    await page.keyboard.press("Escape");
    assert.equal(await find("#action .occ-review").isVisible(),false);
    assert.equal(await page.evaluate(() => events.length),0);
    await find("#period input").first().fill("2026-11-29");
    await find("#period input").last().fill("2026-11-28");
    await find("#period .occ-primary").click();
    assert.ok(await find("#period [role=alert]").isVisible());
    await page.keyboard.press("Escape");
    assert.deepEqual(await changes("period"),[]);
    await find("#period .occ-date").click();
    await find("#period input").first().fill("2026-11-29");
    await find("#period .occ-primary").click();
    assert.equal((await last()).days,2);
    await find("#period .occ-presets button").first().click();
    assert.deepEqual(await changes("period"),[["2026-11-29","2026-11-30"],["2026-11-24","2026-11-30"]]);
    assert.ok((await find("#other .occ-date").textContent()).includes("11-17"));

    await find("#multiSelect input").fill("高意");
    await page.keyboard.press("Enter");
    assert.deepEqual((await last()).value,[1,2,3]);
    await page.keyboard.press("Escape");
    assert.equal(await find("#multiSelect .occ-choices button:disabled").count(),3);
    await find("#multiSelect .occ-choices button").first().click();
    assert.deepEqual((await last()).value,[2,3]);
    await find("#segments [aria-checked=true]").press("End");
    assert.equal((await last()).value,"month");
    await find("#search input").fill("张");
    await find("#search input").press("Enter");
    assert.equal((await last()).type,"submit");
    await page.keyboard.press("Escape");
    assert.deepEqual(await changes("search"),["张",""]);

    await find("#stepper input").press("Home");
    assert.ok(await find("#stepper button").first().isDisabled());
    await find("#stepper button").last().click();
    assert.equal((await last()).value,2);
    await find("#stepper input").fill("1000");
    await page.keyboard.press("Enter");
    assert.ok(await find("#stepper [role=alert]").isVisible());
    await page.keyboard.press("Escape");
    await find("#stepper input").press("End");
    assert.equal((await last()).value,50);
    await find("#money input").fill("19.999");
    await page.keyboard.press("Enter");
    assert.ok(await find("#money [role=alert]").isVisible());
    assert.deepEqual(await changes("money"),[]);
    await find("#money input").fill("1,204.01");
    await page.keyboard.press("Enter");
    assert.deepEqual(await changes("money"),[120401]);

    await find("#range [role=slider]").first().press("ArrowRight");
    assert.deepEqual((await last()).value,[450,1700]);
    await find("#range [role=slider]").last().press("Home");
    assert.deepEqual((await last()).value,[450,450]);
    await find("#range .occ-rail").scrollIntoViewIfNeeded();
    const rail = await find("#range .occ-rail").boundingBox();
    await page.mouse.move(rail.x + rail.width * 450/2400,rail.y+17);
    await page.mouse.down();
    await page.mouse.move(rail.x + rail.width/2,rail.y+17);
    await page.mouse.up();
    assert.deepEqual((await last()).value,[450,1200]);
    await page.evaluate(() => handles.progress.update({value:null}));
    assert.equal(await find("#progress [role=progressbar]").getAttribute("aria-valuenow"),null);

    await page.evaluate(() => handles.toggle.update({save:async () => {throw new Error("rejected");}}));
    await find("#toggle input").press("Space");
    assert.equal((await last()).type,"error");
    assert.ok(await find("#toggle input").isChecked());
    await page.evaluate(() => handles.toggle.update({save:undefined}));
    await find("#toggle input").press("Space");
    assert.deepEqual(await changes("toggle"),[false]);
    await page.evaluate(() => handles.toggle.update({readOnly:true}));
    assert.ok(await find("#toggle input").isDisabled());
    assert.equal(await find("#toggle input").isChecked(),false);

    await page.evaluate(() => handles.action.update({run:({signal})=>new Promise(resolve => {
      window.finish = resolve;
      window.pending = signal;
    })}));
    await find("#action .occ-trigger").click();
    await find("#action .occ-primary").click();
    assert.equal((await last()).type,"action");
    assert.ok(await find("#action .occ-trigger").isDisabled());
    await page.evaluate(() => { handles.action.destroy(); finish(); });
    assert.ok(await page.evaluate(() => pending.aborted));
    assert.equal((await last()).type,"action");

    await page.evaluate(() => {
      const label = '<img src=x onerror="alert(1)">';
      handles.status.update({label, tone:label});
      handles.multiSelect.update({value:[],options:[{id:'" onclick="',label}]});
      handles.period.update({value:["2026-02-30","2026-03-02"]});
      handles.range.update({disabled:true});
    });
    assert.equal(await find("img").count(),0);
    assert.match(await find("#status").textContent(),/^○<img/);
    assert.equal(await find("#period .occ-title span").textContent(),"日期无效");
    assert.ok(await find("#range button").first().isDisabled());
    await page.evaluate(() => {
      handles.multiSelect.update({options:[{id:0,label:"零"},{id:1},{id:1},{id:" "},null]});
      handles.period.update({value:["2024-02-29","2024-03-01"],min:"2024-02-01",max:"2024-03-01"});
      handles.progress.update({value:29,max:100});
    });
    assert.equal(await find("#multiSelect .occ-choices button").count(),1);
    assert.equal(await find("#period .occ-title span").textContent(),"共 2 天");
    assert.match(await find("#progress").textContent(),/29%/);
    await page.evaluate(() => Object.values(handles).forEach(instance => instance.destroy()));
    assert.equal(await find(".ocu").count(),0);
    assert.deepEqual(issues,[]);
    console.log("11 portable controls passed in",engine.name());
  } finally { await browser.close(); }
}
run().catch(e => {console.error(e);process.exitCode=1;});
