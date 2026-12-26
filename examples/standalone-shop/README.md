# 折页文具 · 销售概览

保留旧版订单示例用于兼容测试。新项目请使用[原版组件](../../saas-ui-composer/components/README.md)。

在仓库根目录执行。独立站只需本目录的三个页面文件和生成的 `ui/`。也可以先复制本目录到临时位置，再把两条命令的目标路径改为新目录。

```sh
node examples/standalone-shop/legacy/library.cjs add metric trend data-table pagination --out examples/standalone-shop/ui
python3 -m http.server 55207 --bind 127.0.0.1 --directory examples/standalone-shop
```

在 [本机预览](http://127.0.0.1:55207/) 选择 11 月 23 日，核对 13 笔订单，翻到第二页查看余下 3 笔。点订单编号查看详情，清除筛选恢复整周 132 笔。页面只使用本地模拟订单，支持键盘和系统深浅色。
