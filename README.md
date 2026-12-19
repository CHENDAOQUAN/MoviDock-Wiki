# MoviDock Official Website & Wiki

MoviDock 官方品牌站点与使用文档（部署地址：`https://wiki.lblt.com`），基于 VitePress 构建，内置：

- 品牌官网首页（内置 20 部豆瓣 Top 250 可滑动海报墙、交互界面演示台、Bento 特性网格与一键部署终端）
- 交互式 Docker Compose 生成器与 NAS 挂载拓扑示意图（适配绿联 UGOS Pro / 飞牛 fnOS / 群晖 DSM / Unraid / 通用 Linux）
- 全平台 15 大核心模块高清图文百科：6 步实战上手、115/CD2 回调、归档刮削、STRM 实时增量与云端 FFprobe、内置影视与 Emby 迁移、302 反代与封面工作室、文件管理与 115 秒传、影视推荐、PT 站点与签到、会员中心与会员云传、17 款内置插件与 AI 助手、系统运维与排错手册

## 本地开发与构建

```bash
npm install
npm run docs:dev     # 本地预览
npm run docs:build   # 输出静态站点至 docs/.vitepress/dist
```

或使用 Docker 零依赖构建：

```bash
docker run --rm -v "$PWD:/site" -w /site node:22-alpine sh -c "npm install && npm run docs:build"
```
