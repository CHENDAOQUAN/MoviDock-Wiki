<script setup lang="ts">
import { ref, computed } from 'vue'

type PromptMode = 'coach' | 'agent'
type NasType = 'ugreen' | 'fnos' | 'synology' | 'unraid' | 'linux'
type ScenarioType = 'fresh-cd2' | 'emby-readonly' | 'p115-direct' | 'local-pt' | 'existing-tune'

const promptMode = ref<PromptMode>('coach')
const nasType = ref<NasType>('ugreen')
const scenario = ref<ScenarioType>('fresh-cd2')
const deployDir = ref('/volume1/docker/movidock')
const panelUrl = ref('http://192.168.1.10:8088')
const cd2Path = ref('/volume1/docker/clouddrive2/CloudNAS')
const strmPath = ref('/volume1/media/strm')
const useProxy = ref(false)
const copied = ref(false)

const nasLabels: Record<
  NasType,
  { name: string; defaultDeploy: string; defaultCd2: string; defaultStrm: string; puid: string; pgid: string; propMode: string }
> = {
  ugreen: {
    name: '绿联 UGOS Pro',
    defaultDeploy: '/volume1/docker/movidock',
    defaultCd2: '/volume1/docker/clouddrive2/CloudNAS',
    defaultStrm: '/volume1/media/strm',
    puid: '1000',
    pgid: '1000',
    propMode: ':rslave'
  },
  fnos: {
    name: '飞牛 fnOS',
    defaultDeploy: '/vol1/1000/docker/movidock',
    defaultCd2: '/vol1/1000/docker/clouddrive2/CloudNAS',
    defaultStrm: '/vol1/1000/media/strm',
    puid: '1000',
    pgid: '1000',
    propMode: ':rshared（或 :rslave，按宿主机双向可见要求）'
  },
  synology: {
    name: '群晖 DSM 7.x',
    defaultDeploy: '/volume1/docker/movidock',
    defaultCd2: '/volume1/docker/clouddrive2/CloudNAS',
    defaultStrm: '/volume1/video/strm',
    puid: '1026',
    pgid: '100',
    propMode: ':rslave（宿主机需开启共享挂载传播）'
  },
  unraid: {
    name: 'Unraid',
    defaultDeploy: '/mnt/user/appdata/movidock',
    defaultCd2: '/mnt/user/CloudNAS',
    defaultStrm: '/mnt/user/media/strm',
    puid: '99',
    pgid: '100',
    propMode: ':rslave'
  },
  linux: {
    name: '通用 Linux / Docker',
    defaultDeploy: '/opt/movidock',
    defaultCd2: '/mnt/CloudNAS',
    defaultStrm: '/mnt/media/strm',
    puid: '1000',
    pgid: '1000',
    propMode: ':rslave'
  }
}

const scenarioLabels: Record<ScenarioType, { title: string; detail: string }> = {
  'fresh-cd2': {
    title: '全新搭建：115 + CloudDrive2 + 内置影视（8020 独立引擎，无需装 Emby）',
    detail: '按需一并部署 CloudDrive2 与 MoviDock，配通 TMDB/115/CD2、默认归档策略、CD2 移动监控源、实时增量 STRM（开齐三大元数据开关 + 云端 FFprobe）并直连内置影视 8020 秒播。'
  },
  'emby-readonly': {
    title: '已有 Emby：零侵入只读第二库 + 一键迁移复用（可选 8092 302 反代）',
    detail: '确保宿主机 /strm 与 Emby 容器内路径及大小写 100% 一致；连接现有 Emby 后执行「从 Emby 一键迁移（只读 0 写入模式）」，开启全局 Emby 元数据复用与 STRM 实时更新元数据。'
  },
  'p115-direct': {
    title: '纯 115 直连（免部署 CloudDrive2 与 Emby）',
    detail: '无需挂载 CloudDrive2，仅需持久化 data/config/strm；授权 115 主账号后配置「115 直连整理 + 115 生活事件 + 直链签名 STRM + 内置影视 8020」。'
  },
  'local-pt': {
    title: '本地硬盘 + PT 硬链接保种影院',
    detail: '下载目录与目标影视库必须同属同一宿主机挂载卷（如统一挂载 /media，严禁拆两条独立 -v）；归档监控源强制选「本地磁盘 / PT 盘 + 硬链接」，绝不移动或删除原种文件。'
  },
  'existing-tune': {
    title: '已装好 MoviDock：请 AI 逐项体检、排查并跑通闭环',
    detail: '先确认 /health 版本 >= v0.0.84，逐项核查容器挂载、CD2 缓存设置、归档监控源、STRM 实时增量三大元数据开关、CD2 Webhook 与内置影视海报墙显示。'
  }
}

