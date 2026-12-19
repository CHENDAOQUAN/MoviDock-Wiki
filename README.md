# MoviDock Official Website & Wiki

MoviDock 官方品牌站点与使用文档（部署地址：`https://wiki.lblt.com`），基于 VitePress 构建，内置：

- 品牌官网首页与全链路工作流展示
- 交互式 Docker Compose 生成器（适配绿联 UGOS Pro / 飞牛 fnOS / 群晖 DSM / Unraid / 通用 Linux）
- **AI 全程代布置专区** + 标准 [`llms.txt`](docs/public/llms.txt) / [`llms-full.txt`](docs/public/llms-full.txt)
- 归档刮削、STRM 实时增量、内置影视与 Emby 迁移、PT 站点 MoviePilot 一键迁移、CloudDrive2 Webhook、运维排错与版本日志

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
