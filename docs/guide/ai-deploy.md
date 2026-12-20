# AI Agent 一键部署指南

如果你正在使用 **Antigravity、Claude Code、Cursor、OpenAI Codex、Windsurf、Cline** 等任意具备终端或浏览器操作能力的 AI Agent，你可以直接把 MoviDock 的**完整部署、挂载校验、归档策略、实时 STRM 与内置影视配置**全权交给你的 Agent 自动执行。

MoviDock 官方站点原生提供了面向 AI Agent 编写的无歧义完整技术手册：
- **Agent 完整部署与运维手册（单文件机读版）**：`https://wiki.lblt.com/llms-full.txt`
- **全站结构化文档索引**：`https://wiki.lblt.com/llms.txt`

---

## 一、生成专属 Agent 部署指令（一键复制）

在下方选择你的 NAS 系统、目标部署场景与宿主机路径，点击「**一键复制 Agent 部署提示词**」，直接粘贴发送给你的 AI Agent 即可启动全流程自动部署：

<AgentDeployPrompt />

---

## 二、人机分工：哪些由 Agent 全自动完成，哪些需你 30 秒配合？

为了让部署既省心又绝对安全，我们的官方 Agent 手册明确划定了**隐私与破坏性操作红线**：

| 阶段 | Agent 自动完成的工作 | 需要你亲自操作（约 30 秒） |
| --- | --- | --- |
| **1. 环境探测与容器部署** | 通过 SSH / 终端检查宿主机架构（`amd64/arm64`）、核对 `id` 的 `PUID/PGID`、检查 `8088`/`8020`/`8092` 端口、创建持久化目录、生成含 `:rslave` 的 `docker-compose.yml`、拉起容器并验证 `/health` 返回 `v0.0.82+` | 如有 sudo 权限弹窗时确认放行 |
| **2. 首次初始化与授权** | 打开面板核对挂载可见性（`/strm`、`/CloudNAS`、`/media`），检查是否需要配置网络代理 | 自己在网页输入管理员密码、粘贴 TMDB API Key / CD2 Token、使用手机 **115 App 扫码授权**（Agent 绝不索要明文密码或 Cookie） |
| **3. 归档刮削配置** | 创建默认二级分类整理策略、按你的存储模式建立安全监控源（校验来源与目标绝不重叠、开启旁挂资料随移、定时兜底与 STRM 联动） | 确认 Agent 给出的目录路径变更摘要 |
| **4. 实时增量 STRM** | 配置 STRM 任务、准确写入 `cloudRootPath`、开启三大核心元数据开关（含剧集根目录海报与 NFO 同步）+ 云端 FFprobe 共享加速 + 删除延迟确认，并生成 CD2 Webhook 地址 | 若 CD2 后台未登录，协助粘贴一次 Webhook URL |
| **5. 内置影视与 Emby 迁移** | 启用 `8020` 内置媒体引擎或配置「从 Emby 一键迁移（只读第二库）」并开启全局 Emby 复用 | — |
| **6. 8 项最终验收** | 核验版本、插件连通、挂载权限、归档安全策略、STRM 元数据与增量开关、海报 wall 正常出图、`8020` 端口可达，并输出客户端直连配置卡片 | 打开 Infuse / VidHub / SenPlayer 填入地址直接 4K 秒播 |

---

## 三、写给 AI Agent 的标准执行规范（SOP 摘要）

如果你的 Agent 无法自动联网抓取 `llms-full.txt`，也可以直接把本页或 `https://wiki.lblt.com/llms-full.txt` 的内容粘贴给它。Agent 在执行时遵循以下 6 个标准阶段：

### 阶段 0：宿主机环境与目录探测（禁止盲猜路径）
1. 核查操作系统、CPU 架构（`uname -m`）、Docker Compose 可用性（`docker compose version`）；
2. 执行 `id` 获取真实 `PUID` / `PGID`；
3. 检查宿主机真实存在的 `CloudNAS`、本地影视目录与 Emby 挂载的 `/strm` 宿主机路径；
4. 检查 `8088`、`8020`（及按需 `8092`）端口占用状态。