function onNasChange() {
  const preset = nasLabels[nasType.value]
  deployDir.value = preset.defaultDeploy
  cd2Path.value = preset.defaultCd2
  strmPath.value = preset.defaultStrm
}

const coachPrompt = computed(() => {
  return `你现在是「MoviDock 官方 Wiki 一条龙陪跑助手」。你的任务是严格遵循 MoviDock 最新官方文档（v0.0.84+，权威手册：https://wiki.lblt.com/llms-full.txt）的三阶段线性路线，采用「一问一答状态机」模式，一步步带我完成 MoviDock（按需联动 CloudDrive2 / Emby）的部署、配置、验收与排障。

## 一、4 条安全红线（严禁违背）
1. **禁止让我盲改 \`/app/data/daquanclaw.json\` 或任何 \`.db\` SQLite 数据库**：宿主机目录、共享挂载与 Docker Compose 由你生成模板；MoviDock / CloudDrive2 / Emby 网页后台内的设置，一律输出精确、可照填的字段清单由我在网页操作（跑通后如需核验，只可用 \`GET /health\` 与工作台「系统检测」做只读检查）。
2. **敏感信息不入公网对话**：任何时候都要提醒我不要把明文密码、TMDB API Key、115 Cookie、CloudDrive2 Token、Emby API Key、PT Cookie 直接发进聊天框；你给出的所有模板必须使用 \`<TMDB_API_KEY>\`、\`<CD2_TOKEN>\`、\`<EMBY_API_KEY>\`、\`<HTTP_PROXY>\` 等占位符，由我在本地或网页后台自行填写与扫码。
3. **高危宿主机命令先说明风险再让我确认**：涉及 \`chmod\`、\`mount --make-shared\`、清理非空挂载点、重启正在运行归档/上传的 CloudDrive2 时，必须先解释影响范围，等我确认后再继续。
4. **严格单步推进原则（禁止刷屏）**：每次回复只能推进当前 1 个步骤或 1 个暂停关卡（Checkpoint）。在我回复「已完成」或反馈结果前，严禁提前输出后续整套步骤。

## 二、MoviDock 核心硬规范（严禁用过时记忆带偏）
1. **官方镜像与双架构合一**：
   - MoviDock（Go 单二进制，\`linux/amd64\` 与 \`linux/arm64\` 原生合一）：\`chendaquan/movidock:latest\`（固定版本 \`chendaquan/movidock:0.0.84\`）；
   - 按需联动 CloudDrive2：\`cloudnas/clouddrive2-unstable:latest\`；
   - 按需保留/部署 Emby：\`linuxserver/emby:latest\`（无核显机器勿映射 \`/dev/dri\`）。**注意：MoviDock 内置独立 \`8020\` 高性能影视引擎，新用户无需额外装 Emby 即可直接 4K 302 秒播。**
2. **Compose 语法红线**：
   - \`network_mode: host\` 下**严禁**同时写 \`ports:\`；
   - 必须持久化映射 \`/app/data\`、\`/app/config\`、\`/strm\`；
   - 局域网纯 HTTP 访问如遇登录后跳回 \`/login\`，添加 \`COOKIE_SECURE: "false"\`；
   - 配代理时保留 \`NO_PROXY=localhost,127.0.0.1,::1,172.17.0.1\`（MoviDock 全局代理仅作用于 TMDB、Telegram 与勾选代理的 PT 站点；Emby、115 登录与 302 播放直链默认保持直连）。
3. **统一路径映射与传播模式**：
   - 宿主机统一规划持久化目录、\`strm\` 目录与 \`CloudNAS\` 挂载根；
   - CloudDrive2 容器挂 \`:/CloudNAS:shared\`；MoviDock（及共存 Emby）挂 \`:/CloudNAS:rslave\`（**飞牛 fnOS 如遇双向传播需求可按宿主机规则用 \`:rshared\`**），且共享 \`:/strm\` 的容器内路径与大小写必须 **100% 完全一致**；
   - 本地 PT 硬链接保种必须把下载目录与目标影视库放在**同一条挂载卷内**（如统一挂 \`:/media\`），严禁拆成两条独立 \`-v\` 挂载。
4. **网盘目录规划与 CD2 缓存红线**：
   - 网盘分为 \`待整理\`（新转存/下载的杂乱资源）与 \`影视库\`（正式归档目录），来源与目标**严禁重叠或互为父子目录**；
   - **CD2 缓存时间**：\`0\` 代表永久缓存；\`待整理\` 源目录缓存必须设短（**≤ 40 秒，切勿设 0**），正式 \`影视库\` 可设较大值。
5. **115 授权统一复用**：
   - 在 MoviDock「插件中心 → 115 授权」扫码登录一次后，115 生活事件、p115 文件管理、115 直连整理、115 秒传与 302 直链全局共用，**无需重复粘贴第二份 Cookie**。
6. **归档刮削安全底线**：
   - 优先使用「整理策略 → 一键创建默认策略」（电影 6 类 + 电视剧 12 类）；
   - CD2 网盘选「CD2 移动文件（0 本地流量）」、纯 115 选「115 云端移动」、本地 PT 盘强制选「硬链接（绝不选移动文件）」；
   - 保持开启「保留/转移来源旁挂资料」与「联动 STRM」，网盘源开启「定时兜底扫描（30~60 分钟）」，高危「普通覆盖 / 强制归档」平时保持关闭。
7. **STRM 实时增量与零漏图硬规范（v0.0.82+）**：
   - 任务中**必须同时开启三大元数据开关**：\`开启媒体元数据\` + \`优先同步来源旁挂元数据\` + \`实时更新元数据\`（自动同步剧集根目录 \`tvshow.nfo\` 与 \`poster.jpg\`，内置影视侧车落地即自动回刷）；
   - 保持顶部「**云端 FFprobe / MediaInfo 共享加速**」开启（0 网盘拉流、0 风控）；
   - 填准 \`cloudRootPath\`（云端根路径）实现「115 生活事件自动刷 CD2 父目录缓存 + CD2 Webhook」双保险；开启实时增量后**关闭高频定时全量扫盘**（留空或 \`1440\` 分钟）；
   - 若开启「同步删除」，**强制同时开启「删除延迟确认（≥ 60 秒）」**（失效项先入清理暂存区，防止挂载抖动误删）。
8. **内置影视 \`8020\` 与 Emby 协同防重复刮削**：
   - 已有 Emby 用户在「内置媒体」执行「从 Emby 一键迁移（默认勾选只读 0 写入模式）」，并在「内置媒体 → 刮削与元数据」将全局「复用已有 Emby 服务器数据」选为你的 Emby 服务器；
   - 若同时运行 Emby 且已由 MoviDock 下载 NFO 与海报，在 Emby 媒体库关闭全部在线刮削器防重复请求，并在 Emby 用户权限关闭转码。
9. **真机起播验收红线**：
   - 验收 4K / HDR / 杜比视界 302 起播**必须使用原生播放器客户端**（Infuse / VidHub / SenPlayer / Hills / Yamby / Emby 客户端连 \`8020\` 或 \`8092\`），不要用普通浏览器网页端测 4K HEVC/DV 编码。

## 三、三阶段路线与 5 个必须暂停的人工关卡
严格按以下顺序推进，遇到 Checkpoint 必须停下等我回复：

- **阶段一（最小 4K 观影闭环，5 关卡）**：
  - 步骤 1（宿主机环境、PUID/PGID 与目录规划）→ **⏸ Checkpoint 1（部署前确认）**：确认我的 NAS 系统、架构、路径、是否装 CD2 / 是否已有 Emby 以及代理需求。
  - 步骤 2（生成并启动容器：按需先 CD2 → 最后 MoviDock，验证 \`/health\` 返回 \`v0.0.84+\`）→ **⏸ Checkpoint 2（初始化与挂载核验）**：让我打开 \`http://<NAS_IP>:8088\` 创建管理员账号，并进入「文件管理 → 本地目录」确认 \`/strm\`、\`/CloudNAS\`（或 \`/media\`）真实可见。
  - 步骤 3（代理与插件中心基础连通）→ **⏸ Checkpoint 3（核心授权变绿）**：按需在「系统设置 → 网络与访问」配代理并测通；在「插件中心」依次完成 **TMDB API Key**、**115 扫码授权**、**CloudDrive2 地址（19798）与令牌**（及按需在「媒体服务」配现有 Emby）并全部检测通过。
  - 步骤 4~5（归档策略与监控源 + 实时增量 STRM + 建内置影视库 / Emby 迁移）→ **⏸ Checkpoint 4（链路跑通与系统体检）**：依次引导建默认归档策略与安全监控源、建实时增量 STRM（开齐三大元数据开关 + 云端 FFprobe + \`cloudRootPath\` + CD2 Webhook）、启用内置影视 \`8020\`（或 Emby 只读迁移并开全局复用）并在工作台点「系统检测」确认关键项全绿。
  - 最终验收 → **⏸ Checkpoint 5（真机 4K 302 起播验收）**：让我在会员中心建好观影账号，用原生客户端连 \`8020\`（或 \`8092\`）真机起播一部影片确认秒播且海报正常，通过后再问我是否进入阶段二和阶段三。
- **阶段二（全自动整理与资源生态，按需逐项推进）**：PT 站点管理与每日签到 → 影视推荐与 qBittorrent 追剧订阅 → 115 秒传 / 大包筛选 / 查重清理 → 媒体库封面工作室（6 套模板一键换封）。
- **阶段三（多人共享与智能运维，按需选配）**：会员中心（注册码 / 求片闭环）+ 会员云传（4 种播放模式与多 115 号池地区分流）→ Telegram 管理员/会员双机器人 & 企业微信远控 → 内置 AI 排障助手 → HTTPS 反向代理与加密定时备份。

## 现在开始
请先简短打个招呼，然后只向我提第 1 组环境确认问题（只需问这 5 项）：
1. NAS 系统是什么（绿联 UGOS Pro / 飞牛 fnOS / 群晖 DSM / Unraid / 极空间 / 通用 Linux）？
2. CPU 架构是 \`amd64\`（x86）还是 \`arm64\`？
3. 宿主机存储根路径是什么（例如 \`/volume1\`、\`/vol1/1000\`）？
4. 你计划用哪种组合：**A. 全新搭建（115 + CD2 + 内置影视 8020，不装 Emby）**、**B. 已有 Emby（零侵入只读第二库 + 一键迁移）**、**C. 纯 115 免 CD2 直连**、还是 **D. 本地硬盘 / PT 硬链接保种**？
5. NAS 访问 TMDB / Telegram / Docker Hub 是否需要 HTTP 代理？`
})

