<script setup lang="ts">
import { ref, computed } from 'vue'

type NasType = 'ugreen' | 'fnos' | 'synology' | 'unraid' | 'linux'
type ScenarioType = 'fresh-cd2' | 'emby-readonly' | 'p115-direct' | 'local-pt' | 'existing-tune'

const nasType = ref<NasType>('ugreen')
const scenario = ref<ScenarioType>('fresh-cd2')
const deployDir = ref('/volume1/docker/movidock')
const panelUrl = ref('http://192.168.1.10:8088')
const cd2Path = ref('/volume1/docker/clouddrive2/CloudNAS')
const strmPath = ref('/volume1/media/strm')
const useProxy = ref(false)
const copied = ref(false)

const nasLabels: Record<NasType, { name: string; defaultDeploy: string; defaultCd2: string; defaultStrm: string; puid: string; pgid: string }> = {
  ugreen: {
    name: '绿联 UGOS Pro',
    defaultDeploy: '/volume1/docker/movidock',
    defaultCd2: '/volume1/docker/clouddrive2/CloudNAS',
    defaultStrm: '/volume1/media/strm',
    puid: '1000',
    pgid: '1000'
  },
  fnos: {
    name: '飞牛 fnOS',
    defaultDeploy: '/vol1/1000/docker/movidock',
    defaultCd2: '/vol1/1000/docker/clouddrive2/CloudNAS',
    defaultStrm: '/vol1/1000/media/strm',
    puid: '1000',
    pgid: '1000'
  },
  synology: {
    name: '群晖 DSM 7.x',
    defaultDeploy: '/volume1/docker/movidock',
    defaultCd2: '/volume1/docker/clouddrive2/CloudNAS',
    defaultStrm: '/volume1/video/strm',
    puid: '1026',
    pgid: '100'
  },
  unraid: {
    name: 'Unraid',
    defaultDeploy: '/mnt/user/appdata/movidock',
    defaultCd2: '/mnt/user/CloudNAS',
    defaultStrm: '/mnt/user/media/strm',
    puid: '99',
    pgid: '100'
  },
  linux: {
    name: '通用 Linux / Docker',
    defaultDeploy: '/opt/movidock',
    defaultCd2: '/mnt/CloudNAS',
    defaultStrm: '/mnt/media/strm',
    puid: '1000',
    pgid: '1000'
  }
}

const scenarioLabels: Record<ScenarioType, { title: string; detail: string }> = {
  'fresh-cd2': {
    title: '全新部署：115 + CloudDrive2 + 内置影视（8020 独立引擎）',
    detail: '从零部署 Docker 容器（带 :rslave），依次配置 TMDB/115/CD2、默认归档策略、CD2 移动监控源、实时增量 STRM（含剧集根目录海报与云端 FFprobe）与内置媒体 8020 端口。'
  },
  'emby-readonly': {
    title: '已有 Emby：零侵入只读第二库 + 一键迁移复用',
    detail: '保持宿主机 /strm 与 Emby 容器路径一致；连接现有 Emby 后执行「从 Emby 一键迁移（只读 0 写入模式）」，开启全局 Emby 元数据复用与 STRM 实时更新元数据。'
  },
  'p115-direct': {
    title: '纯 115 直连（免部署 CloudDrive2）',
    detail: '无需挂载 CloudDrive2，仅需持久化 data/config/strm；授权 115 主账号后配置「115 直连整理 + 115 生活事件 + 直链签名 STRM + 内置影视 8020」。'
  },
  'local-pt': {
    title: '本地硬盘 + PT 硬链接保种影院',
    detail: '确保下载目录与影视库同属同一宿主机挂载卷（如统一挂载 /media）；归档监控源必须使用「本地磁盘 / PT 盘 + 硬链接」，绝不移动或删除原种文件。'
  },
  'existing-tune': {
    title: '已部署容器：请 Agent 全链路体检、配置并跑通闭环',
    detail: '容器已启动，请先读取 /health 核对是否为 v0.0.82+，检查挂载路径、归档策略/监控源、STRM 实时增量三大元数据开关、CD2 Webhook 与内置影视海报显示。'
  }
}

function onNasChange() {
  const preset = nasLabels[nasType.value]
  deployDir.value = preset.defaultDeploy
  cd2Path.value = preset.defaultCd2
  strmPath.value = preset.defaultStrm
}

