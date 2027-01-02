<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

type ShowcaseTabId = 'builtin' | 'archive' | 'strm' | 'ptsites'
type NasPresetId = 'generic' | 'ugreen' | 'fnos' | 'synology'
type BuiltinModeId = 'readonly' | 'standalone'
type PosterGenreId = 'all' | 'drama' | 'scifi' | 'anime'

interface PosterItem {
  rank: number
  title: string
  year: string
  rating: string
  quality: string
  codec: string
  bitrate: string
  category: string
  genre: Exclude<PosterGenreId, 'all'>
  poster: string
}

const activeTab = ref<ShowcaseTabId>('builtin')
const activeNas = ref<NasPresetId>('generic')
const builtinMode = ref<BuiltinModeId>('readonly')
const activeGenre = ref<PosterGenreId>('all')
const selectedPoster = ref<PosterItem | null>(null)
const copied = ref(false)
const heroSpot = ref({ x: 50, y: 32 })
const wordmarkActive = ref(false)
const wordmarkPos = ref({ x: 50, y: 50, hue: 255 })

function handleWordmarkMove(e: MouseEvent) {
  const el = e.currentTarget as HTMLElement | null
  if (!el) return
  const rect = el.getBoundingClientRect()
  const px = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
  const py = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100))
  // Smoothly sweep hue across violet (255) -> magenta (325) -> cyan (195) as pointer glides across
  const hue = Math.round(210 + (px / 100) * 165) % 360
  wordmarkActive.value = true
  wordmarkPos.value = { x: Number(px.toFixed(1)), y: Number(py.toFixed(1)), hue }
}

function handleWordmarkLeave() {
  wordmarkActive.value = false
}

const showcaseTabs: Array<{
  id: ShowcaseTabId
  label: string
  badge: string
  desc: string
}> = [
  {
    id: 'builtin',
    label: '内置影视库',
    badge: '8020 直连',
    desc: 'SQLite WAL 驱动，15 万+ 分集秒开；宽屏自适应海报墙，点击任意影片可预览云端 FFprobe 与 302 直链信息。'
  },
  {
    id: 'archive',
    label: '智能归档刮削',
    badge: '3 步向导',
    desc: '115 / CloudDrive2 / 本地保种一键场景预设，TMDB + NFO 智能二级分类与洗版保护。'
  },
  {
    id: 'strm',
    label: 'STRM 实时增量',
    badge: '< 200ms',
    desc: '监听 115 生活事件与 CD2 Webhook 秒级增量生成，自动同步剧集根目录海报与 NFO，配合云端 FFprobe 零风控。'
  },
  {
    id: 'ptsites',
    label: 'PT 站点管理',
    badge: '批量迁移',
    desc: '支持 Cookie 与 API 双鉴权管理、流量统计、自动签到，并支持从已有站点工具两步预览导入凭证与原站图标。'
  }
]

const posterGenres: Array<{ id: PosterGenreId; label: string }> = [
  { id: 'all', label: '豆瓣 Top 250' },
  { id: 'drama', label: '经典剧情' },
  { id: 'scifi', label: '科幻 / 悬疑' },
  { id: 'anime', label: '高分动画' }
]

const posterItems: PosterItem[] = [
  { rank: 1, title: '肖申克的救赎', year: '1994', rating: '9.7', quality: '4K HDR', codec: 'HEVC 10bit · DTS-HD MA', bitrate: '64.2 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top01.jpg' },
  { rank: 2, title: '霸王别姬', year: '1993', rating: '9.6', quality: '4K Remux', codec: 'HEVC 10bit · LPCM 2.0', bitrate: '72.8 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top02.jpg' },
  { rank: 3, title: '泰坦尼克号', year: '1997', rating: '9.5', quality: '4K DV', codec: 'Dolby Vision · TrueHD Atmos', bitrate: '78.4 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top03.jpg' },
  { rank: 4, title: '阿甘正传', year: '1994', rating: '9.5', quality: '4K DV', codec: 'Dolby Vision · Atmos 7.1', bitrate: '68.1 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top04.jpg' },
  { rank: 5, title: '千与千寻', year: '2001', rating: '9.4', quality: '4K Remux', codec: 'HEVC 10bit · DTS-HD 5.1', bitrate: '52.6 Mbps', category: '动画', genre: 'anime', poster: '/posters/top05.jpg' },
  { rank: 6, title: '星际穿越', year: '2014', rating: '9.4', quality: '4K IMAX', codec: 'HDR10 IMAX · DTS-HD MA', bitrate: '84.5 Mbps', category: '科幻', genre: 'scifi', poster: '/posters/top06.jpg' },
  { rank: 7, title: '美丽人生', year: '1997', rating: '9.5', quality: '4K HDR', codec: 'HEVC 10bit · DTS-HD 5.1', bitrate: '54.9 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top07.jpg' },
  { rank: 8, title: '这个杀手不太冷', year: '1994', rating: '9.4', quality: '4K Remux', codec: 'Dolby Vision · TrueHD Atmos', bitrate: '76.3 Mbps', category: '犯罪', genre: 'scifi', poster: '/posters/top08.jpg' },
  { rank: 9, title: '盗梦空间', year: '2010', rating: '9.4', quality: '4K DV', codec: 'HDR10 · DTS-HD MA 5.1', bitrate: '71.2 Mbps', category: '科幻', genre: 'scifi', poster: '/posters/top09.jpg' },
  { rank: 10, title: '楚门的世界', year: '1998', rating: '9.4', quality: '4K HDR', codec: 'Dolby Vision · Atmos', bitrate: '66.4 Mbps', category: '科幻', genre: 'scifi', poster: '/posters/top10.jpg' },
  { rank: 11, title: '辛德勒的名单', year: '1993', rating: '9.5', quality: '4K Remux', codec: 'Dolby Vision · Atmos', bitrate: '74.0 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top11.jpg' },
  { rank: 12, title: '忠犬八公的故事', year: '2009', rating: '9.4', quality: '4K HDR', codec: 'HEVC 10bit · DTS-HD 5.1', bitrate: '48.7 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top12.jpg' },
  { rank: 13, title: '海上钢琴师', year: '1998', rating: '9.3', quality: '4K Remux', codec: 'HEVC 10bit · TrueHD 5.1', bitrate: '69.5 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top13.jpg' },
  { rank: 14, title: '疯狂动物城', year: '2016', rating: '9.3', quality: '4K DV', codec: 'HDR10 · TrueHD Atmos', bitrate: '58.3 Mbps', category: '动画', genre: 'anime', poster: '/posters/top14.jpg' },
  { rank: 15, title: '三傻大闹宝莱坞', year: '2009', rating: '9.2', quality: '4K HDR', codec: 'HEVC 10bit · DTS-HD 5.1', bitrate: '49.8 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top15.jpg' },
  { rank: 16, title: '机器人总动员', year: '2008', rating: '9.3', quality: '4K DV', codec: 'Dolby Vision · Atmos', bitrate: '61.2 Mbps', category: '动画', genre: 'anime', poster: '/posters/top16.jpg' },
  { rank: 17, title: '放牛班的春天', year: '2004', rating: '9.3', quality: '4K HDR', codec: 'HEVC 10bit · DTS-HD 5.1', bitrate: '46.5 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top17.jpg' },
  { rank: 18, title: '控方证人', year: '1957', rating: '9.6', quality: '4K Remux', codec: 'HEVC 10bit · LPCM Mono', bitrate: '53.4 Mbps', category: '悬疑', genre: 'scifi', poster: '/posters/top18.jpg' },
  { rank: 19, title: '无间道', year: '2002', rating: '9.3', quality: '4K Remux', codec: 'HEVC 10bit · DTS-HD 粤/国', bitrate: '70.6 Mbps', category: '悬疑', genre: 'scifi', poster: '/posters/top19.jpg' },
  { rank: 20, title: '寻梦环游记', year: '2017', rating: '9.1', quality: '4K DV', codec: 'Dolby Vision · Atmos', bitrate: '59.7 Mbps', category: '动画', genre: 'anime', poster: '/posters/top20.jpg' },
  { rank: 21, title: '大话西游之大圣娶亲', year: '1995', rating: '9.2', quality: '4K Remux', codec: 'HEVC 10bit · DTS-HD 粤/国', bitrate: '64.8 Mbps', category: '奇幻', genre: 'drama', poster: '/posters/top21.jpg' },
  { rank: 22, title: '熔炉', year: '2011', rating: '9.3', quality: '4K HDR', codec: 'HEVC 10bit · DTS-HD 5.1', bitrate: '51.4 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top22.jpg' },
  { rank: 23, title: '触不可及', year: '2011', rating: '9.3', quality: '4K HDR', codec: 'HEVC 10bit · DTS-HD 5.1', bitrate: '56.2 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top23.jpg' },
  { rank: 24, title: '教父', year: '1972', rating: '9.3', quality: '4K DV', codec: 'Dolby Vision · TrueHD 5.1', bitrate: '81.6 Mbps', category: '犯罪', genre: 'scifi', poster: '/posters/top24.jpg' },
  { rank: 25, title: '哈利·波特与魔法石', year: '2001', rating: '9.2', quality: '4K DV', codec: 'Dolby Vision · DTS:X', bitrate: '74.3 Mbps', category: '奇幻', genre: 'scifi', poster: '/posters/top25.jpg' },
  { rank: 26, title: '末代皇帝', year: '1987', rating: '9.3', quality: '4K Remux', codec: 'HEVC 10bit · DTS-HD MA', bitrate: '78.9 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top26.jpg' },
  { rank: 27, title: '当幸福来敲门', year: '2006', rating: '9.1', quality: '4K HDR', codec: 'HEVC 10bit · TrueHD Atmos', bitrate: '58.6 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top27.jpg' },
  { rank: 28, title: '龙猫', year: '1988', rating: '9.2', quality: '4K Remux', codec: 'HEVC 10bit · DTS-HD 5.1', bitrate: '53.1 Mbps', category: '动画', genre: 'anime', poster: '/posters/top28.jpg' },
  { rank: 29, title: '活着', year: '1994', rating: '9.3', quality: '4K HDR', codec: 'HEVC 10bit · LPCM 2.0', bitrate: '49.2 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top29.jpg' },
  { rank: 30, title: '怦然心动', year: '2010', rating: '9.1', quality: '4K HDR', codec: 'HEVC 10bit · DTS-HD 5.1', bitrate: '52.0 Mbps', category: '剧情', genre: 'drama', poster: '/posters/top30.jpg' }
]

const filteredPosters = computed(() =>
  activeGenre.value === 'all'
    ? posterItems
    : posterItems.filter((item) => item.genre === activeGenre.value)
)

// Deterministic SSR-safe initial permutations of all 30 posters (re-shuffled randomly on client mount)
function seededPermute(items: PosterItem[], step: number, offset: number): PosterItem[] {
  const n = items.length
  const out: PosterItem[] = []
  for (let i = 0; i < n; i++) {
    out.push(items[(offset + i * step) % n])
  }
  return out
}