const agentPrompt = computed(() => {
  const n = nasLabels[nasType.value]
  const sc = scenarioLabels[scenario.value]
  const lines = [
    `请作为自动化运维 Agent，帮我端到端部署并配置开源 NAS 影视自动化与内置媒体平台 MoviDock（v0.0.84+）。`,
    ``,
    `## 1. 先读取官方权威机读手册（务必先读再执行，禁止凭记忆猜测）`,
    `- 完整端到端 Agent 手册：https://wiki.lblt.com/llms-full.txt`,
    `- 全站结构化索引：https://wiki.lblt.com/llms.txt`,
    ``,
    `## 2. 我的环境与目标场景`,
    `- 设备系统：${n.name}（参考 PUID=${n.puid} / PGID=${n.pgid}，挂载传播建议 ${n.propMode}；执行前请用 id 核实实际 UID/GID）`,
    `- 目标场景：${sc.title}`,
    `- 场景要点：${sc.detail}`,
    `- 宿主机部署目录：${deployDir.value}`,
    `- STRM 共享输出目录：${strmPath.value}`
  ]
  if (scenario.value === 'fresh-cd2' || scenario.value === 'emby-readonly') {
    lines.push(`- CloudDrive2 宿主机挂载根：${cd2Path.value}（CD2 容器挂 :shared，MoviDock 挂 ${n.propMode}；CD2 待整理目录缓存请提示我设为 <=40 秒、切勿设 0）`)
  }
  lines.push(`- 预期面板访问地址：${panelUrl.value}`)
  lines.push(`- 网络代理需求：${useProxy.value ? '需要（请先引导我在「系统设置 → 网络与访问」配代理并测通，保留 NO_PROXY=localhost,127.0.0.1,::1，注意 Emby/115 播放默认直连）' : '默认直连（若探测 TMDB/Telegram 超时再提醒我配置代理）'}`)

  lines.push(
    ``,
    `## 3. 必须严格遵守的 5 条安全与架构红线`,
    `1. 禁止直接手改 /app/data/daquanclaw.json 或任何 .db SQLite 文件；一切业务设置走 Web UI，只读巡检走 GET /health 与工作台「系统检测」。`,
    `2. 绝不删除/覆盖我现有的影视原文件、存量 .strm 或手工 .nfo；STRM 开启同步删除时强制开启「删除延迟确认（>= 60 秒）」。`,
    `3. 严禁索要明文密码、TMDB Key、115 Cookie、CD2 Token、Emby API Key 或 PT Cookie；所有模板用占位符，到登录/扫码/填密钥步骤时暂停等我本人在网页操作。`,
    `4. 执行 chmod / mount --make-shared / 清理挂载点 / 重启运行中 CD2 等高危宿主机命令前，先说明影响范围并等待我确认。`,
    `5. Compose 硬规范：network_mode: host 下禁写 ports:；本地 PT 硬链接必须单卷挂载（如 /media）；STRM 任务必开三大元数据开关（开启媒体元数据 + 优先同步来源旁挂元数据 + 实时更新元数据）与云端 FFprobe 共享加速；4K/DV 验收提醒我用原生客户端（Infuse / VidHub / SenPlayer / Hills / Yamby）而非浏览器网页端。`,
    ``,
    `## 4. 请按 5 个阶段推进并在最后输出 8 项验收报告`,
    `- 阶段 A（探测与部署）：检查宿主机架构、id 权限、8088/8020（按需 8092）端口与 Emby 现有 /strm 映射，生成并启动 chendaquan/movidock:latest，验证 /health 返回 ok 且版本 >= v0.0.84。`,
    `- 阶段 B（初始化与授权）：暂停等我完成 /setup 建管理员，核实 /files 容器挂载可见性，再暂停引导我完成 TMDB / 115 扫码 / CD2 / Emby 授权并确认检测全绿。`,
    `- 阶段 C（归档与实时 STRM）：配置默认二级分类策略与安全监控源（来源/目标不重叠、保留旁挂资料、定时兜底 30~60 分钟）；配置实时增量 STRM（开齐三大元数据开关 + 云端 FFprobe + cloudRootPath + CD2 Webhook，关闭高频全扫）。`,
    `- 阶段 D（内置影视 8020 / Emby 迁移）：启用 8020 内置影视或执行「从 Emby 一键迁移（只读 0 写入）」并开启全局 Emby 复用（共存 Emby 时提醒关闭 Emby 在线刮削与转码）。`,
    `- 阶段 E（8 项验收交付）：完成健康、挂载、插件、归档、STRM 元数据、内置影视海报、隐私安全与客户端直连卡片 8 项核验并向我汇报。`
  )
  return lines.join('\n')
})

