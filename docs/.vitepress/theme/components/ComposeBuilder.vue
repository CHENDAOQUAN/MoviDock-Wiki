<script setup lang="ts">
import { computed, ref } from 'vue'

type NasPreset = 'ugreen' | 'fnos' | 'synology' | 'unraid' | 'linux'

const presets: Record<NasPreset, { label: string; dataRoot: string; mediaRoot: string; cd2Root: string; puid: string; pgid: string }> = {
  ugreen: {
    label: '绿联 UGOS Pro',
    dataRoot: '/volume1/docker/movidock',
    mediaRoot: '/volume1/media',
    cd2Root: '/volume1/docker/clouddrive2/CloudNAS',
    puid: '1000',
    pgid: '1000'
  },
  fnos: {
    label: '飞牛 fnOS',
    dataRoot: '/vol1/1000/docker/movidock',
    mediaRoot: '/vol1/1000/media',
    cd2Root: '/vol1/1000/docker/clouddrive2/CloudNAS',
    puid: '1000',
    pgid: '1000'
  },
  synology: {
    label: '群晖 DSM',
    dataRoot: '/volume1/docker/movidock',
    mediaRoot: '/volume1/video',
    cd2Root: '/volume1/docker/clouddrive2/CloudNAS',
    puid: '1026',
    pgid: '100'
  },
  unraid: {
    label: 'Unraid',
    dataRoot: '/mnt/user/appdata/movidock',
    mediaRoot: '/mnt/user/media',
    cd2Root: '/mnt/disks/CloudNAS',
    puid: '99',
    pgid: '100'
  },
  linux: {
    label: '通用 Linux / 极空间',
    dataRoot: './movidock',
    mediaRoot: '/srv/media',
    cd2Root: '/srv/clouddrive2/CloudNAS',
    puid: '1000',
    pgid: '1000'
  }
}

const preset = ref<NasPreset>('ugreen')
const port = ref('8088')
const builtinPort = ref('8020')
const withCD2 = ref(true)
const withLocalMedia = ref(true)
const puid = ref(presets.ugreen.puid)
const pgid = ref(presets.ugreen.pgid)
const dataRoot = ref(presets.ugreen.dataRoot)
const mediaRoot = ref(presets.ugreen.mediaRoot)
const cd2Root = ref(presets.ugreen.cd2Root)
const copied = ref(false)

function applyPreset(next: NasPreset) {
  preset.value = next
  const p = presets[next]
  dataRoot.value = p.dataRoot
  mediaRoot.value = p.mediaRoot
  cd2Root.value = p.cd2Root
  puid.value = p.puid
  pgid.value = p.pgid
}

const composeYaml = computed(() => {
  const volumes = [
    `      - ${dataRoot.value}/data:/app/data`,
    `      - ${dataRoot.value}/config:/app/config`,
    `      - ${mediaRoot.value}/strm:/strm`
  ]
  if (withLocalMedia.value) {
    volumes.push(`      - ${mediaRoot.value}:/media`)
  }
  if (withCD2.value) {
    const prop = preset.value === 'fnos' ? 'rshared' : 'rslave'
    volumes.push(`      - ${cd2Root.value}:/CloudNAS:${prop}`)
  }
  return `services:
  movidock:
    image: chendaquan/movidock:latest
    pull_policy: always
    container_name: movidock
    restart: unless-stopped
    init: true
    network_mode: host
    environment:
      PORT: "${port.value || '8088'}"
      BUILTIN_MEDIA_PORT: "${builtinPort.value || '8020'}"
      TZ: Asia/Shanghai
      PUID: "${puid.value || '1000'}"
      PGID: "${pgid.value || '1000'}"
    volumes:
${volumes.join('\n')}`
})

async function copyYaml() {
  try {
    await navigator.clipboard.writeText(composeYaml.value)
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
      <h3 class="md-tool-title">交互式 Docker Compose 生成器</h3>
      <span class="md-tool-badge">适配 v0.0.94 · amd64 / arm64</span>
    </div>

    <div class="md-tool-grid">
      <div class="md-field">
        <label>NAS 系统预设</label>
        <select :value="preset" @change="applyPreset(($event.target as HTMLSelectElement).value as NasPreset)">
          <option v-for="(item, key) in presets" :key="key" :value="key">{{ item.label }}</option>
        </select>
      </div>
      <div class="md-field">
        <label>管理界面端口（PORT）</label>
        <input v-model="port" type="text" placeholder="8088" />
      </div>
      <div class="md-field">
        <label>内置影视直连端口（播放器用）</label>
        <input v-model="builtinPort" type="text" placeholder="8020" />
      </div>
      <div class="md-field">
        <label>PUID / PGID</label>
        <div style="display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px;">
          <input v-model="puid" type="text" placeholder="1000" />
          <input v-model="pgid" type="text" placeholder="1000" />
        </div>
      </div>
      <div class="md-field">
        <label>MoviDock 数据与 STRM 根目录</label>
        <input v-model="dataRoot" type="text" />
      </div>
      <div v-if="withLocalMedia" class="md-field">
        <label>宿主机本地媒体目录 → /media</label>
        <input v-model="mediaRoot" type="text" />
      </div>
      <div v-if="withCD2" class="md-field" style="grid-column: 1 / -1;">
        <label>CloudDrive2 挂载目录 → /CloudNAS:rslave</label>
        <input v-model="cd2Root" type="text" />
      </div>
    </div>

    <div class="md-checks">
      <label class="md-check">
        <input v-model="withCD2" type="checkbox" />
        <span>挂载 CloudDrive2（115 网盘推荐，自动加 <code>:rslave</code>）</span>
      </label>
      <label class="md-check">
        <input v-model="withLocalMedia" type="checkbox" />
        <span>挂载本地硬盘媒体目录（<code>/media</code>）</span>
      </label>
    </div>

    <div class="md-code-wrap">
      <pre class="md-code-pre"><code>{{ composeYaml }}</code></pre>
    </div>

    <div class="md-tip-row">
      <span>保存为 <code>compose.yaml</code> 后执行 <code>docker compose up -d</code>，访问 <code>http://NAS_IP:{{ port || '8088' }}</code></span>
      <button type="button" class="md-copy-btn" :class="{ copied }" @click="copyYaml">
        {{ copied ? '已复制 compose.yaml' : '一键复制 compose.yaml' }}
      </button>
    </div>
  </div>
</template>