function fisherYates(items: PosterItem[]): PosterItem[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

// Each row holds ALL 30 posters (~5,400px per twin group -> zero gaps even on 5K 32:9 ultrawide!)
const ambientRowA = ref<PosterItem[]>(seededPermute(posterItems, 7, 0))
const ambientRowB = ref<PosterItem[]>(seededPermute(posterItems, 11, 5))
const ambientRowC = ref<PosterItem[]>(seededPermute(posterItems, 13, 12))
const ambientRowD = ref<PosterItem[]>(seededPermute(posterItems, 17, 3))

onMounted(() => {
  ambientRowA.value = fisherYates(posterItems)
  ambientRowB.value = fisherYates(posterItems)
  ambientRowC.value = fisherYates(posterItems)
  ambientRowD.value = fisherYates(posterItems)
})

const strmEvents = [
  {
    time: '20:41:08',
    source: '115 生活事件',
    file: '/华语剧集/星际远航 (2025)/Season 1/S01E16.2160p.DV.mkv',
    output: 'S01E16.strm + tvshow.nfo + poster.jpg · 剧集根目录同步完成',
    latency: '142 ms'
  },
  {
    time: '20:41:09',
    source: 'CD2 Webhook',
    file: '/国漫/苍穹之下 (2025)/Season 2/S02E24.4K.HDR.mkv',
    output: 'S02E24.strm · 云端 FFprobe 共享命中 · 0 网盘拉流',
    latency: '96 ms'
  },
  {
    time: '20:41:10',
    source: '内置影视回刷',
    file: 'POST /builtin-media/incremental-refresh',
    output: '单剧集定向刷新完成 · 0 全量扫盘 · 海报墙秒显',
    latency: '38 ms'
  }
]

const ptDemoSites = [
  {
    name: 'M-Team',
    domain: 'kp.m-team.cc',
    upload: '86.4 TiB',
    download: '1.92 TiB',
    ratio: '45.00',
    auth: 'API · 直连',
    accent: '#8b5cf6'
  },
  {
    name: 'Audiences',
    domain: 'audiences.me',
    upload: '54.2 TiB',
    download: '640 GiB',
    ratio: '86.72',
    auth: 'Cookie · 直连',
    accent: '#06b6d4'
  },
  {
    name: 'HHClub',
    domain: 'hhanclub.net',
    upload: '39.8 TiB',
    download: '512 GiB',
    ratio: '79.60',
    auth: 'Cookie · 代理',
    accent: '#10b981'
  },
  {
    name: 'OpenCD',
    domain: 'open.cd',
    upload: '18.5 TiB',
    download: '420 GiB',
    ratio: '45.10',
    auth: 'Cookie · 直连',
    accent: '#f59e0b'
  }
]

const pipelineStages = [
  {
    num: '01',
    title: '入库来源',
    tag: '115 / CD2 / PT',
    desc: '115 秒传转存、PT 订阅自动下载上传，或本地硬盘无损硬链接保种。'
  },
  {
    num: '02',
    title: '智能归档刮削',
    tag: 'TMDB + NFO',
    desc: '实时事件触发识别，按二级分类精准命名整理，内置洗版权重安全护栏。'
  },
  {
    num: '03',
    title: '实时增量 STRM',
    tag: '0 全量扫盘',
    desc: '只处理变动子目录秒生 .strm，自动同步剧集根目录海报并拉取云端 FFprobe。'
  },
  {
    num: '04',
    title: '内置影视 / Emby',
    tag: 'SQLite WAL',
    desc: '侧车落地自动回刷封面简介，支持 Emby 只读第二库或 8020 独立完整引擎。'
  },
  {
    num: '05',
    title: '302 满速秒播',
    tag: '4K HDR / DV',
    desc: 'Infuse / VidHub / SenPlayer / Hills / Yamby 直连 8020 端口，零转码满速起播。'
  }
]

const marqueeRow1 = [
  'Infuse',
  'VidHub',
  'SenPlayer',
  'Hills',
  'Yamby',
  'Emby',
  'Apple TV 4K',
  '4K HDR / DV',
  'TMDB',
  'Telegram Bot',
  '企业微信远控',
  'OpenSubtitles'
]

const marqueeRow2 = [
  '115 网盘',
  'CloudDrive2',
  '302 满速直链',
  '云端 FFprobe 加速',
  'qBittorrent',
  '绿联 UGOS Pro',
  '飞牛 fnOS',
  '群晖 DSM',
  '极空间 ZOS',
  'Unraid',
  'Docker amd64 / arm64',
  'SQLite WAL'
]

const nasPresets: Array<{ id: NasPresetId; label: string; badge: string; yaml: string }> = [
  {
    id: 'generic',
    label: '通用 Docker',
    badge: 'amd64 / arm64',
    yaml: `services:
  movidock:
    image: chendaquan/movidock:latest
    pull_policy: always
    container_name: movidock
    restart: unless-stopped
    init: true
    network_mode: host
    environment:
      PORT: "8088"
      TZ: Asia/Shanghai
      PUID: "1000"
      PGID: "1000"
    volumes:
      - ./data:/app/data
      - ./config:/app/config
      - ./strm:/strm
      # - /mnt/media:/media
      # - /mnt/CloudNAS:/CloudNAS:rslave`
  },
  {
    id: 'ugreen',
    label: '绿联 UGOS Pro',
    badge: '推荐挂载',
    yaml: `services:
  movidock:
    image: chendaquan/movidock:latest
    pull_policy: always
    container_name: movidock
    restart: unless-stopped
    init: true
    network_mode: host
    environment:
      PORT: "8088"
      TZ: Asia/Shanghai
      PUID: "1000"
      PGID: "1000"
    volumes:
      - /volume1/docker/movidock/data:/app/data
      - /volume1/docker/movidock/config:/app/config
      - /volume1/media/strm:/strm
      - /volume1/docker/clouddrive2/CloudNAS:/CloudNAS:rslave`
  },
  {
    id: 'fnos',
    label: '飞牛 fnOS',
    badge: '/vol1/1000',
    yaml: `services:
  movidock:
    image: chendaquan/movidock:latest
    pull_policy: always
    container_name: movidock
    restart: unless-stopped
    init: true
    network_mode: host
    environment:
      PORT: "8088"
      TZ: Asia/Shanghai
      PUID: "1000"
      PGID: "1000"
    volumes:
      - /vol1/1000/docker/movidock/data:/app/data
      - /vol1/1000/docker/movidock/config:/app/config
      - /vol1/1000/media/strm:/strm
      - /vol1/1000/docker/clouddrive2/CloudNAS:/CloudNAS:rshared`
  },
  {
    id: 'synology',
    label: '群晖 DSM',
    badge: 'PUID 1026',
    yaml: `services:
  movidock:
    image: chendaquan/movidock:latest
    pull_policy: always
    container_name: movidock
    restart: unless-stopped
    init: true
    network_mode: host
    environment:
      PORT: "8088"
      TZ: Asia/Shanghai
      PUID: "1026"
      PGID: "100"
    volumes:
      - /volume1/docker/movidock/data:/app/data
      - /volume1/docker/movidock/config:/app/config
      - /volume1/video/strm:/strm
      - /volume1/docker/clouddrive2/CloudNAS:/CloudNAS:rslave`
  }
]

const currentPreset = computed(
  () => nasPresets.find((p) => p.id === activeNas.value) ?? nasPresets[0]
)

async function copyYaml() {
  try {
    await navigator.clipboard.writeText(currentPreset.value.yaml)
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    copied.value = false
  }
}

function handleHeroMove(e: MouseEvent) {
  const el = e.currentTarget as HTMLElement | null
  if (!el) return
  const rect = el.getBoundingClientRect()
  heroSpot.value = {
    x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
    y: Math.round(((e.clientY - rect.top) / rect.height) * 100)
  }
}

function handleCardSpotlight(e: MouseEvent) {
  const el = e.currentTarget as HTMLElement | null
  if (!el) return
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
  el.style.setProperty('--my', `${e.clientY - rect.top}px`)
}
</script>

<template>
  <div class="md-landing">
    <!-- Full-Bleed 100vw Atmospheric Backdrop (Zero dead edges on 2K/4K/21:9 Ultrawide) -->
    <div class="md-backdrop" aria-hidden="true">
      <div class="md-aurora md-aurora-1"></div>
      <div class="md-aurora md-aurora-2"></div>
      <div class="md-aurora md-aurora-3"></div>
      <div class="md-aurora md-aurora-4"></div>
      <div class="md-grid-layer"></div>
      <div class="md-stars-layer"></div>
    </div>

    <!-- SECTION 1: FULL-BLEED PANORAMIC CINEMA HERO -->
    <section
      class="md-hero"
      :style="{ '--hx': heroSpot.x + '%', '--hy': heroSpot.y + '%' }"
      @mousemove="handleHeroMove"
    >
      <!-- Full-bleed seamless 30-poster randomized cinema rows (zero gaps even on 5K ultrawide!) -->
      <div class="md-hero-cinema-bg" aria-hidden="true">
        <div class="md-cinema-strip strip-a">
          <div class="md-cinema-group">
            <img v-for="p in ambientRowA" :key="'ha1-' + p.rank" :src="p.poster" alt="" loading="eager" />
          </div>
          <div class="md-cinema-group" aria-hidden="true">
            <img v-for="p in ambientRowA" :key="'ha2-' + p.rank" :src="p.poster" alt="" loading="eager" />
          </div>
        </div>
        <div class="md-cinema-strip strip-b">
          <div class="md-cinema-group">
            <img v-for="p in ambientRowB" :key="'hb1-' + p.rank" :src="p.poster" alt="" loading="eager" />
          </div>
          <div class="md-cinema-group" aria-hidden="true">
            <img v-for="p in ambientRowB" :key="'hb2-' + p.rank" :src="p.poster" alt="" loading="eager" />
          </div>
        </div>
        <div class="md-cinema-strip strip-c">
          <div class="md-cinema-group">
            <img v-for="p in ambientRowC" :key="'hc1-' + p.rank" :src="p.poster" alt="" loading="eager" />
          </div>
          <div class="md-cinema-group" aria-hidden="true">
            <img v-for="p in ambientRowC" :key="'hc2-' + p.rank" :src="p.poster" alt="" loading="eager" />
          </div>
        </div>
        <div class="md-cinema-strip strip-d">
          <div class="md-cinema-group">
            <img v-for="p in ambientRowD" :key="'hd1-' + p.rank" :src="p.poster" alt="" loading="eager" />
          </div>
          <div class="md-cinema-group" aria-hidden="true">
            <img v-for="p in ambientRowD" :key="'hd2-' + p.rank" :src="p.poster" alt="" loading="eager" />
          </div>
        </div>
        <div class="md-cinema-vignette"></div>
      </div>

      <div class="md-hero-spotlight" aria-hidden="true"></div>

      <div class="md-container md-hero-inner">
        <a href="/changelog" class="md-pill-badge">
          <span class="md-pill-dot"></span>
          <span class="md-pill-tag">v0.1.11 正式发布</span>
          <span class="md-pill-text">光鸭云盘本地 NFO/海报刮削与零流量 MediaInfo · TG/微信/AI 三端光鸭分享转存 · 115+光鸭双网盘隔离与多版本辨识 · 网页播放精准错误透传</span>
          <svg class="md-pill-arrow" viewBox="0 0 16 16" fill="none">
            <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </a>

        <div class="md-hero-brand-row">
          <div class="md-logo-halo">
            <img src="/logo.svg" alt="MoviDock Logo" class="md-hero-logo" />
          </div>
        </div>

        <h1 class="md-hero-title">
          <span
            class="md-hero-wordmark"
            :class="{ 'is-hovered': wordmarkActive }"
            :style="{
              '--wx': wordmarkPos.x + '%',
              '--wy': wordmarkPos.y + '%',
              '--whue': wordmarkPos.hue
            }"
            @mouseenter="handleWordmarkMove"
            @mousemove="handleWordmarkMove"
            @mouseleave="handleWordmarkLeave"
          >MoviDock</span>
          <span class="md-hero-headline">下一代全栈 NAS 影视自动化与内置媒体平台</span>
        </h1>

        <p class="md-hero-subtitle">
          Go 单二进制轻量驱动 · 一站打通 <strong>115 / CloudDrive2 归档刮削</strong>、<strong>实时增量 STRM</strong>、<strong>百万级内置影视库</strong>、<strong>会员多号池云传</strong>与 <strong>PT 站点管理</strong>，让每一台宽屏与客厅大屏真正 4K 秒开。
        </p>

        <div class="md-hero-actions">
          <a href="/guide/docker-install" class="md-btn md-btn-primary">
            <svg viewBox="0 0 20 20" fill="none" class="md-btn-icon">
              <path d="M10 3.5V12.5M10 12.5L6.5 9M10 12.5L13.5 9M4 15.5H16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <span>30 秒部署 Docker</span>
          </a>
          <a href="/guide/ai-deploy" class="md-btn md-btn-glass">
            <span>AI Agent 一键部署</span>
            <svg viewBox="0 0 16 16" fill="none" class="md-btn-icon-sm">
              <path d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </a>
          <a href="/guide/getting-started" class="md-btn md-btn-subtle">
            <span>全模块百科 Wiki</span>
          </a>
          <a href="https://github.com/CHENDAOQUAN/MoviDock" target="_blank" rel="noopener" class="md-btn md-btn-subtle">
            <svg viewBox="0 0 24 24" fill="currentColor" class="md-btn-icon">
              <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.36 1.12 2.94.86.09-.67.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.72 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.63 1.03 2.75 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.27 10.27 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z" />
            </svg>
            <span>GitHub</span>
          </a>
          <a href="https://t.me/MovidockChat" target="_blank" rel="noopener" class="md-btn md-btn-subtle">
            <svg viewBox="0 0 24 24" fill="currentColor" class="md-btn-icon">
              <path d="M21.9 4.6c.2-.9-.6-1.6-1.5-1.3L2.8 10.1c-1 .4-.9 1.8.1 2.1l4.4 1.4 10.2-6.4c.5-.3.9.1.5.5l-8.3 7.5-.3 4.4c.4 0 .7-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l2.9-15z" />
            </svg>
            <span>Telegram 交流群</span>
          </a>
        </div>

        <!-- Fluid Adaptive Metric Ribbon -->
        <div class="md-metrics-bar">
          <div class="md-metric">
            <span class="md-metric-val">Go 单二进制</span>
            <span class="md-metric-label">极低内存 · 零依赖</span>
          </div>
          <div class="md-metric-sep"></div>
          <div class="md-metric">
            <span class="md-metric-val">15 万+ 分集</span>
            <span class="md-metric-label">SQLite WAL 秒级响应</span>
          </div>
          <div class="md-metric-sep"></div>
          <div class="md-metric">
            <span class="md-metric-val">8020 独立端口</span>
            <span class="md-metric-label">Emby 协议直连</span>
          </div>
          <div class="md-metric-sep"></div>
          <div class="md-metric">
            <span class="md-metric-val">302 满速直链</span>
            <span class="md-metric-label">4K 原盘零转码秒播</span>
          </div>
          <div class="md-metric-sep"></div>
          <div class="md-metric">
            <span class="md-metric-val">云端 FFprobe</span>
            <span class="md-metric-label">26 万+ 指纹零风控</span>
          </div>
          <div class="md-metric-sep"></div>
          <div class="md-metric">
            <span class="md-metric-val">amd64 / arm64</span>
            <span class="md-metric-label">全系 NAS 即拉即用</span>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 2: ULTRAWIDE INTERACTIVE PRODUCT SHOWCASE STAGE -->
    <section class="md-showcase-section">
      <div class="md-container">
        <div class="md-showcase-tabs" role="tablist" aria-label="MoviDock 核心界面演示">
          <button
            v-for="tab in showcaseTabs"
            :key="tab.id"
            type="button"
            role="tab"
            :aria-selected="activeTab === tab.id"
            class="md-tab-btn"
            :class="{ active: activeTab === tab.id }"
            @click="activeTab = tab.id; selectedPoster = null"
          >
            <span class="md-tab-label">{{ tab.label }}</span>
            <span class="md-tab-badge">{{ tab.badge }}</span>
          </button>
        </div>

        <div class="md-stage-wrap">
          <div class="md-stage-glow" aria-hidden="true"></div>
          <div class="md-window-border-beam">
            <div class="md-window">
              <!-- Window Top Bar -->
              <div class="md-window-chrome">
                <div class="md-window-dots">
                  <span class="dot red"></span>
                  <span class="dot yellow"></span>
                  <span class="dot green"></span>
                </div>
                <div class="md-window-url">
                  <span class="md-live-dot"></span>
                  <span>MoviDock Control Center · v0.1.11</span>
                </div>
                <div class="md-window-status">
                  <span class="md-stat-chip">RAM 118 MB</span>
                  <span class="md-stat-chip cyan">8020 在线</span>
                  <span class="md-stat-chip emerald">FFprobe 云加速</span>
                </div>
              </div>

              <!-- Window Body: Sidebar + Adaptive Widescreen Canvas -->
              <div class="md-window-body">
                <aside class="md-mock-sidebar" aria-hidden="true">
                  <div class="md-mock-brand">
                    <img src="/logo.svg" alt="" class="md-mock-logo" />
                    <span>MoviDock</span>
                  </div>
                  <div class="md-mock-nav-group">影视与播放</div>
                  <div class="md-mock-nav-item" :class="{ active: activeTab === 'builtin' }" @click="activeTab = 'builtin'; selectedPoster = null">
                    <span class="nav-dot"></span>内置媒体
                  </div>
                  <div class="md-mock-nav-group">归档与串流</div>
                  <div class="md-mock-nav-item" :class="{ active: activeTab === 'archive' }" @click="activeTab = 'archive'; selectedPoster = null">
                    <span class="nav-dot"></span>归档刮削
                  </div>
                  <div class="md-mock-nav-item" :class="{ active: activeTab === 'strm' }" @click="activeTab = 'strm'; selectedPoster = null">
                    <span class="nav-dot"></span>串流生成
                  </div>
                  <div class="md-mock-nav-group">扩展与维护</div>
                  <div class="md-mock-nav-item" :class="{ active: activeTab === 'ptsites' }" @click="activeTab = 'ptsites'; selectedPoster = null">
                    <span class="nav-dot"></span>站点管理
                  </div>
                  <div class="md-mock-sidebar-foot">
                    <span class="md-tg-mini">SQLite WAL · OK</span>
                  </div>
                </aside>

                <div class="md-mock-canvas">
                  <!-- TAB 1: BUILTIN MEDIA (Adaptive Ultrawide Scrollable Poster Wall + Click Quick-Preview) -->
                  <div v-if="activeTab === 'builtin'" class="md-canvas-pane">
                    <div class="md-pane-head">
                      <div>
                        <div class="md-pane-eyebrow">BUILTIN MEDIA ENGINE · PORT 8020</div>
                        <h3 class="md-pane-title">内置影视海报墙 · 豆瓣 Top 250 精选预览</h3>
                      </div>
                      <div class="md-pane-pills">
                        <span class="md-chip purple">152,304 集已索引</span>
                        <span class="md-chip green">只读 0 写入</span>
                      </div>
                    </div>

                    <div class="md-poster-toolbar">
                      <div class="md-genre-pills" role="group" aria-label="海报分类筛选">
                        <button
                          v-for="g in posterGenres"
                          :key="g.id"
                          type="button"
                          class="md-genre-btn"
                          :class="{ active: activeGenre === g.id }"
                          @click="activeGenre = g.id; selectedPoster = null"
                        >
                          {{ g.label }}
                        </button>
                      </div>
                      <span class="md-scroll-hint">↕ 支持向下滑动 · 点击海报查看 302 流详情（共 {{ filteredPosters.length }} 部）</span>
                    </div>

                    <div class="md-poster-wall-wrap">
                      <div class="md-poster-scroll">
                        <div class="md-poster-grid">
                          <div
                            v-for="item in filteredPosters"
                            :key="item.rank"
                            class="md-poster-card"
                            :class="{ selected: selectedPoster?.rank === item.rank }"
                            @click="selectedPoster = item"
                          >
                            <div class="md-poster-art">
                              <img :src="item.poster" :alt="item.title" class="md-poster-img" loading="lazy" />
                              <div class="md-poster-scrim"></div>
                              <div class="md-poster-top">
                                <span class="md-poster-rating">★ {{ item.rating }}</span>
                                <span class="md-poster-rank">#{{ item.rank }}</span>
                              </div>
                              <div class="md-poster-play">
                                <svg viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14Z" />
                                </svg>
                              </div>
                              <div class="md-poster-bottom">
                                <span class="md-poster-quality">{{ item.quality }}</span>
                                <span class="md-poster-cat">{{ item.category }}</span>
                              </div>
                            </div>
                            <div class="md-poster-meta">
                              <div class="md-poster-name" :title="item.title">{{ item.title }}</div>
                              <div class="md-poster-year">{{ item.year }} · 302 直链</div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div class="md-poster-fade" aria-hidden="true"></div>

                      <!-- Interactive Quick-Preview Glass Overlay when user clicks any poster -->
                      <div v-if="selectedPoster" class="md-poster-drawer" role="dialog" aria-label="影片 302 播放参数预览">
                        <img :src="selectedPoster.poster" :alt="selectedPoster.title" class="md-drawer-img" />
                        <div class="md-drawer-info">
                          <div class="md-drawer-top">
                            <span class="md-chip purple">豆瓣 Top #{{ selectedPoster.rank }}</span>
                            <span class="md-chip cyan">{{ selectedPoster.quality }}</span>
                            <span class="md-chip green">302 直链命中 · 18 ms</span>
                            <button type="button" class="md-drawer-close" @click="selectedPoster = null">✕ 关闭</button>
                          </div>
                          <h4>{{ selectedPoster.title }} <small>({{ selectedPoster.year }})</small></h4>
                          <div class="md-drawer-specs">
                            <div><span>豆瓣评分</span><strong>★ {{ selectedPoster.rating }}</strong></div>
                            <div><span>云端 FFprobe 音视频流</span><strong>{{ selectedPoster.codec }}</strong></div>
                            <div><span>平均码率</span><strong>{{ selectedPoster.bitrate }}</strong></div>
                            <div><span>传输模式</span><strong>115 / CD2 302 直链 · 0 转码</strong></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="md-client-strip">
                      <span class="md-client-label">开箱直连客户端</span>
                      <span class="md-client-pill">Infuse</span>
                      <span class="md-client-pill">VidHub</span>
                      <span class="md-client-pill">SenPlayer</span>
                      <span class="md-client-pill">Hills</span>
                      <span class="md-client-pill">Yamby</span>
                      <span class="md-client-pill">Emby App</span>
                    </div>
                  </div>

                  <!-- TAB 2: ARCHIVE & SCRAPE -->
                  <div v-else-if="activeTab === 'archive'" class="md-canvas-pane">
                    <div class="md-pane-head">
                      <div>
                        <div class="md-pane-eyebrow">SMART ARCHIVE · 3-STEP WIZARD</div>
                        <h3 class="md-pane-title">归档刮削与自动二级分类</h3>
                      </div>
                      <div class="md-pane-pills">
                        <span class="md-chip purple">115 + CD2 推荐场景</span>
                        <span class="md-chip green">洗版权重保护开启</span>
                      </div>
                    </div>

                    <div class="md-archive-presets">
                      <div class="md-preset-mini active">
                        <div class="md-preset-mini-top">
                          <strong>115 + CD2 网盘整理</strong>
                          <span class="md-mini-badge">推荐</span>
                        </div>
                        <p>云端移动 · 自动清理空目录 · 保留原资料 · 自动联动 STRM</p>
                      </div>
                      <div class="md-preset-mini">
                        <div class="md-preset-mini-top">
                          <strong>本地硬盘 / PT 保种</strong>
                          <span class="md-mini-badge slate">硬链接</span>
                        </div>
                        <p>硬链接不占双倍空间 · 实时监控本地盘 · 绝不动原文件</p>
                      </div>
                      <div class="md-preset-mini">
                        <div class="md-preset-mini-top">
                          <strong>115 直连整理</strong>
                          <span class="md-mini-badge cyan">免 CD2</span>
                        </div>
                        <p>115 生活事件实时发现 + 定时兜底 · 独立直链签名 STRM</p>
                      </div>
                    </div>

                    <div class="md-flow-preview">
                      <div class="md-flow-box">
                        <span class="md-flow-tag">待整理来源</span>
                        <code>/CloudNAS/115/待整理/Star.Voyage.S01E16.2160p.DV.H265.mkv</code>
                      </div>
                      <div class="md-flow-arrow">→ TMDB + 随附 NFO 精准识别 →</div>
                      <div class="md-flow-box success">
                        <span class="md-flow-tag green">二级分类落库</span>
                        <code>/CloudNAS/115/影视库/科幻剧集/星际远航 (2025)/Season 1/星际远航 - S01E16.mkv</code>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 3: STRM REALTIME -->
                  <div v-else-if="activeTab === 'strm'" class="md-canvas-pane">
                    <div class="md-pane-head">
                      <div>
                        <div class="md-pane-eyebrow">INCREMENTAL STRM ENGINE · REALTIME</div>
                        <h3 class="md-pane-title">115 生活事件 + CD2 Webhook 精准增量</h3>
                      </div>
                      <div class="md-pane-pills">
                        <span class="md-chip cyan">0 全量扫盘</span>
                        <span class="md-chip green">根目录海报 &amp; NFO 同步</span>
                      </div>
                    </div>

                    <div class="md-event-stream">
                      <div v-for="ev in strmEvents" :key="ev.time + ev.source" class="md-event-row">
                        <div class="md-event-meta">
                          <span class="md-event-time">{{ ev.time }}</span>
                          <span class="md-event-src">{{ ev.source }}</span>
                          <span class="md-event-lat">{{ ev.latency }}</span>
                        </div>
                        <div class="md-event-path">{{ ev.file }}</div>
                        <div class="md-event-out">↳ {{ ev.output }}</div>
                      </div>
                    </div>
                  </div>

                  <!-- TAB 4: PT SITES -->
                  <div v-else class="md-canvas-pane">
                    <div class="md-pane-head">
                      <div>
                        <div class="md-pane-eyebrow">PT SITE MANAGER · ONE-CLICK IMPORT</div>
                        <h3 class="md-pane-title">PT 站点统一管理、批量迁移与图标缓存</h3>
                      </div>
                      <div class="md-pane-pills">
                        <span class="md-chip purple">支持 2FA 两步验证</span>
                        <span class="md-chip green">站点图标自动缓存</span>
                      </div>
                    </div>

                    <div class="md-pt-grid">
                      <div v-for="site in ptDemoSites" :key="site.name" class="md-pt-card">
                        <div class="md-pt-head">
                          <span class="md-pt-avatar" :style="{ background: site.accent }">{{ site.name.slice(0, 1) }}</span>
                          <div>
                            <div class="md-pt-name">{{ site.name }}</div>
                            <div class="md-pt-domain">{{ site.domain }}</div>
                          </div>
                          <span class="md-pt-ok">检测通过</span>
                        </div>
                        <div class="md-pt-stats">
                          <div>
                            <span>上传</span>
                            <strong>{{ site.upload }}</strong>
                          </div>
                          <div>
                            <span>下载</span>
                            <strong>{{ site.download }}</strong>
                          </div>
                          <div>
                            <span>分享率</span>
                            <strong>{{ site.ratio }}</strong>
                          </div>
                        </div>
                        <div class="md-pt-foot">{{ site.auth }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p class="md-showcase-caption">
          {{ showcaseTabs.find((t) => t.id === activeTab)?.desc }}
        </p>
      </div>
    </section>

    <!-- SECTION 3: ULTRAWIDE ASYMMETRIC BENTO GRID -->
    <section class="md-section">
      <div class="md-container">
        <div class="md-section-header">
          <span class="md-eyebrow">ALL-IN-ONE ARCHITECTURE</span>
          <h2 class="md-section-title">不止是一个工具，而是一整套私人影院底座</h2>
          <p class="md-section-sub">把原本需要 4~5 个繁重容器拼接的链路，浓缩进一个轻量、可控、开箱即用的 Go 应用。</p>
        </div>

        <div class="md-bento-grid">
          <!-- Bento 1: Featured Span 7 -->
          <div class="md-bento-card md-span-7 md-bento-featured" @mousemove="handleCardSpotlight">
            <div class="md-bento-top">
              <div class="md-bento-icon purple">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="4" width="18" height="14" rx="3" stroke="currentColor" stroke-width="1.8" />
                  <path d="M10 8.5L15 11L10 13.5V8.5Z" fill="currentColor" />
                  <path d="M8 20H16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                </svg>
              </div>
              <div class="md-mode-switch" role="group" aria-label="内置影视运行模式切换">
                <button
                  type="button"
                  :class="{ active: builtinMode === 'readonly' }"
                  @click="builtinMode = 'readonly'"
                >
                  Emby 只读第二库
                </button>
                <button
                  type="button"
                  :class="{ active: builtinMode === 'standalone' }"
                  @click="builtinMode = 'standalone'"
                >
                  独立完整引擎
                </button>
              </div>
            </div>
            <h3>高性能内置影视引擎 &amp; Emby 一键迁移</h3>
            <p v-if="builtinMode === 'readonly'">
              <strong>零侵入复用现有 Emby：</strong>不改写原盘目录、不写额外 NFO，直接复用 Emby 已刮削海报与元数据；独立 <code>8020</code> 端口让 Infuse / VidHub / SenPlayer 直接 302 满速起播。
            </p>
            <p v-else>
              <strong>完全替代传统媒体服务器：</strong>SQLite WAL 单文件索引轻松承载 10 万+ 分集，支持云端 FFprobe 秒拉编码信息，一键迁移 Emby 全部收藏与观看记录后即可轻量独立运行。
            </p>
            <div class="md-bento-tags">
              <span>独立 8020 端口</span>
              <span>302 直链秒播</span>
              <span>云端 FFprobe</span>
              <span>动态媒体库</span>
              <span>6 套封面工作室</span>
            </div>
            <a href="/workflow/builtin-media" class="md-bento-link">查看内置影视教程 →</a>
          </div>

          <!-- Bento 2: Span 5 Vertical Signal -->
          <div class="md-bento-card md-span-5" @mousemove="handleCardSpotlight">
            <div class="md-bento-icon cyan">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M13 2L4 14H12L11 22L20 10H12L13 2Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
              </svg>
            </div>
            <h3>115 + CD2 实时增量 STRM</h3>
            <p>告别动辄数小时的盲目全量扫盘。监听 115 生活事件与 CloudDrive2 Webhook，只对变动子目录秒生 <code>.strm</code>，同步拷贝 <code>tvshow.nfo</code> 与海报。</p>
            <div class="md-mini-signal">
              <div class="sig-step"><span class="sig-dot"></span>新剧上传 115</div>
              <div class="sig-line"></div>
              <div class="sig-step"><span class="sig-dot cyan"></span>增量产出 .strm + 海报 + 云端 FFprobe</div>
              <div class="sig-line"></div>
              <div class="sig-step"><span class="sig-dot green"></span>通知内置影视秒显</div>
            </div>
            <a href="/workflow/strm" class="md-bento-link">配置实时增量 →</a>
          </div>

          <!-- Bento 3: Span 4 -->
          <div class="md-bento-card md-span-4" @mousemove="handleCardSpotlight">
            <div class="md-bento-icon indigo">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" stroke="currentColor" stroke-width="1.8" />
                <path d="M9 13l2 2 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </div>
            <h3>智能归档刮削</h3>
            <p>3 步引导式场景向导，同时识别 TMDB 与已有 NFO，自动二级分类、多季识别，并内置洗版权重与不删原文件底线保护。</p>
            <a href="/workflow/archive" class="md-bento-link">查看归档工作流 →</a>
          </div>

          <!-- Bento 4: Span 4 -->
          <div class="md-bento-card md-span-4" @mousemove="handleCardSpotlight">
            <div class="md-bento-icon emerald">
              <svg viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8" />
                <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" stroke="currentColor" stroke-width="1.5" />
              </svg>
            </div>
            <h3>会员中心与会员云传</h3>
            <p>内置影视与 Emby 共用会员账号，提供秒传直连、多 115 号池负载均衡、地区分流与并发熔断，多人共享 4K 零家宽上行压力。</p>
            <a href="/workflow/members" class="md-bento-link">了解多号池分流 →</a>
          </div>

          <!-- Bento 5: Span 4 -->
          <div class="md-bento-card md-span-4" @mousemove="handleCardSpotlight">
            <div class="md-bento-icon amber">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M12 3L4 7v6c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V7l-8-4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
                <path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </div>
            <h3>极致低内存 · 安全护栏</h3>
            <p>纯 Go 独立编译，空闲自动释放缓存；高危覆盖与同步删除提供清理暂存区与延迟确认，严守原盘数据安全底线。</p>
            <div class="md-mem-meter">
              <div class="md-mem-bar">
                <div class="md-mem-fill"></div>
              </div>
              <span>空闲仅 ~100 MB 驻留</span>
            </div>
          </div>

          <!-- Bento 6: Wide Span 12 -->
          <div class="md-bento-card md-span-12 md-bento-wide" @mousemove="handleCardSpotlight">
            <div class="md-wide-left">
              <div class="md-bento-icon pink">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M12 3a7 7 0 0 0-7 7v3l-2 3h18l-2-3v-3a7 7 0 0 0-7-7Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
                  <path d="M9.5 19a2.5 2.5 0 0 0 5 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                </svg>
              </div>
              <h3>17 款内置插件 + AI 排障助手 + Telegram / 企微远控</h3>
              <p>原生集成 115 查重、115 大包筛选、OpenSubtitles、qBittorrent 与双 Telegram 机器人；接入 DeepSeek / Kimi / Gemini / Ollama 即可在面板或聊天窗口一句话检索日志、排查队列与远程投喂资源。</p>
              <a href="/workflow/plugins-and-ai" class="md-bento-link" style="margin-top: 14px;">查看全部 17 款插件 →</a>
            </div>
            <div class="md-wide-right">
              <div class="md-tg-card">
                <div class="md-tg-title">✅ STRM 实时同步已完成</div>
                <div class="md-tg-line"><span>任务</span><strong>剧集 STRM · 实时增量</strong></div>
                <div class="md-tg-line"><span>结果</span><strong>新增 3 集 · 剧集海报已回刷</strong></div>
                <div class="md-tg-line"><span>流信息</span><strong>云端 FFprobe 秒命中 · 0 风控</strong></div>
                <div class="md-tg-line"><span>耗时</span><strong>0.18 秒 · 零全量扫盘</strong></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 4: PANORAMIC ANIMATED 5-STAGE PIPELINE -->
    <section class="md-section">
      <div class="md-container">
        <div class="md-section-header">
          <span class="md-eyebrow">END-TO-END WORKFLOW</span>
          <h2 class="md-section-title">一条丝滑的 NAS 影视自动化闭环</h2>
          <p class="md-section-sub">从网盘转存 / PT 下载到客厅 Apple TV 与宽屏电脑秒播 4K 原盘，每一步都清晰可见、自动联动。</p>
        </div>

        <div class="md-pipeline-track">
          <div class="md-beam-line" aria-hidden="true">
            <span class="md-beam-pulse"></span>
          </div>
          <div v-for="stage in pipelineStages" :key="stage.num" class="md-pipe-node">
            <div class="md-pipe-top">
              <span class="md-pipe-num">{{ stage.num }}</span>
              <span class="md-pipe-tag">{{ stage.tag }}</span>
            </div>
            <h4>{{ stage.title }}</h4>
            <p>{{ stage.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 5: FULL-BLEED 100VW ECOSYSTEM COMPATIBILITY MARQUEE -->
    <section class="md-section md-marquee-section">
      <div class="md-container">
        <div class="md-section-header compact">
          <span class="md-eyebrow">ECOSYSTEM &amp; COMPATIBILITY</span>
          <h2 class="md-section-title">无缝融入你现有的 NAS 与播放器生态</h2>
        </div>
      </div>

      <div class="md-marquee-shell">
        <div class="md-marquee-row">
          <div class="md-marquee-track">
            <span v-for="(item, idx) in [...marqueeRow1, ...marqueeRow1, ...marqueeRow1]" :key="'r1-' + idx" class="md-eco-pill">
              <span class="eco-dot"></span>{{ item }}
            </span>
          </div>
        </div>
        <div class="md-marquee-row reverse">
          <div class="md-marquee-track">
            <span v-for="(item, idx) in [...marqueeRow2, ...marqueeRow2, ...marqueeRow2]" :key="'r2-' + idx" class="md-eco-pill cyan">
              <span class="eco-dot"></span>{{ item }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 6: INTERACTIVE QUICK-DEPLOY TERMINAL -->
    <section class="md-section">
      <div class="md-container">
        <div class="md-deploy-split">
          <div class="md-deploy-info">
            <span class="md-eyebrow">QUICK DEPLOYMENT</span>
            <h2 class="md-deploy-title">30 秒 Docker 启动<br />开箱即用的私人影院</h2>
            <p class="md-deploy-desc">
              单镜像多架构同步发布，无需外置数据库、无需复杂反向代理，复制右侧 YAML 即可在 <code>8088</code> 面板与 <code>8020</code> 内置影视端口一键上线。
            </p>
            <ul class="md-deploy-checks">
              <li>自动适配 <strong>linux/amd64</strong> 与 <strong>linux/arm64</strong>（x86 / ARM NAS 原生运行）</li>
              <li>内置引导式场景向导，已有 Emby / CloudDrive2 环境可直接复用</li>
              <li>文档内置完整挂载拓扑图与交互式生成器，覆盖绿联 / 飞牛 / 群晖 / Unraid</li>
            </ul>
            <div class="md-deploy-links">
              <a href="/guide/docker-install" class="md-btn md-btn-primary">打开交互式 Compose 生成器</a>
              <a href="/guide/ai-deploy" class="md-btn md-btn-glass">AI Agent 一键部署指南</a>
              <a href="/guide/first-run" class="md-btn md-btn-subtle">6 步实战教程</a>
            </div>
          </div>

          <div class="md-terminal-card">
            <div class="md-terminal-head">
              <div class="md-terminal-tabs">
                <button
                  v-for="preset in nasPresets"
                  :key="preset.id"
                  type="button"
                  class="md-nas-tab"
                  :class="{ active: activeNas === preset.id }"
                  @click="activeNas = preset.id"
                >
                  {{ preset.label }}
                </button>
              </div>
              <button type="button" class="md-copy-chip" :class="{ copied }" @click="copyYaml">
                {{ copied ? '✓ 已复制' : '复制 YAML' }}
              </button>
            </div>
            <div class="md-terminal-meta">
              <span>docker-compose.yml</span>
              <span class="md-terminal-badge">{{ currentPreset.badge }}</span>
            </div>
            <pre class="md-terminal-code"><code>{{ currentPreset.yaml }}</code></pre>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 7: CINEMA GLOW CTA BANNER -->
    <section class="md-cta-section">
      <div class="md-container">
        <div class="md-cta-banner">
          <div class="md-cta-glow" aria-hidden="true"></div>
          <span class="md-eyebrow">READY TO LAUNCH</span>
          <h2>打造属于你的丝滑 4K 私人影院</h2>
          <p>一次部署，持续进化。阅读完整图文百科或加入 MoviDock 社区，获取最新版本动态与实战配置。</p>
          <div class="md-cta-actions">
            <a href="/guide/docker-install" class="md-btn md-btn-primary">立即开始部署</a>
            <a href="/guide/getting-started" class="md-btn md-btn-glass">浏览 15 大模块百科</a>
            <a href="https://t.me/MovidockChat" target="_blank" rel="noopener" class="md-btn md-btn-subtle">加入 Telegram 交流群</a>
            <a href="https://t.me/MoviDock" target="_blank" rel="noopener" class="md-btn md-btn-subtle">关注官方频道</a>
            <a href="https://github.com/CHENDAOQUAN/MoviDock" target="_blank" rel="noopener" class="md-btn md-btn-subtle">Star on GitHub</a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* === Rotating Conic Neon Border Support === */
@property --beam-angle {
  syntax: '<angle>';
  initial-value: 0deg;
  inherits: false;
}

/* === Theme Tokens (Obsidian Cinema Dark First + Clean Light Fallback) === */
.md-landing {
  --ml-bg: #04050c;
  --ml-surface: rgba(14, 18, 35, 0.76);
  --ml-surface-strong: rgba(10, 14, 28, 0.94);
  --ml-surface-soft: rgba(255, 255, 255, 0.04);
  --ml-border: rgba(148, 163, 184, 0.17);
  --ml-border-hover: rgba(139, 110, 255, 0.6);
  --ml-text: #f8fafc;
  --ml-text-2: #a5b4cf;
  --ml-text-3: #64748b;
  --ml-brand: #8b6eff;
  --ml-cyan: #38bdf8;
  --ml-emerald: #10b981;
  --ml-shadow: 0 36px 100px -24px rgba(0, 0, 0, 0.85);

  position: relative;
  width: 100%;
  overflow-x: clip;
  background: var(--ml-bg);
  color: var(--ml-text);
  padding-bottom: 72px;
}

/* Fluid Adaptive Widescreen Container: scales smoothly from 1280px to 2K / 4K / 21:9 Ultrawide! */
.md-container {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: min(92vw, 1820px);
  margin: 0 auto;
  padding: 0 clamp(18px, 2.6vw, 48px);
}

/* === Full-Bleed Volumetric Backdrop === */
.md-backdrop {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

.md-aurora {
  position: absolute;
  border-radius: 999px;
  filter: blur(120px);
  opacity: 0.44;
  will-change: transform;
}

.md-aurora-1 {
  top: -180px;
  left: 50%;
  width: min(75vw, 1280px);
  height: 520px;
  transform: translateX(-52%);
  background: radial-gradient(circle, rgba(124, 92, 255, 0.82), rgba(99, 102, 241, 0.2) 64%, transparent 80%);
  animation: auroraDrift1 16s ease-in-out infinite alternate;
}

.md-aurora-2 {
  top: 80px;
  right: -8vw;
  width: min(46vw, 820px);
  height: 500px;
  background: radial-gradient(circle, rgba(56, 189, 248, 0.62), rgba(14, 165, 233, 0.12) 65%, transparent 80%);
  animation: auroraDrift2 19s ease-in-out infinite alternate;
}

.md-aurora-3 {
  top: 340px;
  left: -10vw;
  width: min(42vw, 760px);
  height: 480px;
  background: radial-gradient(circle, rgba(192, 38, 211, 0.42), rgba(124, 92, 255, 0.12) 65%, transparent 80%);
  animation: auroraDrift3 22s ease-in-out infinite alternate;
}

.md-aurora-4 {
  top: 1120px;
  left: 50%;
  width: min(65vw, 1100px);
  height: 460px;
  transform: translateX(-50%);
  background: radial-gradient(circle, rgba(16, 185, 129, 0.22), rgba(56, 189, 248, 0.14) 50%, transparent 78%);
}

.md-grid-layer {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
  background-size: 64px 64px;
  mask-image: radial-gradient(ellipse 96% 62% at 50% 12%, #000 35%, transparent 100%);
  -webkit-mask-image: radial-gradient(ellipse 96% 62% at 50% 12%, #000 35%, transparent 100%);
}

.md-stars-layer {
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(1.5px 1.5px at 14% 18%, rgba(255, 255, 255, 0.65), transparent),
    radial-gradient(1.5px 1.5px at 28% 8%, rgba(165, 180, 252, 0.7), transparent),
    radial-gradient(2px 2px at 44% 24%, rgba(56, 189, 248, 0.75), transparent),
    radial-gradient(1.5px 1.5px at 66% 12%, rgba(255, 255, 255, 0.6), transparent),
    radial-gradient(2px 2px at 82% 20%, rgba(196, 181, 253, 0.75), transparent),
    radial-gradient(1.5px 1.5px at 91% 10%, rgba(56, 189, 248, 0.7), transparent),
    radial-gradient(1.5px 1.5px at 8% 36%, rgba(192, 132, 252, 0.65), transparent),
    radial-gradient(1.5px 1.5px at 94% 34%, rgba(255, 255, 255, 0.55), transparent);
  animation: starTwinkle 7s ease-in-out infinite alternate;
}

@keyframes starTwinkle {
  from { opacity: 0.45; }
  to { opacity: 0.95; }
}

@keyframes auroraDrift1 {
  from { transform: translateX(-56%) translateY(0) scale(1); }
  to { transform: translateX(-45%) translateY(34px) scale(1.08); }
}

@keyframes auroraDrift2 {
  from { transform: translate(0, 0) scale(1); }
  to { transform: translate(-52px, 42px) scale(1.12); }
}

@keyframes auroraDrift3 {
  from { transform: translate(0, 0) scale(1); }
  to { transform: translate(56px, -30px) scale(1.08); }
}

/* === SECTION 1: FULL-BLEED PANORAMIC CINEMA HERO === */
.md-hero {
  position: relative;
  padding: clamp(54px, 6.2vh, 88px) 0 clamp(38px, 4.4vh, 58px);
  text-align: center;
  overflow: hidden;
}

/* Edge-to-Edge Drifting Tilted Poster Filmstrip Backdrop (fills 21:9 ultrawide gloriously!) */
.md-hero-cinema-bg {
  position: absolute;
  inset: -40px -6vw -20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 18px;
  transform: perspective(1200px) rotateX(16deg) scale(1.12);
  opacity: 0.42;
  pointer-events: none;
  z-index: 0;
}

.md-cinema-strip {
  display: flex;
  width: max-content;
  will-change: transform;
}

.md-cinema-group {
  display: flex;
  flex-shrink: 0;
  gap: 16px;
  padding-right: 16px;
}

.md-cinema-group img {
  width: clamp(120px, 8vw, 168px);
  aspect-ratio: 2 / 3;
  flex-shrink: 0;
  object-fit: cover;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  filter: saturate(1.24) contrast(1.06) brightness(0.92);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.72);
}

.md-cinema-strip.strip-a {
  animation: cinemaDriftLeft 105s linear infinite;
}

.md-cinema-strip.strip-b {
  animation: cinemaDriftRight 118s linear infinite;
}

.md-cinema-strip.strip-c {
  animation: cinemaDriftLeft 132s linear infinite;
}

.md-cinema-strip.strip-d {
  display: none;
}

@keyframes cinemaDriftLeft {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}

@keyframes cinemaDriftRight {
  from { transform: translate3d(-50%, 0, 0); }
  to { transform: translate3d(0, 0, 0); }
}

.md-cinema-vignette {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 40% 62% at 50% 46%, rgba(4, 5, 12, 0.92) 0%, rgba(4, 5, 12, 0.64) 46%, rgba(4, 5, 12, 0.12) 78%, rgba(4, 5, 12, 0.46) 100%),
    linear-gradient(180deg, rgba(4, 5, 12, 0.72) 0%, rgba(4, 5, 12, 0.06) 24%, rgba(4, 5, 12, 0.12) 74%, #04050c 100%);
}

.md-hero-spotlight {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  background: radial-gradient(640px circle at var(--hx, 50%) var(--hy, 32%), rgba(124, 92, 255, 0.18), rgba(56, 189, 248, 0.08) 42%, transparent 72%);
  transition: background 0.15s ease-out;
}

.md-hero-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.md-pill-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 16px 7px 12px;
  border-radius: 999px;
  background: rgba(15, 20, 42, 0.72);
  border: 1px solid rgba(139, 110, 255, 0.45);
  color: var(--ml-text);
  text-decoration: none;
  font-size: 0.86rem;
  backdrop-filter: blur(16px);
  box-shadow: 0 8px 28px -8px rgba(124, 92, 255, 0.4);
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
  margin-bottom: 24px;
}

.md-pill-badge:hover {
  transform: translateY(-2px);
  border-color: rgba(56, 189, 248, 0.78);
  box-shadow: 0 0 34px rgba(124, 92, 255, 0.42);
}

.md-pill-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #10b981;
  box-shadow: 0 0 12px #10b981;
  animation: pulseDot 2s ease-in-out infinite;
}

.md-pill-tag {
  font-weight: 750;
  color: #c4b5fd;
}

.md-pill-text {
  color: var(--ml-text-2);
}

.md-pill-arrow {
  width: 14px;
  height: 14px;
  color: var(--ml-text-2);
}

@keyframes pulseDot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.3); }
}

.md-hero-brand-row {
  margin-bottom: 18px;
}

.md-logo-halo {
  position: relative;
  display: inline-flex;
  padding: 5px;
  border-radius: 28px;
  background: conic-gradient(from var(--beam-angle), rgba(124, 92, 255, 0.9), rgba(56, 189, 248, 0.9), rgba(236, 72, 153, 0.75), rgba(124, 92, 255, 0.9));
  animation: spinBeam 6s linear infinite, floatLogo 6s ease-in-out infinite;
  box-shadow:
    0 20px 56px rgba(124, 92, 255, 0.48),
    0 0 96px rgba(56, 189, 248, 0.28);
}

.md-hero-logo {
  width: clamp(74px, 5vw, 94px);
  height: clamp(74px, 5vw, 94px);
  border-radius: 23px;
  display: block;
  background: #0a0d19;
}

@keyframes spinBeam {
  from { --beam-angle: 0deg; }
  to { --beam-angle: 360deg; }
}

@keyframes floatLogo {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-7px); }
}

