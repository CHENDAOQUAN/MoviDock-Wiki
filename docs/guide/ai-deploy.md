# AI Agent 一键部署指南

无论你是用 **ChatGPT、Gemini、DeepSeek、豆包、Kimi** 这类纯对话 AI 陪跑，还是用 **Antigravity、Claude Code、Cursor、OpenAI Codex、Windsurf、Cline** 这类能直接操作终端与浏览器的 AI Agent，本页都为你准备好了开箱即用的官方标准提示词与权威机读手册：

- **Agent 完整部署与运维手册（单文件机读版）**：`https://wiki.lblt.com/llms-full.txt`
- **全站结构化文档索引**：`https://wiki.lblt.com/llms.txt`

---

## 一、一键复制双模式 AI 部署提示词

根据你手头使用的 AI 工具，选择对应模式直接一键复制发送即可：
- **模式 1（AI 一条龙陪跑 · 状态机版）**：内嵌全部 4 条安全红线、9 条 MoviDock 硬规范与三阶段 5 个暂停关卡（Checkpoint），**即使 AI 不联网也不会瞎编参数、绝不刷屏**，一问一答带你从零跑到真机 4K 302 秒播；
- **模式 2（Agent 全自动执行版）**：预填你的 NAS 系统、路径与场景，Agent 自动拉取 `llms-full.txt`、探测宿主机权限与端口、启动容器并执行 8 项验收。

<AgentDeployPrompt />

---

## 二、三阶段线性路线与 5 个暂停关卡（Checkpoint）

无论选择哪种模式，AI 都会严格遵守 **「先跑通最小 4K 观影闭环，再按需解锁进阶生态」** 的节奏，遇到关键人工节点强制停下来等你确认，绝不一次性抛出一大堆步骤让人手忙脚乱：

| 阶段 | 暂停关卡 | AI 自动完成 / 精准指导 | 需要你亲自操作（约 30 秒） |
| --- | --- | --- | --- |
| **阶段一 · 最小 4K 闭环** | **⏸ Checkpoint 1**<br>环境与路径规划 | 只问 5 项核心环境信息（NAS 系统、架构、存储根、是否用 CD2 / Emby、是否要代理），核对 `PUID/PGID` 与端口空闲 | 回复 5 项基本情况 |
| | **⏸ Checkpoint 2**<br>容器部署与初始化 | 生成严格合规的 `docker-compose.yml`（`host` 下禁写 `ports:`、CD2 `:shared` / MoviDock `:rslave`、PT 单卷同挂），核验 `/health` 返回 `v0.0.92+` | 打开 `http://NAS_IP:8088` 建管理员，并在「文件管理」确认挂载可见 |
| | **⏸ Checkpoint 3**<br>代理与核心插件变绿 | 指导按需配代理（保留 Emby/115 直连），列出插件中心精准填项 | 自己粘贴 TMDB API Key / CD2 Token、手机 **115 App 扫码授权**（绝不发明文进聊天） |
| | **⏸ Checkpoint 4**<br>归档 + STRM + 媒体库 | 引导建默认策略、安全监控源、实时增量 STRM（三大元数据开关 + 云端 FFprobe + `cloudRootPath` + 删除延迟 ≥60s + CD2 Webhook）与内置影视 `8020`（或 Emby 只读迁移） | 按清单点选保存，在工作台点「系统检测」确认全绿 |
| | **⏸ Checkpoint 5**<br>真机 4K 302 起播 | 协助建好会员账号，输出 `8020`（或 `8092`）客户端直连参数 | 用 **Infuse / VidHub / SenPlayer / Hills / Yamby** 真机起播 1 部 4K 影片（勿用网页端测 4K 编码） |
| **阶段二 · 自动生态** | 按需逐项开启 | PT 站点管理与自动签到 → 影视推荐 & qBittorrent 追剧 → 115 秒传 / 大包筛选 / 查重 → 媒体库封面工作室（6 套模板） | 按需启用 |
| **阶段三 · 共享与运维** | 按需逐项开启 | 会员中心 + 会员云传（4 种播放模式与多 115 号池分流）→ Telegram 双机器人 & 企业微信 → 内置 AI 排障助手 → HTTPS 反代与加密定时备份 | 按需启用 |

---

## 三、写进提示词的 4 条绝对安全红线

1. **禁止手改底层配置与数据库**：严禁引导用户盲改 `/app/data/daquanclaw.json` 或任何 `.db` SQLite 文件，一切业务设置都在 Web 后台完成，只读检查统一走 `/health` 与工作台「系统检测」；
2. **敏感凭据不入公网聊天框**：密码、API Key、115 Cookie、CD2 Token 与 PT Cookie 全部用 `<占位符>` 示意，由用户本人在网页端自行粘贴或扫码；
3. **高危宿主机命令先告知风险再确认**：涉及 `chmod`、`mount --make-shared`、清理非空挂载点、重启正在运行归档的 CloudDrive2，必须先解释影响并等你同意；
4. **单步推进与删除护栏**：陪跑模式每次只推 1 步；STRM 开启同步删除必须强制搭配「删除延迟确认（≥ 60 秒）」，绝不删除原始媒体文件。

---

## 四、进阶：写进你自己的 Coding Agent 全局规则

如果你长期用 **Antigravity / Claude Code / Cursor** 维护 NAS，可以把下面这行加到你的全局规则里，以后随口一句就能让 Agent 按官方最新规范帮你体检或排障：

```markdown
部署、维护或排查 MoviDock 时，先读取 https://wiki.lblt.com/llms-full.txt 获取最新官方规范、9 条硬红线与排错决策树，严禁凭记忆猜测参数、严禁手改 daquanclaw.json 或删除原媒体文件。
```
