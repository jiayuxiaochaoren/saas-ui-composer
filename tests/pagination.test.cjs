"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const orbitPagination = require("../demo/pagination.js");
const {compose} = require("../saas-ui-composer/scripts/compose.js");

test("分页只给出当前切片，末页数据减少时收回越界页码", () => {
  const ranges = [1,2,3,4].map(page => {
    const {start,end} = orbitPagination({total:35,page});
    return [start,end];
  });
  assert.deepEqual(ranges, [[0,10],[10,20],[20,30],[30,35]]);
  const few = orbitPagination({total:7,page:4});
  assert.equal(few.page, 1);
  assert.equal(few.end, 7);
  assert.equal((few.html.match(/disabled/g)||[]).length,2);
  assert.equal(orbitPagination({total:0}).html,"");
  assert.throws(()=>orbitPagination({total:35,sizes:[0]}),RangeError);
});
test("大量页码只渲染有限项，首尾与选中页保持可达", () => {
  for (const page of [1,5,60,994,1000]) {
    const {html} = orbitPagination({total:9999,page});
    const keys = Array.from(html.matchAll(/class="op-number" data-page-to="(\d+)"/g),m=>Number(m[1]));
    assert.equal(keys[0],1);
    assert.equal(keys.at(-1),1000);
    assert(keys.length<=7 && keys.includes(page));
    assert.equal((html.match(/aria-current="page"/g)||[]).length,1);
  }
});
test("组件编排定位到实际分页示例，列表与队列检查跨页范围", () => {
  const plan=compose({role:"销售",entity:"合同",goal:"核对金额",intent:"lookup",
    component:{name:"列表分页",kind:"collection"}});
  assert.equal(plan.design.component.example,"fields&item=list-pagination");
  assert.match(plan.design.component.structure,/每页条数/);
  assert.match(plan.pageLayout.verify,/跨页/);
});