.md-hero-title {
  margin: 0 0 22px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  line-height: 1.12;
  letter-spacing: -0.028em;
}

.md-hero-wordmark {
  display: inline-block;
  font-size: clamp(3rem, 5.4vw, 5.6rem);
  font-weight: 900;
  padding: 0 6px;
  cursor: pointer;
  user-select: none;
  background-image: linear-gradient(
    112deg,
    #ffffff 0%,
    #e9d5ff 18%,
    #a855f7 34%,
    #38bdf8 52%,
    #f472b6 68%,
    #8b6eff 84%,
    #38bdf8 100%
  );
  background-size: 260% 100%;
  background-position: 0% 50%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 8px 32px rgba(124, 92, 255, 0.28));
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), filter 0.25s ease;
  animation: wordmarkEnterSweep 1.85s cubic-bezier(0.22, 1, 0.36, 1) 1 forwards;
}

.md-hero-wordmark.is-hovered {
  animation: none;
  transform: scale(1.03);
  background-image:
    radial-gradient(
      170px circle at var(--wx, 50%) var(--wy, 50%),
      #ffffff 0%,
      #38bdf8 26%,
      #f472b6 54%,
      rgba(139, 110, 255, 0) 82%
    ),
    linear-gradient(
      105deg,
      hsl(calc(var(--whue, 255) * 1deg), 92%, 72%) 0%,
      hsl(calc((var(--whue, 255) + 52) * 1deg), 92%, 68%) 48%,
      hsl(calc((var(--whue, 255) + 115) * 1deg), 94%, 66%) 100%
    );
  background-size: 100% 100%, 100% 100%;
  background-position: center, center;
  filter: drop-shadow(0 10px 34px hsla(var(--whue, 255), 92%, 64%, 0.48));
}

