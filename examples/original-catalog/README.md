# 原版组件独立预览

从仓库根目录执行以下命令。在任意临时目录中复制本示例的三个页面文件也可以使用，保留相邻的 `ui` 目录即可。

```sh
node -e 'const lib=require("./saas-ui-composer/scripts/library");lib.addTo(lib.catalog.map(c=>c.id),"examples/original-catalog/ui")'
python3 -m http.server 55208 --bind 127.0.0.1 --directory examples/original-catalog
```

[精细输入](http://127.0.0.1:55208/#jump-precision)和[展示卡片](http://127.0.0.1:55208/#jump-cards)可切换主题。页面直接从本地模块导入每个原件。业务跳转、提交与复核等外部动作交给宿主处理，在 [Orbit](../../index.html?tool=library) 可以查看完整示例。