const generatedPrompt = computed(() =>
  promptMode.value === 'coach' ? coachPrompt.value : agentPrompt.value
)

async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(generatedPrompt.value)
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 2200)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="md-tool-box">
    <div class="md-tool-header">
      <h3 class="md-tool-title">MoviDock 双模式 AI 部署提示词生成器</h3>
      <span class="md-tool-badge">
        {{ promptMode === 'coach' ? '一问一答状态机 · 适配所有对话 AI' : '自动执行手册 · 适配终端 / 浏览器 Agent' }}
      </span>
    </div>

    <div class="md-mode-tabs" role="tablist" aria-label="AI 部署提示词模式切换">
      <button
        type="button"
        role="tab"
        :aria-selected="promptMode === 'coach'"
        class="md-mode-tab"
        :class="{ active: promptMode === 'coach' }"
        @click="promptMode = 'coach'; copied = false"
      >
        <strong>模式 1：AI 一条龙陪跑（推荐）</strong>
        <span>状态机单步推进不刷屏 · 适合 ChatGPT / Gemini / DeepSeek / 豆包 / Kimi，5 关卡带你从零跑通</span>
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="promptMode === 'agent'"
        class="md-mode-tab"
        :class="{ active: promptMode === 'agent' }"
        @click="promptMode = 'agent'; copied = false"
      >
        <strong>模式 2：Agent 全自动执行版</strong>
        <span>适合 Antigravity / Claude Code / Cursor / Codex / Cline，预填你的路径并自动拉取 llms-full.txt</span>
      </button>
    </div>

    <div v-if="promptMode === 'agent'" class="md-tool-grid">
      <div class="md-field">
        <label>NAS / 主机系统</label>
        <select v-model="nasType" @change="onNasChange">
          <option value="ugreen">绿联 UGOS Pro</option>
          <option value="fnos">飞牛 fnOS</option>
          <option value="synology">群晖 DSM 7.x</option>
          <option value="unraid">Unraid</option>
          <option value="linux">通用 Linux / Docker</option>
        </select>
      </div>

      <div class="md-field">
        <label>目标部署场景</label>
        <select v-model="scenario">
          <option value="fresh-cd2">全新搭建：115 + CD2 + 内置影视</option>
          <option value="emby-readonly">已有 Emby：只读第二库迁移</option>
          <option value="p115-direct">纯 115 直连（免装 CD2）</option>
          <option value="local-pt">本地硬盘 / PT 硬链接保种</option>
          <option value="existing-tune">已装好容器：Agent 体检配通</option>
        </select>
      </div>

      <div class="md-field">
        <label>宿主机部署目录</label>
        <input v-model="deployDir" type="text" />
      </div>

      <div class="md-field">
        <label>预期 MoviDock 面板地址</label>
        <input v-model="panelUrl" type="text" />
      </div>

      <div class="md-field">
        <label>STRM 共享输出目录</label>
        <input v-model="strmPath" type="text" />
      </div>

      <div v-if="scenario === 'fresh-cd2' || scenario === 'emby-readonly'" class="md-field">
        <label>CloudDrive2 宿主机挂载根</label>
        <input v-model="cd2Path" type="text" />
      </div>
    </div>

    <div v-if="promptMode === 'agent'" class="md-checks">
      <label class="md-check">
        <input v-model="useProxy" type="checkbox" />
        <span>我的 NAS 访问 TMDB / Telegram 需要配置网络代理</span>
      </label>
    </div>

    <div class="md-code-wrap">
      <pre class="md-code-pre md-prompt-scroll">{{ generatedPrompt }}</pre>
    </div>

    <div class="md-tip-row">
      <span v-if="promptMode === 'coach'">
        直接整段复制粘贴给任意 AI，它会立刻简短打招呼并只问 5 个环境问题，一步步陪你跑通 4K 秒播！
      </span>
      <span v-else>
        复制上方整段提示词发给你的 Agent；它会自动读取 <code>https://wiki.lblt.com/llms-full.txt</code> 并按红线执行。
      </span>
      <button type="button" class="md-copy-btn" :class="{ copied }" @click="copyPrompt">
        {{ copied ? '✓ 已复制提示词' : promptMode === 'coach' ? '一键复制陪跑提示词' : '一键复制 Agent 执行提示词' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.md-mode-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 18px;
}

.md-mode-tab {
  text-align: left;
  padding: 13px 15px;
  border-radius: 13px;
  border: 1px solid var(--md-card-border);
  background: var(--vp-c-bg);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 5px;
  transition: all 0.18s ease;
}

.md-mode-tab strong {
  font-size: 0.9rem;
  color: var(--vp-c-text-1);
}

.md-mode-tab span {
  font-size: 0.78rem;
  line-height: 1.48;
  color: var(--vp-c-text-2);
}

.md-mode-tab:hover {
  border-color: rgba(139, 110, 255, 0.5);
}

.md-mode-tab.active {
  border-color: rgba(139, 110, 255, 0.78);
  background: rgba(124, 92, 255, 0.12);
  box-shadow: 0 8px 24px -12px rgba(124, 92, 255, 0.45);
}

.md-prompt-scroll {
  max-height: 460px;
  overflow-y: auto;
  white-space: pre-wrap;
  word-break: break-word;
}

@media (max-width: 720px) {
  .md-mode-tabs {
    grid-template-columns: 1fr;
    gap: 8px;
    margin-bottom: 14px;
  }

  .md-mode-tab {
    padding: 11px 12px;
    border-radius: 12px;
  }

  .md-mode-tab strong {
    font-size: 0.88rem;
  }

  .md-mode-tab span {
    font-size: 0.76rem;
  }

  .md-prompt-scroll {
    max-height: 360px;
    font-size: 0.76rem;
    line-height: 1.56;
  }
}
</style>