@keyframes wordmarkEnterSweep {
  0% {
    opacity: 0;
    transform: translateY(12px) scale(0.95);
    background-position: 100% 50%;
    filter: drop-shadow(0 0 0 rgba(124, 92, 255, 0));
  }
  28% {
    opacity: 1;
    transform: translateY(-2px) scale(1.02);
    background-position: 55% 50%;
    filter: drop-shadow(0 14px 44px rgba(56, 189, 248, 0.55));
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
    background-position: 0% 50%;
    filter: drop-shadow(0 8px 32px rgba(124, 92, 255, 0.28));
  }
}

.md-hero-headline {
  font-size: clamp(1.55rem, 2.7vw, 2.9rem);
  font-weight: 800;
  color: var(--ml-text);
  max-width: 1180px;
  text-wrap: balance;
}

.md-hero-subtitle {
  max-width: 880px;
  margin: 0 0 34px;
  font-size: clamp(1rem, 1.25vw, 1.22rem);
  line-height: 1.78;
  color: var(--ml-text-2);
}

.md-hero-subtitle strong {
  color: var(--ml-text);
  font-weight: 650;
}

.md-hero-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-bottom: 42px;
}

/* Buttons */
.md-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 48px;
  padding: 0 24px;
  border-radius: 14px;
  font-size: 0.95rem;
  font-weight: 650;
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}

