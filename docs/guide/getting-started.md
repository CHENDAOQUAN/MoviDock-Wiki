# 产品简介与架构总览

**MoviDock** 是一款使用 Go 独立开发的 NAS 与自托管媒体服务器全栈管理平台（当前最新版本 **`v0.0.82`**），将过去需要拼接五六套工具才能跑通的影视自动化链路整合进同一个高颜值、低占用的容器里。

## 核心能力矩阵

| 模块 | 核心能力 | 适合场景 |
| --- | --- | --- |
| **归档刮削** | TMDB 识别、NFO `<tmdbid>` 读取、电影/剧集二级分类、硬链接保种、CD2/115 云端移动、权重洗版 | 整理杂乱的下载/转存目录为规范 Emby/Kodi 目录结构 |
| **串流生成（STRM）** | 115 生活事件 + CD2 Webhook 实时增量、剧集根目录 `tvshow.nfo`/`poster.jpg` 同步、旧库接管、删除延迟确认 | 115 / 网盘百万级大容量媒体库秒扫不风控 |
| **内置影视** | 独立 Emby 协议兼容端口（默认 `8020`）、SQLite WAL 大库、多版本合并、Emby 一键迁移、只读第二库、云端 MediaInfo 秒拉 | 替代原生 Emby，或作为零改动媒体盘的第二影视服务器 |
| **媒体服务（Emby 反代）** | Emby 反向代理、302 直链播放、媒体库定时封面轮换工作室、播放统计与事件联动 | 保留现有 Emby 同时增强 302 播放与颜值管理 |
| **站点与订阅** | PT 站点管理、MoviePilot V1/V2/V3 一键迁移站点与图标、自动签到、RSS 订阅、qBittorrent 联动 | 统一管理 PT 站点、流量统计与追剧订阅 |
| **会员与云传** | 会员账号与权限管理、卡密授权、115 秒传、会员云传、Telegram 机器人远控 | 家庭/亲友共享影视库与远程投喂资源 |
| **AI 助手** | OpenAI 兼容模型接入、流式排查日志/归档/STRM/媒体库与系统健康体检 | 一句话定位报错原因与运维巡检 |

## 默认端口规划

使用 `network_mode: host`（Linux NAS 推荐）时，各服务默认端口如下：

| 端口 | 环境变量 | 用途 |
| --- | --- | --- |
| **`8088`** | `PORT` | MoviDock Web 管理后台、API 与在线影视浏览 |
| **`8020`** | `BUILTIN_MEDIA_PORT` | 内置影视独立 Emby 兼容端口（给 Infuse / VidHub / SenPlayer / Hills / Yamby 直连） |
| **`8092`** | `EMBY_REVERSE_PORT` | Emby 反向代理与 302 直链播放端口（如启用媒体服务反代） |
| **`8097`** | — | 内置辅助媒体服务端口（按需启用） |

::: tip HTTPS 与反向代理提示
如果你通过公网域名反向代理访问 MoviDock（如 `https://m.example.com`），建议将内网和外网访问协议统一，并在反代层开启 WebSocket 与大请求透传；具体见 [环境变量、端口与目录规范](/reference/env-and-ports)。
:::

## 推荐上手顺序（新手 10 分钟跑通）

1. **[Docker 部署与 NAS 挂载](/guide/docker-install)**：用交互式生成器复制 `compose.yaml`，跑起容器并创建管理员账号。
2. **选一条配置路线**：
   - **想让 AI 全程帮配** → 直接去 [AI 全程代布置](/guide/ai-setup)，复制指令发给你的 AI 助手；
   - **自己手动点选** → 按顺序完成 [CloudDrive2 与 115 授权](/workflow/clouddrive2-webhook) → [归档刮削](/workflow/archive) → [STRM 串流](/workflow/strm) → [内置影视 / Emby 迁移](/workflow/builtin-media)。
3. **已有 MoviePilot**：去 [站点管理](/workflow/pt-sites) 点「从 MoviePilot 一键迁移」，10 秒带入全部站点凭证与图标。
