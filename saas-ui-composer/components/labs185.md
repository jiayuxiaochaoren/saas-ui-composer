# 区域开关与额度分配

两个原件通过 `data.kind` 显式选择新接口。保留原有 `data.rooms` 三房间图与按月应付科目接口，详见 [领域原件](original-domain.md)。分区开关只要求布尔状态，分配面板只要求同单位的可累计额度。下例使用从组件库导入的 `mount` 和宿主提供的挂载节点。

## 区域开关

```js
mount("motion-space", areaHost, {
  data: {
    kind: "zones",
    label: "展区开放",
    rows: [
      {id: 0, label: "常设展", enabled: true, editable: true, note: "二层 · 东廊"},
      {id: "temp", label: "专题展", enabled: false}
    ]
  },
  selected: 0,
  authorized: true,
  save: saveArea
})
```

- 支持任意数量的记录。无图时展示分区列表，空数组显示空态，可用 `emptyLabel` 自定义。
- 可在 `data` 增加 `picture: {src: "/plans/hall.jpg", alt: "展厅平面图"}`，同时为每一行提供 `x`、`y` 数字，按图像左上角起算的水平和垂直百分比，范围为 0 至 100。图片按原始宽高比展示。图钉和列表可互相定位，图片载入失败会退回列表。支持相对资源地址、HTTP(S) 地址与宿主生成的 Blob 地址。
- 每行使用唯一的 `id`、非空名称 `label` 和布尔 `enabled`。只有显式可编辑的 `editable: true` 行允许写入。单击分区只改变当前选择。开关调用 `save({action:"toggle", id, enabled, signal})`，在收到成功回执前保持原值。
- 温湿度、照明、设备联动有各自的业务约束。仅有开关和标签时，不推断这些值。

## 额度分配

```js
mount("motion-cash", budgetHost, {
  data: {
    kind: "allocation",
    label: "观测时长分配",
    unit: "小时",
    limit: 100,
    groups: [
      {id: 0, label: "沿岸观测", amount: 44, min: 30, items: [
        {label: "航次甲", value: 12, note: "东岸"},
        {label: "航次乙", value: 16}
      ]},
      {id: "open", label: "远洋观测", amount: 20}
    ]
  },
  selected: 0,
  authorized: true,
  save: saveBudget
})
```

- `limit` 是正整数。1 至 4 个分组各自提供唯一键、名称与当前分配量 `amount`。所有数量使用同一单位下的非负安全整数。需要小数时先换成可精确表达的最小单位。不能混合单位、重复累计或使用残缺分组。
- `min` 是宿主声明的最低额度，`items` 是可选的已占用明细。二者均无时允许调至 0。有明细时，下限为明细合计与指定最低额度中较大值。上限等于总额度减去其他组的当前试算量。示例中第一组可以分配 30 至 80 小时。
- 切换项目保留各自试算，仪表盘实时显示尚未分配的量。还原会丢弃所有试算变更。仅点击保存才调用 `save({action:"allocate", unit, groups:[{id, amount}], signal})`，一次提交全部分组。失败后保留试算，不改变已确认额度。

## 授权、回执与验证

宿主只提供获准显示的数据。显式传入 `authorized:false` 不显示内容。省略授权只开放选择和本地试算。设置 `readOnly:true` 允许浏览分区和分组，禁止录入。两个原件均要求显式 `authorized:true` 并提供 `save` 函数才会提交。保存期间禁用重复提交。

宿主应在业务端核验权限、最新状态和冲突。仅在确认真实保存成功后返回 `{ok:true}`。成功发出 `change`，拒绝、抛错或缺少明确确认时发出 `error`。更新或销毁组件时 `signal` 会中止，组件忽略迟到的回执。中止请求不保证业务端取消写入，重试前由宿主复核结果。

执行 `node --test tests/labs185.test.cjs` 检查非法输入。在有 Playwright 的环境中指定 `ORBIT_BROWSER=chromium` 或 `ORBIT_BROWSER=webkit`，可验证导出挂载、图片与列表、键盘输入、只读、试算上下限、成功和失败回执、销毁以及不同宽度的布局。设置 `ORBIT_LABS_EVIDENCE` 为输出目录可另存两种布局的本地截图。