.md-btn-icon { width: 18px; height: 18px; }
.md-btn-icon-sm { width: 15px; height: 15px; }

.md-btn-primary {
  position: relative;
  overflow: hidden;
  color: #ffffff;
  background: linear-gradient(135deg, #7c5cff 0%, #6366f1 48%, #0ea5e9 100%);
  box-shadow: 0 14px 36px -6px rgba(124, 92, 255, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

.md-btn-primary::after {
  content: '';
  position: absolute;
  top: 0;
  left: -120%;
  width: 65%;
  height: 100%;
  background: linear-gradient(110deg, transparent, rgba(255, 255, 255, 0.32), transparent);
  animation: btnSweep 4.2s ease-in-out infinite;
}

@keyframes btnSweep {
  0%, 60% { left: -120%; }
  100% { left: 160%; }
}

.md-btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 20px 46px -6px rgba(124, 92, 255, 0.78), 0 0 28px rgba(56, 189, 248, 0.42);
}

.md-btn-glass {
  color: var(--ml-text);
  background: var(--ml-surface);
  border: 1px solid var(--ml-border);
  backdrop-filter: blur(14px);
}

.md-btn-glass:hover {
  transform: translateY(-2px);
  border-color: var(--ml-border-hover);
  box-shadow: 0 12px 28px -8px rgba(124, 92, 255, 0.28);
}

.md-btn-subtle {
  color: var(--ml-text-2);
  background: rgba(15, 20, 38, 0.56);
  border: 1px solid var(--ml-border);
  backdrop-filter: blur(12px);
}

.md-btn-subtle:hover {
  color: var(--ml-text);
  border-color: var(--ml-border-hover);
  transform: translateY(-2px);
}

/* Metrics Bar (expands naturally on ultrawide!) */
.md-metrics-bar {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 18px clamp(20px, 2.2vw, 38px);
  padding: 18px clamp(24px, 3vw, 44px);
  border-radius: 20px;
  background: var(--ml-surface);
  border: 1px solid rgba(139, 110, 255, 0.26);
  backdrop-filter: blur(18px);
  box-shadow: 0 18px 46px -18px rgba(0, 0, 0, 0.65);
}

.md-metric {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
}

.md-metric-val {
  font-size: clamp(0.95rem, 1.05vw, 1.08rem);
  font-weight: 800;
  color: var(--ml-text);
}

.md-metric-label {
  font-size: 0.78rem;
  color: var(--ml-text-3);
}

.md-metric-sep {
  width: 1px;
  height: 28px;
  background: var(--ml-border);
}

/* === SECTION 2: ULTRAWIDE INTERACTIVE PRODUCT SHOWCASE === */
.md-showcase-section {
  padding: 18px 0 76px;
}

.md-showcase-tabs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-bottom: 26px;
}

.md-tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 11px 20px;
  border-radius: 13px;
  border: 1px solid var(--ml-border);
  background: var(--ml-surface);
  color: var(--ml-text-2);
  font-size: 0.92rem;
  font-weight: 650;
  cursor: pointer;
  backdrop-filter: blur(12px);
  transition: all 0.2s ease;
}

.md-tab-btn:hover {
  color: var(--ml-text);
  border-color: rgba(139, 110, 255, 0.5);
  transform: translateY(-1px);
}

.md-tab-btn.active {
  color: #ffffff;
  background: linear-gradient(135deg, rgba(124, 92, 255, 0.94), rgba(79, 70, 229, 0.94));
  border-color: rgba(196, 181, 253, 0.6);
  box-shadow: 0 12px 32px -6px rgba(124, 92, 255, 0.58);
}

.md-tab-badge {
  font-size: 0.72rem;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.15);
}

.md-stage-wrap {
  position: relative;
}

.md-stage-glow {
  position: absolute;
  inset: -24px 4% -28px;
  border-radius: 36px;
  background: radial-gradient(ellipse at 50% 0%, rgba(124, 92, 255, 0.42), rgba(56, 189, 248, 0.2) 46%, transparent 74%);
  filter: blur(44px);
  pointer-events: none;
  z-index: 0;
}

/* Luminous Orbiting Conic Neon Border around Showcase Window */
.md-window-border-beam {
  position: relative;
  z-index: 1;
  padding: 1.5px;
  border-radius: 24px;
  background: conic-gradient(
    from var(--beam-angle),
    rgba(139, 110, 255, 0.85) 0deg,
    rgba(56, 189, 248, 0.85) 65deg,
    rgba(148, 163, 184, 0.16) 130deg,
    rgba(148, 163, 184, 0.12) 230deg,
    rgba(192, 38, 211, 0.65) 305deg,
    rgba(139, 110, 255, 0.85) 360deg
  );
  animation: spinBeam 9s linear infinite;
  box-shadow: var(--ml-shadow);
}

.md-window {
  border-radius: 22.5px;
  overflow: hidden;
  background: #090c18;
  color: #f8fafc;
}

.md-window-chrome {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 20px;
  background: rgba(15, 20, 38, 0.95);
  border-bottom: 1px solid rgba(148, 163, 184, 0.14);
}

.md-window-dots { display: flex; gap: 7px; }
.md-window-dots .dot { width: 11px; height: 11px; border-radius: 999px; }
.dot.red { background: #ef4444; }
.dot.yellow { background: #f59e0b; }
.dot.green { background: #10b981; }

.md-window-url {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(148, 163, 184, 0.16);
  font-size: 0.78rem;
  color: #cbd5e1;
  font-family: var(--vp-font-family-mono);
}

.md-live-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #10b981;
  box-shadow: 0 0 10px #10b981;
}

.md-window-status { display: flex; gap: 8px; }

.md-stat-chip {
  font-size: 0.72rem;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(139, 110, 255, 0.16);
  color: #c4b5fd;
  border: 1px solid rgba(139, 110, 255, 0.34);
  font-family: var(--vp-font-family-mono);
}

.md-stat-chip.cyan {
  background: rgba(56, 189, 248, 0.16);
  color: #7dd3fc;
  border-color: rgba(56, 189, 248, 0.34);
}

.md-stat-chip.emerald {
  background: rgba(16, 185, 129, 0.16);
  color: #6ee7b7;
  border-color: rgba(16, 185, 129, 0.34);
}

.md-window-body {
  display: grid;
  grid-template-columns: clamp(192px, 14vw, 232px) 1fr;
  min-height: 490px;
}

.md-mock-sidebar {
  padding: 20px 15px;
  background: linear-gradient(180deg, rgba(16, 20, 38, 0.96), rgba(9, 12, 24, 0.98));
  border-right: 1px solid rgba(148, 163, 184, 0.12);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.md-mock-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 800;
  font-size: 1rem;
  color: #fff;
  padding: 4px 6px 14px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.12);
  margin-bottom: 6px;
}

.md-mock-logo { width: 28px; height: 28px; border-radius: 8px; }

.md-mock-nav-group {
  font-size: 0.7rem;
  color: #64748b;
  padding: 8px 8px 2px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.md-mock-nav-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 12px;
  border-radius: 10px;
  font-size: 0.86rem;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.18s ease;
}

.md-mock-nav-item:hover {
  background: rgba(255, 255, 255, 0.045);
  color: #e2e8f0;
}

.md-mock-nav-item.active {
  color: #ffffff;
  background: linear-gradient(90deg, rgba(124, 92, 255, 0.36), rgba(124, 92, 255, 0.1));
  border: 1px solid rgba(139, 110, 255, 0.48);
}

.nav-dot { width: 6px; height: 6px; border-radius: 999px; background: currentColor; opacity: 0.75; }

.md-mock-sidebar-foot { margin-top: auto; padding-top: 12px; }

.md-tg-mini {
  display: block;
  text-align: center;
  font-size: 0.72rem;
  padding: 7px 10px;
  border-radius: 10px;
  background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.28);
  color: #6ee7b7;
  font-family: var(--vp-font-family-mono);
}

.md-mock-canvas {
  padding: clamp(20px, 2vw, 30px);
  background:
    radial-gradient(circle at 86% 14%, rgba(124, 92, 255, 0.15), transparent 44%),
    radial-gradient(circle at 12% 90%, rgba(56, 189, 248, 0.1), transparent 44%),
    #080b16;
}

.md-pane-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 18px;
}

.md-pane-eyebrow {
  font-size: 0.72rem;
  letter-spacing: 0.1em;
  color: #8b6eff;
  font-weight: 750;
  margin-bottom: 4px;
}

.md-pane-title {
  margin: 0;
  font-size: clamp(1.1rem, 1.3vw, 1.32rem);
  font-weight: 800;
  color: #f8fafc;
}

.md-pane-pills { display: flex; flex-wrap: wrap; gap: 8px; }

.md-chip {
  font-size: 0.74rem;
  padding: 4px 11px;
  border-radius: 999px;
  font-weight: 650;
}