const generatedPrompt = computed(() => {
  const n = nasLabels[nasType.value]
  const sc = scenarioLabels[scenario.value]
  const lines = [
    `请帮我全自动部署并配置开源 NAS 影视自动化与内置媒体平台 MoviDock（最新版本 v0.0.82+）。`,
    ``,
    `## 1. 先读取官方 Agent 权威技术手册（务必先读再动手，不要凭空猜测）`,
    `- 完整端到端部署与配置手册：https://wiki.lblt.com/llms-full.txt`,
    `- 全站文档索引：https://wiki.lblt.com/llms.txt`,
    ``,
    `## 2. 我的环境与目标场景`,
    `- 设备系统：${n.name}（参考 PUID=${n.puid} / PGID=${n.pgid}，部署前请通过 id 命令核实实际 UID/GID）`,
    `- 目标场景：${sc.title}`,
    `- 场景要求：${sc.detail}`,
    `- 宿主机部署目录：${deployDir.value}`,
    `- STRM 共享输出目录：${strmPath.value}`
  ]
  if (scenario.value === 'fresh-cd2' || scenario.value === 'emby-readonly') {
    lines.push(`- CloudDrive2 宿主机挂载根：${cd2Path.value}（Docker 挂载必须带 :rslave 传播模式）`)
  }
  lines.push(`- 预期面板访问地址：${panelUrl.value}`)
  lines.push(`- 网络代理需求：${useProxy.value ? '需要（请先引导我在「系统设置 → 网络与访问」配置并测通代理，注意 Emby/115 播放默认保持直连）' : '默认直连（若检测到 TMDB/Telegram 超时再提醒我配置代理）'}`)

  lines.push(
    ``,
    `## 3. 你必须严格遵守的安全护栏`,
    `1. 绝不删除、清空或覆盖我现有的影视原文件、存量 .strm 或手工编辑过的 .nfo。`,
    `2. 绝不在未确认前对大库发起盲目全量扫盘或普通覆盖洗版；所有 STRM 删除同步必须开启「删除延迟确认（>= 60 秒）」。`,
    `3. 涉及管理员密码、TMDB API Key、115 扫码授权、CloudDrive2 Token、Emby API Key、PT Cookie 时，绝不向我索要明文粘贴到日志或公开文件中；请暂停并提示我自己在网页里完成扫码或粘贴，我确认后再继续。`,
    `4. 每次修改生产环境文件或配置前，先向我列出精确变更摘要并等待确认；修改目录路径前先通过 MoviDock 文件管理（/files）核实容器内真实可见路径。`,
    ``,
    `## 4. 请按阶段执行并在最后做 8 项验收`,
    `- 阶段 A：检查宿主机 Docker/目录权限/端口空闲（8088、8020、按需 8092），生成并启动 chendaquan/movidock:latest 容器，验证 /health 返回 ok 且版本 >= v0.0.82。`,
    `- 阶段 B：待我创建管理员账号后，检查容器挂载可见性，引导我完成插件中心基础连接（TMDB / 115 / CD2 / Emby）。`,
    `- 阶段 C：配置归档默认策略与安全监控源（确保来源与目标不重叠、保留来源旁挂资料、开启定时兜底与 STRM 联动）。`,
    `- 阶段 D：配置实时增量 STRM 任务（务必同时打开「开启媒体元数据」「优先同步来源旁挂元数据」「实时更新元数据」与云端 FFprobe 共享加速，并填好 cloudRootPath 与 CD2 Webhook）。`,
    `- 阶段 E：配置内置媒体（8020）或 Emby 一键迁移只读第二库，输出我的客户端（Infuse / VidHub / SenPlayer / Hills / Yamby）直连配置与 8 项最终验收报告。`
  )
  return lines.join('\n')
})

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
      <h3 class="md-tool-title">AI Agent 专属部署指令生成器</h3>
      <span class="md-tool-badge">适配 Antigravity / Claude Code / Cursor / Codex / Cline</span>
    </div>

    <div class="md-tool-grid">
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
          <option value="fresh-cd2">全新部署：115 + CD2 + 内置影视</option>
          <option value="emby-readonly">已有 Emby：零侵入只读第二库</option>
          <option value="p115-direct">纯 115 直连（免部署 CD2）</option>
          <option value="local-pt">本地硬盘 / PT 硬链接保种</option>
          <option value="existing-tune">已装好容器：让 Agent 体检并配通</option>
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

    <div class="md-checks">
      <label class="md-check">
        <input v-model="useProxy" type="checkbox" />
        <span>我的 NAS 访问 TMDB / Telegram 需要配置网络代理</span>
      </label>
    </div>

    <div class="md-code-wrap">
      <pre class="md-code-pre">{{ generatedPrompt }}</pre>
    </div>

    <div class="md-tip-row">
      <span>直接复制上方整段提示词发给你的 AI Agent；Agent 会自动读取 <code>https://wiki.lblt.com/llms-full.txt</code> 按标准手册执行。</span>
      <button type="button" class="md-copy-btn" :class="{ copied }" @click="copyPrompt">
        {{ copied ? '✓ 已复制给 Agent' : '一键复制 Agent 部署提示词' }}
      </button>
    </div>
  </div>
</template>
