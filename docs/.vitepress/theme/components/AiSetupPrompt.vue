<script setup lang="ts">
import { computed, ref } from 'vue'

type Scenario = 'cd2_builtin' | 'cd2_emby' | 'local_pt' | 'migrate_mp_emby'

const scenarios: Record<Scenario, { label: string; desc: string }> = {
  cd2_builtin: {
    label: '115 + CloudDrive2 + 内置影视（推荐小白）',
    desc: '云盘自动归档刮削 → 实时增量 STRM（同步剧集根目录 tvshow.nfo/poster.jpg）→ 内置影视直连播放'
  },
  cd2_emby: {
    label: '115 + CloudDrive2 + Emby 双轨共存',
    desc: '保留现有 Emby 不动，MoviDock 作为归档 + STRM + 只读第二影视库，零改动媒体盘并复用 Emby 元数据'
  },
  migrate_mp_emby: {
    label: '从 MoviePilot + Emby 一键迁移到 MoviDock',
    desc: '复用 MoviePilot API 一键迁入 PT 站点与图标缓存，一键迁移 Emby 媒体库、元数据与海报'
  },
  local_pt: {
    label: '本地硬盘 + PT 保种（硬链接零占双倍空间）',
    desc: '下载目录硬链接整理到媒体库，不动原种文件，内置影视增量入库直连播放'
  }
}

const scenario = ref<Scenario>('cd2_builtin')
const movidockUrl = ref('http://192.168.100.2:8088')
const embyUrl = ref('http://192.168.100.2:8096')
const mpUrl = ref('http://192.168.100.2:3000')
const cd2Url = ref('http://192.168.100.2:19798')
const copied = ref(false)

const promptText = computed(() => {
  const lines = [
    `请帮我全程布置并核验我的 MoviDock（版本 v0.0.82+）。`,
    ``,
    `1. 先阅读 MoviDock 官方 AI 规范文档（不要凭记忆猜配置）：`,
    `   https://wiki.lblt.com/llms-full.txt`,
    ``,
    `2. 我的部署场景：${scenarios[scenario.value].label}`,
    `   目标说明：${scenarios[scenario.value].desc}`,
    ``,
    `3. 我的服务地址（涉及登录密码/API Key/115扫码时请暂停由我自己输入）：`,
    `   - MoviDock：${movidockUrl.value || 'http://192.168.100.2:8088'}`
  ]
  if (scenario.value !== 'local_pt') {
    lines.push(`   - CloudDrive2：${cd2Url.value || 'http://192.168.100.2:19798'}`)
  }
  if (scenario.value === 'cd2_emby' || scenario.value === 'migrate_mp_emby') {
    lines.push(`   - Emby：${embyUrl.value || 'http://192.168.100.2:8096'}`)
  }
  if (scenario.value === 'migrate_mp_emby') {
    lines.push(`   - MoviePilot：${mpUrl.value || 'http://192.168.100.2:3000'}`)
  }
  lines.push(
    ``,
    `4. 请按官方最佳实践分步执行（每次改配置前先向我确认，绝不删除原文件、绝不误开全量扫描或覆盖已有手动 NFO）：`,
    `   - 检查容器挂载路径（/media、/strm、/CloudNAS）与代理/TMDB 连通性；`,
    `   - 配置 115 授权 / CloudDrive2 / Emby 基础连接；`,
    `   - 按防呆最佳实践建好归档刮削、STRM（务必开启「实时更新元数据」与「优先同步来源旁挂元数据」）；`,
    `   - 配置内置影视库（或从 Emby 一键迁移）并验证新片入库、海报显示与 302/直连播放；`,
    `   - 如启用 MoviePilot 迁移，帮我一键迁入 PT 站点并核验图标与连通性；`,
    `   - 全部完成后输出一份清晰的验收清单。`
  )
  return lines.join('\n')
})

async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(promptText.value)
    copied.value = true
    setTimeout(() => {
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
      <h3 class="md-tool-title">一键生成「AI 全程代布置」指令</h3>
      <span class="md-tool-badge">支持 Antigravity / Claude / Cursor / OpenClaw</span>
    </div>

    <div class="md-tool-grid">
      <div class="md-field" style="grid-column: 1 / -1;">
        <label>选择你的搭建场景</label>
        <select v-model="scenario">
          <option v-for="(item, key) in scenarios" :key="key" :value="key">{{ item.label }}</option>
        </select>
      </div>
      <div class="md-field">
        <label>MoviDock 地址</label>
        <input v-model="movidockUrl" type="text" placeholder="http://192.168.100.2:8088" />
      </div>
      <div v-if="scenario !== 'local_pt'" class="md-field">
        <label>CloudDrive2 地址</label>
        <input v-model="cd2Url" type="text" placeholder="http://192.168.100.2:19798" />
      </div>
      <div v-if="scenario === 'cd2_emby' || scenario === 'migrate_mp_emby'" class="md-field">
        <label>Emby 地址</label>
        <input v-model="embyUrl" type="text" placeholder="http://192.168.100.2:8096" />
      </div>
      <div v-if="scenario === 'migrate_mp_emby'" class="md-field">
        <label>MoviePilot 地址</label>
        <input v-model="mpUrl" type="text" placeholder="http://192.168.100.2:3000" />
      </div>
    </div>

    <div class="md-code-wrap">
      <pre class="md-code-pre" style="white-space: pre-wrap; word-break: break-word;"><code>{{ promptText }}</code></pre>
    </div>

    <div class="md-tip-row">
      <span>把上方提示词直接发给你的 AI 助手，AI 会读取 <a href="/llms-full.txt" target="_blank">llms-full.txt</a> 全程照章配置。</span>
      <button type="button" class="md-copy-btn" :class="{ copied }" @click="copyPrompt">
        {{ copied ? '已复制 AI 布置指令' : '一键复制给 AI' }}
      </button>
    </div>
  </div>
</template>