.md-chip.purple { background: rgba(124, 92, 255, 0.2); color: #ddd6fe; border: 1px solid rgba(139, 110, 255, 0.4); }
.md-chip.green { background: rgba(16, 185, 129, 0.16); color: #6ee7b7; border: 1px solid rgba(16, 185, 129, 0.36); }
.md-chip.cyan { background: rgba(56, 189, 248, 0.16); color: #7dd3fc; border: 1px solid rgba(56, 189, 248, 0.36); }

/* Adaptive Ultrawide Poster Wall (5 cols on laptop -> 7~8 cols on 2K/4K/21:9 ultrawide!) */
.md-poster-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.md-genre-pills { display: flex; flex-wrap: wrap; gap: 7px; }

.md-genre-btn {
  padding: 5px 13px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: rgba(255, 255, 255, 0.045);
  color: #94a3b8;
  font-size: 0.78rem;
  font-weight: 650;
  cursor: pointer;
  transition: all 0.16s ease;
}

.md-genre-btn:hover { color: #f8fafc; border-color: rgba(139, 110, 255, 0.5); }
.md-genre-btn.active {
  color: #ffffff;
  background: linear-gradient(135deg, rgba(124, 92, 255, 0.88), rgba(79, 70, 229, 0.88));
  border-color: rgba(196, 181, 253, 0.6);
}

.md-scroll-hint { font-size: 0.76rem; color: #94a3b8; }

.md-poster-wall-wrap {
  position: relative;
  margin-bottom: 16px;
}

.md-poster-scroll {
  max-height: clamp(410px, 46vh, 520px);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 4px 10px 30px 2px;
  scrollbar-width: thin;
  scrollbar-color: rgba(139, 110, 255, 0.55) rgba(255, 255, 255, 0.04);
}

.md-poster-scroll::-webkit-scrollbar { width: 6px; }
.md-poster-scroll::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.04); border-radius: 999px; }
.md-poster-scroll::-webkit-scrollbar-thumb { background: rgba(139, 110, 255, 0.58); border-radius: 999px; }
.md-poster-scroll::-webkit-scrollbar-thumb:hover { background: rgba(167, 139, 250, 0.9); }

.md-poster-fade {
  position: absolute;
  left: 0;
  right: 10px;
  bottom: 0;
  height: 36px;
  background: linear-gradient(180deg, rgba(8, 11, 22, 0) 0%, rgba(8, 11, 22, 0.96) 100%);
  pointer-events: none;
}

.md-poster-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(158px, 1fr));
  gap: 15px;
}

.md-poster-card { cursor: pointer; }

.md-poster-art {
  position: relative;
  aspect-ratio: 2 / 3;
  border-radius: 13px;
  overflow: hidden;
  padding: 9px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: #14192e;
  border: 1px solid rgba(255, 255, 255, 0.14);
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
}

.md-poster-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.35s ease;
}

.md-poster-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(5, 8, 18, 0.62) 0%, rgba(5, 8, 18, 0.04) 34%, rgba(5, 8, 18, 0.08) 64%, rgba(5, 8, 18, 0.78) 100%);
  pointer-events: none;
  z-index: 1;
}

.md-poster-card:hover .md-poster-art,
.md-poster-card.selected .md-poster-art {
  transform: translateY(-4px);
  border-color: rgba(167, 139, 250, 0.88);
  box-shadow: 0 18px 36px -10px rgba(124, 92, 255, 0.58);
}

.md-poster-card:hover .md-poster-img { transform: scale(1.06); }

.md-poster-top,
.md-poster-bottom {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}

.md-poster-rating {
  font-size: 0.68rem;
  font-weight: 750;
  padding: 2px 6px;
  border-radius: 6px;
  background: rgba(5, 8, 18, 0.74);
  color: #fbbf24;
  backdrop-filter: blur(6px);
}

.md-poster-rank {
  padding: 2px 6px;
  border-radius: 6px;
  font-size: 0.66rem;
  font-weight: 750;
  background: rgba(124, 92, 255, 0.88);
  color: #ffffff;
}

.md-poster-play {
  position: relative;
  z-index: 2;
  width: 38px;
  height: 38px;
  margin: auto;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.65);
  border: 1px solid rgba(255, 255, 255, 0.45);
  color: #fff;
  backdrop-filter: blur(8px);
  opacity: 0;
  transform: scale(0.86);
  transition: transform 0.22s ease, opacity 0.22s ease, background 0.22s ease;
}

.md-poster-play svg { width: 17px; height: 17px; margin-left: 2px; }

.md-poster-card:hover .md-poster-play {
  opacity: 1;
  transform: scale(1);
  background: rgba(124, 92, 255, 0.92);
}

.md-poster-quality {
  font-size: 0.65rem;
  font-weight: 750;
  padding: 2px 6px;
  border-radius: 5px;
  background: rgba(15, 23, 42, 0.74);
  color: #38bdf8;
  border: 1px solid rgba(56, 189, 248, 0.36);
}

.md-poster-cat { font-size: 0.64rem; color: rgba(255, 255, 255, 0.86); }
.md-poster-meta { padding-top: 8px; }
.md-poster-name { font-size: 0.82rem; font-weight: 650; color: #f1f5f9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.md-poster-year { font-size: 0.7rem; color: #64748b; margin-top: 2px; }

/* Interactive Quick-Preview Glass Drawer */
.md-poster-drawer {
  position: absolute;
  left: 12px;
  right: 18px;
  bottom: 12px;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 16px 18px;
  border-radius: 16px;
  background: rgba(11, 15, 31, 0.94);
  border: 1px solid rgba(139, 110, 255, 0.55);
  backdrop-filter: blur(20px);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.82);
}

.md-drawer-img {
  width: 68px;
  aspect-ratio: 2 / 3;
  object-fit: cover;
  border-radius: 10px;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.16);
}

.md-drawer-info { flex: 1; min-width: 0; }

.md-drawer-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.md-drawer-close {
  margin-left: auto;
  padding: 4px 10px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(255, 255, 255, 0.06);
  color: #cbd5e1;
  font-size: 0.76rem;
  cursor: pointer;
}

