"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync(require.resolve("../saas-ui-composer/scripts/motion.js"), "utf8");
const context = vm.createContext({});
vm.runInContext(source, context);
const { busy } = context.OrbitMotion;

function target(before) {
  const attrs = new Map();
  if (before !== undefined) attrs.set("aria-busy", before);
  return {
    getAttribute: key => attrs.get(key) ?? null,
    setAttribute: (key, value) => attrs.set(key, value),
    removeAttribute: key => attrs.delete(key),
    get status() { return this.getAttribute("aria-busy"); }
  };
}

test("motion is a standalone classic script and preserves the real work's result", async () => {
  const el = target();
  const result = { count: 17 };
  const work = busy(el, () => {
    assert.equal(el.status, "true");
    return result;
  });
  assert.equal(el.status, "true");
  assert.equal(await work, result);
  assert.equal(el.status, null);
  vm.runInContext(source, context);
  assert.equal(context.OrbitMotion.busy, busy);
});

test("busy restores the exact state after a synchronous throw or async rejection", async () => {
  const failure = new Error("offline");
  for (const before of [undefined, "false", "true"]) {
    const el = target(before);
    await assert.rejects(busy(el, () => { throw failure; }), e => e === failure);
    assert.equal(el.status, before ?? null);
    await assert.rejects(busy(el, Promise.reject(failure)), e => e === failure);
    assert.equal(el.status, before ?? null);
  }
});

test("busy waits for the last operation per element, including out-of-order failures", async () => {
  const el = target("false"), independent = target();
  let finish;
  const first = busy(el, new Promise(resolve => { finish = resolve; }));
  await assert.rejects(busy(el, async () => { throw Error("failed"); }), /failed/);
  await busy(independent, Promise.resolve(2));
  assert.equal(el.status, "true");
  assert.equal(independent.status, null);
  finish(42);
  assert.equal(await first, 42);
  assert.equal(el.status, "false");
});