### 阶段 1：生成并启动安全 `docker-compose.yml`
1. 持久化挂载 `./data:/app/data`、`./config:/app/config`、`<host_strm>:/strm`；
2. 挂载 CloudDrive2 FUSE 根目录时**强制附加 `:rslave`**；
3. 本地 PT 硬链接场景下，确保下载目录与影视库同属**同一条挂载卷**（如 `/media`），禁止拆成两条独立 `-v` 挂载；
4. Linux NAS 优先使用 `network_mode: host`，镜像固定拉取 `chendaquan/movidock:latest`（或最新正式版标签），启动后轮询 `GET http://127.0.0.1:8088/health` 确认 `status == "ok"` 且 `version >= "0.0.82"`。

### 阶段 2：挂载核验与基础插件就绪
1. 在管理员初始化完成并登录后，先通过 MoviDock 文件管理（`/files`）确认容器内可见真实路径；
2. 探测 TMDB / Telegram 连通性，若国内网络超时先在「系统设置 → 网络与访问」配置代理（保留 Emby 与 115 播放直连）；
3. 暂停并引导用户完成 **TMDB API Key**、**115 扫码授权**、**CloudDrive2 Token**（及现有 **Emby API Key**）配置，确认「插件中心」健康检测变绿。

### 阶段 3：归档刮削闭环
1. 若尚无策略，创建「默认影视整理规则」（电影 6 类 + 电视剧 12 类）；
2. 创建监控源时严格校验：来源路径与目标路径不重叠、不互为父子目录；
3. 云盘已装 CD2 用 `CD2 移动文件` + `115 生活事件` + `定时兜底（30~60 分钟）`；纯 115 用 `115 云端移动`；本地 PT 盘强制用 `硬链接`；
4. 保持开启「保留/转移来源旁挂资料」与「联动 STRM」，保持关闭高危「普通覆盖 / 强制归档」。

### 阶段 4：STRM 实时增量与剧集根目录同步
1. 创建或核对 STRM 任务，确保 `sourcePath`、`outputPath` 与 `cloudRootPath` 一一对应；
2. **强制同时开启三项元数据开关**：`metadataEnabled = true`、`metadataSourceSync = true`、`webhookMetadata = true`（确保 `v0.0.82+` 自动同步剧集根目录 `tvshow.nfo` 与 `poster.jpg`）；
3. 保持「云端 FFprobe / MediaInfo 共享加速」开启；
4. 若启用 `webhookDelete = true`，强制同时启用 `webhookDeleteConfirm = true`（延迟 `>= 60` 秒）；
5. 引导将全局 CD2 Webhook URL 填入 CloudDrive2 后台，关闭高频定时全量扫盘（建议 `0` 或 `1440` 分钟）。

### 阶段 5：内置影视（`8020`）与客户端验收
1. 全新用户启用内置媒体 `8020` 端口并建立对应 `/strm/...` 媒体库（开启自动增量入库）；
2. 已有 Emby 用户执行「从 Emby 一键迁移（只读 0 写入模式）」，并在「刮削与元数据」里将全局「复用已有 Emby 服务器数据」指向该 Emby；
3. 核验首页海报墙正常出图、`8020` 端口监听可达，并向用户输出清晰的客户端（Infuse / VidHub / SenPlayer / Hills / Yamby）直连配置信息与 8 项最终验收结论。

---

## 四、进阶：把 MoviDock 手册加入你自己的 Agent 规则

如果你经常使用 **Claude Code / Cursor / Antigravity** 维护 NAS，可以把下面这行放进你的全局提示词或工作区规则中，以后任何时候只需说一句 *「帮我检查一下 MoviDock 的 STRM 和海报同步状态」*，Agent 就会自动按最新官方文档精准排查：

```markdown
维护或部署 MoviDock 时，先读取 https://wiki.lblt.com/llms-full.txt 获取最新官方架构、挂载规范、安全护栏与排错流程，严禁凭记忆猜测参数或直接删除原媒体文件。
```