.md-drawer-close:hover { background: rgba(239, 68, 68, 0.2); color: #fff; border-color: rgba(239, 68, 68, 0.5); }

.md-drawer-info h4 {
  margin: 0 0 10px;
  font-size: 1.05rem;
  font-weight: 750;
  color: #fff;
}

.md-drawer-info h4 small { color: #94a3b8; font-weight: 500; }

.md-drawer-specs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
}

.md-drawer-specs span { display: block; font-size: 0.68rem; color: #94a3b8; }
.md-drawer-specs strong { font-size: 0.82rem; color: #e2e8f0; }

.md-client-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(148, 163, 184, 0.12);
}

.md-client-label { font-size: 0.76rem; color: #94a3b8; margin-right: 4px; }
.md-client-pill {
  font-size: 0.74rem;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(139, 110, 255, 0.12);
  color: #e2e8f0;
  border: 1px solid rgba(148, 163, 184, 0.16);
}

/* Archive Showcase Tab */
.md-archive-presets {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.md-preset-mini {
  padding: 16px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(148, 163, 184, 0.15);
}

.md-preset-mini.active {
  background: rgba(124, 92, 255, 0.16);
  border-color: rgba(139, 110, 255, 0.68);
  box-shadow: 0 0 26px rgba(124, 92, 255, 0.24);
}

.md-preset-mini-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 0.9rem;
}

.md-preset-mini p { margin: 0; font-size: 0.8rem; line-height: 1.58; color: #94a3b8; }

.md-mini-badge {
  font-size: 0.68rem;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.2);
  color: #6ee7b7;
  white-space: nowrap;
  flex-shrink: 0;
}

.md-mini-badge.slate { background: rgba(148, 163, 184, 0.16); color: #cbd5e1; }
.md-mini-badge.cyan { background: rgba(56, 189, 248, 0.18); color: #7dd3fc; }

.md-flow-preview {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px;
  border-radius: 14px;
  background: rgba(4, 7, 16, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.16);
}

.md-flow-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.03);
}

.md-flow-box.success {
  background: rgba(16, 185, 129, 0.09);
  border: 1px solid rgba(16, 185, 129, 0.28);
}

.md-flow-box code { font-size: 0.8rem; color: #e2e8f0; word-break: break-all; }

.md-flow-tag {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(139, 110, 255, 0.22);
  color: #ddd6fe;
}

.md-flow-tag.green { background: rgba(16, 185, 129, 0.22); color: #6ee7b7; }
.md-flow-arrow { text-align: center; font-size: 0.78rem; font-weight: 650; color: #38bdf8; }

/* STRM Event Stream Tab */
.md-event-stream { display: flex; flex-direction: column; gap: 12px; }
.md-event-row { padding: 14px 18px; border-radius: 13px; background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(148, 163, 184, 0.14); }
.md-event-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 6px; font-size: 0.76rem; }
.md-event-time { font-family: var(--vp-font-family-mono); color: #64748b; }
.md-event-src { padding: 2px 9px; border-radius: 999px; background: rgba(124, 92, 255, 0.2); color: #ddd6fe; font-weight: 600; }
.md-event-lat { margin-left: auto; font-family: var(--vp-font-family-mono); color: #34d399; }
.md-event-path { font-family: var(--vp-font-family-mono); font-size: 0.8rem; color: #e2e8f0; margin-bottom: 4px; word-break: break-all; }
.md-event-out { font-size: 0.8rem; color: #38bdf8; }

/* PT Sites Tab (2 cols on laptop -> 4 cols on ultrawide!) */
.md-pt-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
  gap: 14px;
}

.md-pt-card { padding: 16px; border-radius: 14px; background: rgba(255, 255, 255, 0.035); border: 1px solid rgba(148, 163, 184, 0.15); }
.md-pt-head { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.md-pt-avatar { width: 34px; height: 34px; border-radius: 9px; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; color: #fff; font-size: 0.92rem; }
.md-pt-name { font-size: 0.9rem; font-weight: 700; }
.md-pt-domain { font-size: 0.72rem; color: #64748b; font-family: var(--vp-font-family-mono); }
.md-pt-ok { margin-left: auto; font-size: 0.68rem; padding: 2px 8px; border-radius: 999px; background: rgba(16, 185, 129, 0.18); color: #6ee7b7; border: 1px solid rgba(16, 185, 129, 0.32); }
.md-pt-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 10px 0; border-top: 1px solid rgba(148, 163, 184, 0.1); border-bottom: 1px solid rgba(148, 163, 184, 0.1); }
.md-pt-stats span { display: block; font-size: 0.68rem; color: #64748b; }
.md-pt-stats strong { font-size: 0.86rem; color: #f8fafc; }
.md-pt-foot { padding-top: 8px; font-size: 0.74rem; color: #94a3b8; }

.md-showcase-caption {
  text-align: center;
  margin: 20px auto 0;
  max-width: 780px;
  font-size: 0.94rem;
  color: var(--ml-text-2);
}

/* === SECTION HEADERS === */
.md-section { padding: clamp(56px, 5.5vw, 84px) 0; }

.md-section-header {
  text-align: center;
  max-width: 1120px;
  margin: 0 auto 46px;
}

.md-section-header.compact { margin-bottom: 30px; }

.md-eyebrow {
  display: inline-block;
  font-size: 0.76rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  color: var(--ml-brand);
  text-transform: uppercase;
  margin-bottom: 10px;
}

.md-section-title {
  margin: 0 0 12px;
  font-size: clamp(1.75rem, 2.6vw, 2.65rem);
  font-weight: 850;
  letter-spacing: -0.024em;
  line-height: 1.2;
  color: var(--ml-text);
  text-wrap: balance;
  border: none;
  padding: 0;
}

.md-section-sub {
  margin: 0 auto;
  max-width: 780px;
  font-size: clamp(0.98rem, 1.1vw, 1.1rem);
  line-height: 1.68;
  color: var(--ml-text-2);
}

/* === SECTION 3: ASYMMETRIC BENTO GRID === */
.md-bento-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: clamp(16px, 1.4vw, 24px);
}

.md-span-7 { grid-column: span 7; }
.md-span-5 { grid-column: span 5; }
.md-span-4 { grid-column: span 4; }
.md-span-12 { grid-column: span 12; }

.md-bento-card {
  position: relative;
  overflow: hidden;
  border-radius: 24px;
  padding: clamp(22px, 2vw, 32px);
  background: var(--ml-surface);
  border: 1px solid var(--ml-border);
  backdrop-filter: blur(16px);
  display: flex;
  flex-direction: column;
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
}

.md-bento-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(480px circle at var(--mx, 50%) var(--my, 50%), rgba(139, 110, 255, 0.18), transparent 60%);
  opacity: 0;
  transition: opacity 0.25s ease;
  pointer-events: none;
}

.md-bento-card:hover {
  transform: translateY(-4px);
  border-color: var(--ml-border-hover);
  box-shadow: 0 24px 60px -22px rgba(124, 92, 255, 0.36);
}

.md-bento-card:hover::before { opacity: 1; }
.md-bento-card > * { position: relative; z-index: 1; }

.md-bento-featured {
  background:
    radial-gradient(circle at 100% 0%, rgba(124, 92, 255, 0.18), transparent 48%),
    var(--ml-surface);
}

.md-bento-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.md-bento-icon {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.md-bento-top .md-bento-icon { margin-bottom: 0; }
.md-bento-icon svg { width: 23px; height: 23px; }

.md-bento-icon.purple { background: rgba(124, 92, 255, 0.16); color: #a78bfa; border: 1px solid rgba(139, 110, 255, 0.36); }
.md-bento-icon.cyan { background: rgba(56, 189, 248, 0.16); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.36); }
.md-bento-icon.indigo { background: rgba(99, 102, 241, 0.16); color: #818cf8; border: 1px solid rgba(99, 102, 241, 0.36); }
.md-bento-icon.emerald { background: rgba(16, 185, 129, 0.16); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.36); }
.md-bento-icon.amber { background: rgba(245, 158, 11, 0.16); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.36); }
.md-bento-icon.pink { background: rgba(236, 72, 153, 0.16); color: #f472b6; border: 1px solid rgba(236, 72, 153, 0.36); }

.md-bento-card h3 { margin: 0 0 10px; font-size: clamp(1.15rem, 1.25vw, 1.32rem); font-weight: 780; color: var(--ml-text); }
.md-bento-card p { margin: 0 0 16px; font-size: 0.94rem; line-height: 1.72; color: var(--ml-text-2); }
.md-bento-card code { padding: 1px 6px; border-radius: 6px; font-size: 0.84em; background: rgba(124, 92, 255, 0.16); color: var(--ml-brand); }

.md-mode-switch { display: inline-flex; padding: 3px; border-radius: 10px; background: var(--ml-surface-soft); border: 1px solid var(--ml-border); }
.md-mode-switch button { padding: 6px 12px; border: none; border-radius: 7px; background: transparent; color: var(--ml-text-2); font-size: 0.78rem; font-weight: 650; cursor: pointer; transition: all 0.18s ease; }
.md-mode-switch button.active { background: linear-gradient(135deg, #7c5cff, #6366f1); color: #fff; }

.md-bento-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
.md-bento-tags span { font-size: 0.78rem; padding: 4px 11px; border-radius: 999px; background: var(--ml-surface-soft); border: 1px solid var(--ml-border); color: var(--ml-text-2); }
.md-bento-link { margin-top: auto; display: inline-flex; align-items: center; font-size: 0.9rem; font-weight: 650; color: var(--ml-brand); text-decoration: none; }
.md-bento-link:hover { color: var(--ml-cyan); }

.md-mini-signal { display: flex; flex-direction: column; gap: 4px; margin-bottom: 18px; padding: 14px 16px; border-radius: 14px; background: rgba(124, 92, 255, 0.06); border: 1px solid var(--ml-border); }
.sig-step { display: flex; align-items: center; gap: 10px; font-size: 0.84rem; font-weight: 600; color: var(--ml-text); }
.sig-dot { width: 9px; height: 9px; border-radius: 999px; background: #8b6eff; box-shadow: 0 0 10px #8b6eff; }
.sig-dot.cyan { background: #38bdf8; box-shadow: 0 0 10px #38bdf8; }
.sig-dot.green { background: #10b981; box-shadow: 0 0 10px #10b981; }
.sig-line { width: 2px; height: 12px; margin-left: 3.5px; background: linear-gradient(180deg, rgba(139, 110, 255, 0.65), rgba(56, 189, 248, 0.65)); }

.md-mem-meter { margin-top: auto; display: flex; flex-direction: column; gap: 7px; font-size: 0.8rem; color: var(--ml-text-2); }
.md-mem-bar { height: 8px; border-radius: 999px; background: rgba(148, 163, 184, 0.18); overflow: hidden; }
.md-mem-fill { width: 22%; height: 100%; border-radius: 999px; background: linear-gradient(90deg, #10b981, #38bdf8); }

.md-bento-wide {
  display: grid;
  grid-template-columns: 1.3fr 0.9fr;
  gap: 32px;
  align-items: center;
  background: radial-gradient(circle at 86% 50%, rgba(56, 189, 248, 0.16), transparent 52%), var(--ml-surface);
}
.md-bento-wide p { margin-bottom: 0; }

.md-tg-card { padding: 20px 22px; border-radius: 16px; background: rgba(7, 10, 22, 0.88); border: 1px solid rgba(56, 189, 248, 0.32); color: #e2e8f0; display: flex; flex-direction: column; gap: 10px; }
.md-tg-title { font-weight: 750; font-size: 0.98rem; color: #6ee7b7; padding-bottom: 8px; border-bottom: 1px solid rgba(148, 163, 184, 0.15); }
.md-tg-line { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; font-size: 0.86rem; }
.md-tg-line span { color: #94a3b8; white-space: nowrap; flex-shrink: 0; }
.md-tg-line strong { text-align: right; min-width: 0; }

/* === SECTION 4: PANORAMIC ANIMATED PIPELINE === */
.md-pipeline-track {
  position: relative;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: clamp(14px, 1.3vw, 22px);
}

.md-beam-line {
  position: absolute;
  top: 38px;
  left: 5%;
  right: 5%;
  height: 2px;
  background: linear-gradient(90deg, rgba(124, 92, 255, 0.3), rgba(56, 189, 248, 0.55), rgba(16, 185, 129, 0.45));
  overflow: hidden;
  z-index: 0;
}

.md-beam-pulse {
  display: block;
  width: 220px;
  height: 100%;
  background: linear-gradient(90deg, transparent, #38bdf8, #ffffff, transparent);
  animation: beamTravel 3.4s linear infinite;
}

@keyframes beamTravel {
  from { transform: translateX(-240px); }
  to { transform: translateX(1800px); }
}

.md-pipe-node {
  position: relative;
  z-index: 1;
  padding: clamp(18px, 1.6vw, 24px);
  border-radius: 20px;
  background: var(--ml-surface-strong);
  border: 1px solid var(--ml-border);
  backdrop-filter: blur(14px);
  transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
}

.md-pipe-node:hover {
  transform: translateY(-4px);
  border-color: var(--ml-border-hover);
  box-shadow: 0 18px 42px -18px rgba(124, 92, 255, 0.38);
}

.md-pipe-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 14px; }
.md-pipe-num { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 10px; font-size: 0.8rem; font-weight: 800; color: #fff; background: linear-gradient(135deg, #7c5cff, #0ea5e9); box-shadow: 0 6px 18px rgba(124, 92, 255, 0.4); }
.md-pipe-tag { font-size: 0.72rem; padding: 3px 9px; border-radius: 999px; background: rgba(139, 110, 255, 0.16); color: var(--ml-brand); font-weight: 650; }
.md-pipe-node h4 { margin: 0 0 8px; font-size: 1.04rem; font-weight: 750; color: var(--ml-text); }
.md-pipe-node p { margin: 0; font-size: 0.86rem; line-height: 1.64; color: var(--ml-text-2); }

/* === SECTION 5: FULL-BLEED 100VW MARQUEE === */
.md-marquee-section { padding-top: 36px; padding-bottom: 44px; }

.md-marquee-shell {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 14px;
  mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
}

.md-marquee-row { overflow: hidden; display: flex; }
.md-marquee-track { display: flex; gap: 14px; width: max-content; animation: marqueeLeft 42s linear infinite; }
.md-marquee-row.reverse .md-marquee-track { animation: marqueeRight 46s linear infinite; }
.md-marquee-shell:hover .md-marquee-track { animation-play-state: paused; }

@keyframes marqueeLeft {
  from { transform: translateX(0); }
  to { transform: translateX(-33.333%); }
}

@keyframes marqueeRight {
  from { transform: translateX(-33.333%); }
  to { transform: translateX(0); }
}

.md-eco-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 20px;
  border-radius: 999px;
  background: var(--ml-surface);
  border: 1px solid var(--ml-border);
  font-size: 0.9rem;
  font-weight: 650;
  color: var(--ml-text);
  white-space: nowrap;
}

.eco-dot { width: 7px; height: 7px; border-radius: 999px; background: #8b6eff; }
.md-eco-pill.cyan .eco-dot { background: #38bdf8; }

/* === SECTION 6: QUICK DEPLOY TERMINAL === */
.md-deploy-split {
  display: grid;
  grid-template-columns: 0.92fr 1.08fr;
  gap: clamp(28px, 3vw, 56px);
  align-items: center;
}

.md-deploy-title { margin: 0 0 14px; font-size: clamp(1.75rem, 2.7vw, 2.6rem); font-weight: 850; line-height: 1.2; color: var(--ml-text); border: none; padding: 0; }
.md-deploy-desc { margin: 0 0 20px; font-size: 1rem; line-height: 1.75; color: var(--ml-text-2); }
.md-deploy-desc code { padding: 2px 6px; border-radius: 6px; background: rgba(124, 92, 255, 0.16); color: var(--ml-brand); }
.md-deploy-checks { list-style: none; padding: 0; margin: 0 0 28px; display: flex; flex-direction: column; gap: 11px; }
.md-deploy-checks li { position: relative; padding-left: 24px; font-size: 0.94rem; color: var(--ml-text-2); line-height: 1.58; }
.md-deploy-checks li::before { content: '✓'; position: absolute; left: 0; top: 0; color: #10b981; font-weight: 800; }
.md-deploy-links { display: flex; flex-wrap: wrap; gap: 12px; }

.md-terminal-card {
  border-radius: 22px;
  overflow: hidden;
  background: #060913;
  border: 1px solid rgba(139, 110, 255, 0.4);
  box-shadow: var(--ml-shadow);
}

.md-terminal-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; padding: 13px 16px; background: rgba(17, 22, 42, 0.96); border-bottom: 1px solid rgba(148, 163, 184, 0.14); }
.md-terminal-tabs { display: flex; flex-wrap: wrap; gap: 6px; }
.md-nas-tab { padding: 6px 12px; border-radius: 8px; border: 1px solid transparent; background: transparent; color: #94a3b8; font-size: 0.8rem; font-weight: 650; cursor: pointer; transition: all 0.16s ease; }
.md-nas-tab:hover { color: #fff; }
.md-nas-tab.active { color: #fff; background: rgba(124, 92, 255, 0.3); border-color: rgba(139, 110, 255, 0.6); }

.md-copy-chip { padding: 6px 13px; border-radius: 8px; border: 1px solid rgba(56, 189, 248, 0.45); background: rgba(56, 189, 248, 0.15); color: #7dd3fc; font-size: 0.8rem; font-weight: 650; cursor: pointer; transition: all 0.16s ease; }
.md-copy-chip:hover { background: rgba(56, 189, 248, 0.25); }
.md-copy-chip.copied { border-color: rgba(16, 185, 129, 0.55); background: rgba(16, 185, 129, 0.22); color: #6ee7b7; }
.md-terminal-meta { display: flex; justify-content: space-between; align-items: center; padding: 8px 18px; font-size: 0.76rem; color: #64748b; font-family: var(--vp-font-family-mono); border-bottom: 1px solid rgba(148, 163, 184, 0.08); }
.md-terminal-badge { color: #a78bfa; }
.md-terminal-code { margin: 0; padding: 18px 20px 22px; font-family: var(--vp-font-family-mono); font-size: 0.84rem; line-height: 1.68; color: #e2e8f0; overflow-x: auto; background: transparent; }

/* === SECTION 7: CTA BANNER === */
.md-cta-section { padding: 32px 0 18px; }

.md-cta-banner {
  position: relative;
  overflow: hidden;
  text-align: center;
  padding: clamp(48px, 5vw, 72px) 28px;
  border-radius: 28px;
  background:
    radial-gradient(circle at 50% 0%, rgba(124, 92, 255, 0.32), transparent 58%),
    radial-gradient(circle at 82% 100%, rgba(56, 189, 248, 0.22), transparent 55%),
    var(--ml-surface-strong);
  border: 1px solid rgba(139, 110, 255, 0.38);
  box-shadow: var(--ml-shadow);
}

.md-cta-banner h2 { margin: 0 0 12px; font-size: clamp(1.8rem, 3vw, 2.8rem); font-weight: 850; color: var(--ml-text); text-wrap: balance; border: none; padding: 0; }
.md-cta-banner p { max-width: 660px; margin: 0 auto 30px; font-size: 1.05rem; color: var(--ml-text-2); }
.md-cta-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }

/* === RESPONSIVE === */
@media (max-width: 1080px) {
  .md-window-body { grid-template-columns: 1fr; }
  .md-mock-sidebar { display: none; }
  .md-span-7, .md-span-5, .md-span-4 { grid-column: span 6; }
  .md-bento-wide { grid-template-columns: 1fr; }
  .md-pipeline-track { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .md-beam-line { display: none; }
  .md-deploy-split { grid-template-columns: 1fr; }
}

@media (max-width: 680px) {
  .md-landing {
    padding-bottom: 44px;
  }

  .md-container {
    max-width: 100%;
    padding: 0 14px;
  }

  /* Hero: crisp single-line pill, softened backdrop, balanced 1+2+2 CTA grid */
  .md-hero {
    padding: 24px 0 22px;
  }

  .md-hero-cinema-bg {
    inset: -16px -8vw -10px;
    gap: 12px;
    transform: perspective(1000px) rotateX(13deg) scale(1.08);
    opacity: 0.48;
  }

  .md-cinema-group {
    gap: 11px;
    padding-right: 11px;
  }

  .md-cinema-group img {
    width: 118px;
    border-radius: 10px;
  }

  .md-cinema-strip.strip-a {
    animation-duration: 54s;
  }

  .md-cinema-strip.strip-b {
    animation-duration: 62s;
  }

  .md-cinema-strip.strip-c {
    animation-duration: 58s;
  }

  .md-cinema-strip.strip-d {
    display: flex;
    animation: cinemaDriftRight 66s linear infinite;
  }

  .md-cinema-vignette {
    background:
      radial-gradient(ellipse 68% 36% at 50% 41%, rgba(4, 5, 12, 0.72) 0%, rgba(4, 5, 12, 0.34) 55%, rgba(4, 5, 12, 0.06) 86%, rgba(4, 5, 12, 0.28) 100%),
      linear-gradient(180deg, rgba(4, 5, 12, 0.45) 0%, rgba(4, 5, 12, 0.04) 20%, rgba(4, 5, 12, 0.08) 76%, #04050c 100%);
  }

  .md-pill-badge {
    max-width: 100%;
    padding: 6px 11px 6px 10px;
    gap: 6px;
    font-size: 0.74rem;
    margin-bottom: 16px;
  }

  .md-pill-dot,
  .md-pill-tag,
  .md-pill-arrow {
    flex-shrink: 0;
  }

  .md-pill-tag {
    white-space: nowrap;
  }

  .md-pill-text {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .md-hero-brand-row {
    margin-bottom: 12px;
  }

  .md-logo-halo {
    padding: 4px;
    border-radius: 22px;
  }

  .md-hero-logo {
    width: 64px;
    height: 64px;
    border-radius: 18px;
  }

  .md-hero-title {
    margin-bottom: 14px;
    gap: 6px;
  }

  .md-hero-wordmark {
    font-size: clamp(2.55rem, 11.5vw, 3.25rem);
  }

  .md-hero-headline {
    font-size: 1.24rem;
    line-height: 1.32;
    padding: 0 4px;
    text-shadow: 0 2px 18px rgba(4, 5, 12, 0.85);
  }

  .md-hero-subtitle {
    font-size: 0.87rem;
    line-height: 1.66;
    margin-bottom: 18px;
    padding: 10px 14px;
    border-radius: 14px;
    background: rgba(6, 9, 20, 0.62);
    border: 1px solid rgba(148, 163, 184, 0.16);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    text-wrap: pretty;
  }

  .md-hero-actions {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
    margin-bottom: 22px;
  }

  .md-hero-actions .md-btn {
    width: 100%;
    height: 43px;
    padding: 0 10px;
    border-radius: 12px;
    font-size: 0.84rem;
    gap: 6px;
    white-space: nowrap;
  }

  .md-hero-actions .md-btn-primary {
    grid-column: 1 / -1;
    height: 46px;
    font-size: 0.93rem;
  }

  .md-metric-sep {
    display: none;
  }

  .md-metrics-bar {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    padding: 10px;
    border-radius: 16px;
  }

  .md-metric {
    padding: 10px 8px;
    border-radius: 11px;
    background: var(--ml-surface-soft);
    border: 1px solid var(--ml-border);
    text-align: center;
  }

  .md-metric-val {
    font-size: 0.86rem;
  }

  .md-metric-label {
    font-size: 0.7rem;
    line-height: 1.32;
  }

  /* Showcase Stage: compact 2x2 tabs + clean mobile window */
  .md-showcase-section {
    padding: 8px 0 44px;
  }

  .md-showcase-tabs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-bottom: 16px;
  }

  .md-tab-btn {
    width: 100%;
    flex-direction: column;
    justify-content: center;
    gap: 4px;
    padding: 10px 8px;
    border-radius: 12px;
    font-size: 0.83rem;
    text-align: center;
  }

  .md-tab-badge {
    font-size: 0.66rem;
    padding: 1px 7px;
  }

  .md-window-border-beam {
    border-radius: 18px;
  }

  .md-window {
    border-radius: 16.5px;
  }

  .md-window-chrome {
    padding: 9px 12px;
    gap: 8px;
  }

  .md-window-dots {
    gap: 5px;
    flex-shrink: 0;
  }

  .md-window-dots .dot {
    width: 9px;
    height: 9px;
  }

  .md-window-url {
    min-width: 0;
    max-width: calc(100% - 46px);
    padding: 3px 10px;
    font-size: 0.7rem;
    gap: 6px;
  }

  .md-window-url span:last-child {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .md-window-status {
    display: none;
  }

  .md-window-body {
    min-height: 0;
  }

  .md-mock-canvas {
    padding: 14px 12px;
  }

  .md-pane-head {
    margin-bottom: 12px;
    gap: 8px;
  }

  .md-pane-eyebrow {
    font-size: 0.66rem;
  }

  .md-pane-title {
    font-size: 0.98rem;
    line-height: 1.35;
  }

  .md-chip {
    font-size: 0.68rem;
    padding: 3px 8px;
  }

  .md-poster-toolbar {
    gap: 8px;
    margin-bottom: 10px;
  }

  .md-genre-pills {
    width: 100%;
    flex-wrap: nowrap;
    overflow-x: auto;
    padding-bottom: 2px;
    scrollbar-width: none;
  }

  .md-genre-pills::-webkit-scrollbar {
    display: none;
  }

  .md-genre-btn {
    flex-shrink: 0;
    padding: 5px 10px;
    font-size: 0.74rem;
  }

  .md-scroll-hint {
    font-size: 0.7rem;
    line-height: 1.4;
  }

  .md-poster-scroll {
    max-height: 380px;
    padding: 2px 6px 24px 0;
  }

  .md-poster-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .md-poster-art {
    padding: 7px;
    border-radius: 10px;
  }

  .md-poster-name {
    font-size: 0.78rem;
  }

  /* In-flow mobile quick-preview card (never overflows upward!) */
  .md-poster-drawer {
    position: relative;
    left: auto;
    right: auto;
    bottom: auto;
    margin-top: 12px;
    padding: 13px;
    gap: 10px;
    flex-direction: column;
    align-items: stretch;
    border-radius: 14px;
  }

  .md-drawer-img {
    display: none;
  }

  .md-drawer-top {
    gap: 6px;
    margin-bottom: 6px;
  }

  .md-drawer-info h4 {
    font-size: 0.96rem;
    margin-bottom: 8px;
  }

  .md-drawer-specs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .md-drawer-specs strong {
    font-size: 0.76rem;
  }

  .md-client-strip {
    padding: 8px 10px;
    gap: 6px;
  }

  .md-client-label {
    width: 100%;
    font-size: 0.72rem;
    margin-right: 0;
  }

  .md-client-pill {
    font-size: 0.7rem;
    padding: 2px 8px;
  }

  .md-archive-presets,
  .md-pipeline-track,
  .md-pt-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .md-preset-mini {
    padding: 13px;
  }

  .md-flow-preview {
    padding: 12px;
    gap: 8px;
  }

  .md-flow-box {
    padding: 9px 10px;
    gap: 6px;
  }

  .md-flow-box code {
    font-size: 0.72rem;
    overflow-wrap: anywhere;
  }

  .md-event-row {
    padding: 11px 12px;
  }

  .md-event-path {
    font-size: 0.72rem;
    overflow-wrap: anywhere;
  }

  .md-event-out {
    font-size: 0.75rem;
  }

  .md-showcase-caption {
    margin-top: 14px;
    font-size: 0.84rem;
    line-height: 1.58;
  }

  /* Section Headings & Bento Grid */
  .md-section {
    padding: 40px 0;
  }

  .md-section-header {
    margin-bottom: 24px;
  }

  .md-section-title {
    font-size: 1.44rem;
    line-height: 1.28;
  }

  .md-section-sub {
    font-size: 0.88rem;
    line-height: 1.62;
  }

  .md-bento-grid {
    gap: 12px;
  }

  .md-span-7,
  .md-span-5,
  .md-span-4,
  .md-span-12 {
    grid-column: span 12;
  }

  .md-bento-card {
    padding: 18px 15px;
    border-radius: 18px;
  }

  .md-bento-card h3 {
    font-size: 1.06rem;
    line-height: 1.35;
  }

  .md-bento-card p {
    font-size: 0.88rem;
    line-height: 1.64;
  }

  .md-mode-switch {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .md-mode-switch button {
    padding: 7px 8px;
    font-size: 0.76rem;
    text-align: center;
  }

  .md-bento-wide {
    gap: 18px;
  }

  .md-tg-card {
    padding: 14px;
    gap: 8px;
    border-radius: 14px;
  }

  .md-tg-title {
    font-size: 0.9rem;
  }

  .md-tg-line {
    font-size: 0.78rem;
    gap: 10px;
  }

  /* Pipeline & Marquee */
  .md-pipe-node {
    padding: 16px;
    border-radius: 16px;
  }

  .md-marquee-section {
    padding-top: 26px;
    padding-bottom: 32px;
  }

  .md-eco-pill {
    padding: 8px 14px;
    font-size: 0.8rem;
  }

  /* Quick Deploy Section */
  .md-deploy-split {
    gap: 20px;
  }

  .md-deploy-title {
    font-size: 1.46rem;
    line-height: 1.28;
  }

  .md-deploy-desc {
    font-size: 0.88rem;
    line-height: 1.66;
    margin-bottom: 16px;
  }

  .md-deploy-checks {
    gap: 8px;
    margin-bottom: 20px;
  }

  .md-deploy-checks li {
    font-size: 0.85rem;
    padding-left: 20px;
  }

  .md-deploy-links {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }

  .md-deploy-links .md-btn {
    width: 100%;
    height: 43px;
    padding: 0 10px;
    border-radius: 12px;
    font-size: 0.82rem;
    white-space: nowrap;
  }

  .md-deploy-links .md-btn-primary {
    grid-column: 1 / -1;
    height: 46px;
    font-size: 0.9rem;
  }

  .md-terminal-card {
    border-radius: 16px;
  }

  .md-terminal-head {
    flex-direction: column;
    align-items: stretch;
    padding: 10px 12px;
    gap: 8px;
  }

  .md-terminal-tabs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
  }

  .md-nas-tab {
    padding: 7px 6px;
    font-size: 0.76rem;
    text-align: center;
    background: rgba(255, 255, 255, 0.04);
  }

  .md-copy-chip {
    width: 100%;
    padding: 8px 12px;
    text-align: center;
  }

  .md-terminal-meta {
    padding: 7px 12px;
    font-size: 0.72rem;
  }

  .md-terminal-code {
    padding: 12px 12px 14px;
    font-size: 0.73rem;
    line-height: 1.56;
  }

  /* Bottom CTA Banner: clean 1+2+2 grid */
  .md-cta-section {
    padding: 20px 0 8px;
  }

  .md-cta-banner {
    padding: 30px 16px;
    border-radius: 20px;
  }

  .md-cta-banner h2 {
    font-size: 1.44rem;
    line-height: 1.32;
    margin-bottom: 10px;
  }

  .md-cta-banner p {
    font-size: 0.88rem;
    line-height: 1.62;
    margin-bottom: 22px;
  }

  .md-cta-actions {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }

  .md-cta-actions .md-btn {
    width: 100%;
    height: 43px;
    padding: 0 10px;
    border-radius: 12px;
    font-size: 0.8rem;
    white-space: nowrap;
  }

  .md-cta-actions .md-btn-primary {
    grid-column: 1 / -1;
    height: 46px;
    font-size: 0.92rem;
  }
}
</style>

<!-- Unscoped Light-Mode Theme Overrides (avoids Vue scoped nested :not() parser truncation) -->
<style>
html:not(.dark) .md-landing {
  --ml-bg: #f4f6fc;
  --ml-surface: rgba(255, 255, 255, 0.9);
  --ml-surface-strong: rgba(255, 255, 255, 0.97);
  --ml-surface-soft: rgba(79, 70, 229, 0.06);
  --ml-border: rgba(99, 102, 241, 0.17);
  --ml-border-hover: rgba(109, 40, 217, 0.48);
  --ml-text: #0f172a;
  --ml-text-2: #334155;
  --ml-text-3: #64748b;
  --ml-brand: #6d28d9;
  --ml-shadow: 0 28px 76px -22px rgba(30, 27, 75, 0.22);
}

html:not(.dark) .md-landing .md-aurora {
  opacity: 0.25;
}

html:not(.dark) .md-landing .md-grid-layer {
  background-image:
    linear-gradient(rgba(79, 70, 229, 0.075) 1px, transparent 1px),
    linear-gradient(90deg, rgba(79, 70, 229, 0.075) 1px, transparent 1px);
}

html:not(.dark) .md-landing .md-stars-layer {
  opacity: 0;
}

html:not(.dark) .md-landing .md-hero-cinema-bg {
  opacity: 0.44;
}

html:not(.dark) .md-landing .md-cinema-group img {
  border: 1px solid rgba(255, 255, 255, 0.72);
  filter: saturate(1.22) contrast(1.06) brightness(0.98);
  box-shadow: 0 14px 32px rgba(30, 27, 75, 0.22);
}

html:not(.dark) .md-landing .md-cinema-vignette {
  background:
    radial-gradient(ellipse 38% 60% at 50% 46%, rgba(244, 246, 252, 0.96) 0%, rgba(244, 246, 252, 0.78) 44%, rgba(244, 246, 252, 0.1) 76%, rgba(244, 246, 252, 0.34) 100%),
    linear-gradient(180deg, rgba(244, 246, 252, 0.76) 0%, rgba(244, 246, 252, 0.08) 24%, rgba(244, 246, 252, 0.16) 74%, #f4f6fc 100%);
}

html:not(.dark) .md-landing .md-pill-badge {
  background: rgba(255, 255, 255, 0.92);
  border-color: rgba(109, 40, 217, 0.28);
  box-shadow: 0 8px 24px -10px rgba(79, 70, 229, 0.22);
}

html:not(.dark) .md-landing .md-pill-tag {
  color: #6d28d9;
}

html:not(.dark) .md-landing .md-logo-halo {
  box-shadow:
    0 16px 40px rgba(109, 40, 217, 0.26),
    0 0 64px rgba(14, 165, 233, 0.18);
}

html:not(.dark) .md-landing .md-hero-wordmark {
  background-image: linear-gradient(
    112deg,
    #312e81 0%,
    #6d28d9 24%,
    #0284c7 48%,
    #db2777 68%,
    #4f46e5 86%,
    #0ea5e9 100%
  );
  background-size: 260% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  filter: drop-shadow(0 6px 20px rgba(109, 40, 217, 0.18));
}

html:not(.dark) .md-landing .md-hero-wordmark.is-hovered {
  background-image:
    radial-gradient(
      180px circle at var(--wx, 50%) var(--wy, 50%),
      #f43f5e 0%,
      #f59e0b 28%,
      #06b6d4 58%,
      rgba(109, 40, 217, 0) 86%
    ),
    linear-gradient(
      105deg,
      hsl(calc(var(--whue, 255) * 1deg), 84%, 44%) 0%,
      hsl(calc((var(--whue, 255) + 58) * 1deg), 86%, 46%) 50%,
      hsl(calc((var(--whue, 255) + 122) * 1deg), 88%, 42%) 100%
    );
  background-size: 100% 100%, 100% 100%;
  background-position: center, center;
  filter: drop-shadow(0 10px 28px hsla(var(--whue, 255), 88%, 50%, 0.34));
}

html:not(.dark) .md-landing .md-btn-glass,
html:not(.dark) .md-landing .md-btn-subtle {
  background: rgba(255, 255, 255, 0.9);
  color: #1e293b;
  border-color: rgba(99, 102, 241, 0.22);
  box-shadow: 0 6px 18px -10px rgba(30, 27, 75, 0.18);
}

html:not(.dark) .md-landing .md-btn-glass:hover,
html:not(.dark) .md-landing .md-btn-subtle:hover {
  background: #ffffff;
  color: #4f46e5;
  border-color: rgba(109, 40, 217, 0.45);
}

html:not(.dark) .md-landing .md-metrics-bar {
  background: rgba(255, 255, 255, 0.92);
  border-color: rgba(99, 102, 241, 0.2);
  box-shadow: 0 18px 42px -20px rgba(30, 27, 75, 0.18);
}

html:not(.dark) .md-landing .md-tab-btn {
  background: rgba(255, 255, 255, 0.9);
  color: #334155;
  border-color: rgba(99, 102, 241, 0.2);
  box-shadow: 0 6px 18px -12px rgba(30, 27, 75, 0.16);
}

html:not(.dark) .md-landing .md-tab-btn .md-tab-badge {
  background: rgba(109, 40, 217, 0.1);
  color: #5b21b6;
}

html:not(.dark) .md-landing .md-tab-btn.active {
  color: #ffffff;
  background: linear-gradient(135deg, #7c5cff, #4f46e5);
}

html:not(.dark) .md-landing .md-tab-btn.active .md-tab-badge {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
}

html:not(.dark) .md-landing .md-stage-glow {
  opacity: 0.52;
}

html:not(.dark) .md-landing .md-bento-card,
html:not(.dark) .md-landing .md-pipe-node,
html:not(.dark) .md-landing .md-eco-pill {
  box-shadow: 0 14px 36px -22px rgba(30, 27, 75, 0.16);
}

html:not(.dark) .md-landing .md-bento-icon.purple { color: #6d28d9; }
html:not(.dark) .md-landing .md-bento-icon.cyan { color: #0284c7; }
html:not(.dark) .md-landing .md-bento-icon.indigo { color: #4f46e5; }
html:not(.dark) .md-landing .md-bento-icon.emerald { color: #059669; }
html:not(.dark) .md-landing .md-bento-icon.amber { color: #d97706; }
html:not(.dark) .md-landing .md-bento-icon.pink { color: #db2777; }

html:not(.dark) .md-landing .md-cta-banner {
  background:
    radial-gradient(circle at 50% 0%, rgba(124, 92, 255, 0.14), transparent 58%),
    radial-gradient(circle at 82% 100%, rgba(56, 189, 248, 0.14), transparent 55%),
    rgba(255, 255, 255, 0.96);
  border-color: rgba(109, 40, 217, 0.24);
}

@media (max-width: 680px) {
  html:not(.dark) .md-landing .md-hero-cinema-bg {
    opacity: 0.5;
  }

  html:not(.dark) .md-landing .md-cinema-vignette {
    background:
      radial-gradient(ellipse 68% 36% at 50% 41%, rgba(244, 246, 252, 0.76) 0%, rgba(244, 246, 252, 0.36) 55%, rgba(244, 246, 252, 0.06) 86%, rgba(244, 246, 252, 0.24) 100%),
      linear-gradient(180deg, rgba(244, 246, 252, 0.48) 0%, rgba(244, 246, 252, 0.04) 20%, rgba(244, 246, 252, 0.08) 76%, #f4f6fc 100%);
  }

  html:not(.dark) .md-landing .md-hero-headline {
    text-shadow: 0 1px 14px rgba(244, 246, 252, 0.98), 0 0 28px rgba(244, 246, 252, 0.95);
  }

  html:not(.dark) .md-landing .md-hero-subtitle {
    background: rgba(255, 255, 255, 0.8);
    border-color: rgba(99, 102, 241, 0.18);
    box-shadow: 0 10px 26px -14px rgba(30, 27, 75, 0.18);
  }
}
</style>
