<script setup lang="ts">
import { ref, computed } from 'vue'

type ShowcaseTabId = 'builtin' | 'archive' | 'strm' | 'ptsites'
type NasPresetId = 'generic' | 'ugreen' | 'fnos' | 'synology'
type BuiltinModeId = 'readonly' | 'standalone'
type PosterGenreId = 'all' | 'drama' | 'scifi' | 'anime'

const activeTab = ref<ShowcaseTabId>('builtin')
const activeNas = ref<NasPresetId>('generic')
const builtinMode = ref<BuiltinModeId>('readonly')
const activeGenre = ref<PosterGenreId>('all')
const copied = ref(false)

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
    desc: 'SQLite WAL 驱动，百万级剧集秒开，兼容主流 Emby 生态客户端 302 满速直连。'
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
    desc: '监听 115 生活事件与 CD2 Webhook 秒级增量生成，自动同步剧集根目录海报与 NFO。'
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

const posterItems: Array<{
  rank: number
  title: string
  year: string
  rating: string
  quality: string
  category: string
  genre: Exclude<PosterGenreId, 'all'>
  poster: string
}> = [
  { rank: 1, title: '肖申克的救赎', year: '1994', rating: '9.7', quality: '4K HDR', category: '剧情', genre: 'drama', poster: '/posters/top01.jpg' },
  { rank: 2, title: '霸王别姬', year: '1993', rating: '9.6', quality: '4K Remux', category: '剧情', genre: 'drama', poster: '/posters/top02.jpg' },
  { rank: 3, title: '泰坦尼克号', year: '1997', rating: '9.5', quality: '4K DV', category: '剧情', genre: 'drama', poster: '/posters/top03.jpg' },
  { rank: 4, title: '阿甘正传', year: '1994', rating: '9.5', quality: '4K DV', category: '剧情', genre: 'drama', poster: '/posters/top04.jpg' },
  { rank: 5, title: '千与千寻', year: '2001', rating: '9.4', quality: '4K Remux', category: '动画', genre: 'anime', poster: '/posters/top05.jpg' },
  { rank: 6, title: '星际穿越', year: '2014', rating: '9.4', quality: '4K IMAX', category: '科幻', genre: 'scifi', poster: '/posters/top06.jpg' },
  { rank: 7, title: '美丽人生', year: '1997', rating: '9.5', quality: '4K HDR', category: '剧情', genre: 'drama', poster: '/posters/top07.jpg' },
  { rank: 8, title: '这个杀手不太冷', year: '1994', rating: '9.4', quality: '4K Remux', category: '犯罪', genre: 'scifi', poster: '/posters/top08.jpg' },
  { rank: 9, title: '盗梦空间', year: '2010', rating: '9.4', quality: '4K DV', category: '科幻', genre: 'scifi', poster: '/posters/top09.jpg' },
  { rank: 10, title: '楚门的世界', year: '1998', rating: '9.4', quality: '4K HDR', category: '科幻', genre: 'scifi', poster: '/posters/top10.jpg' },
  { rank: 11, title: '辛德勒的名单', year: '1993', rating: '9.5', quality: '4K Remux', category: '剧情', genre: 'drama', poster: '/posters/top11.jpg' },
  { rank: 12, title: '忠犬八公的故事', year: '2009', rating: '9.4', quality: '4K HDR', category: '剧情', genre: 'drama', poster: '/posters/top12.jpg' },
  { rank: 13, title: '海上钢琴师', year: '1998', rating: '9.3', quality: '4K Remux', category: '剧情', genre: 'drama', poster: '/posters/top13.jpg' },
  { rank: 14, title: '疯狂动物城', year: '2016', rating: '9.3', quality: '4K DV', category: '动画', genre: 'anime', poster: '/posters/top14.jpg' },
  { rank: 15, title: '三傻大闹宝莱坞', year: '2009', rating: '9.2', quality: '4K HDR', category: '剧情', genre: 'drama', poster: '/posters/top15.jpg' },
  { rank: 16, title: '机器人总动员', year: '2008', rating: '9.3', quality: '4K DV', category: '动画', genre: 'anime', poster: '/posters/top16.jpg' },
  { rank: 17, title: '放牛班的春天', year: '2004', rating: '9.3', quality: '4K HDR', category: '剧情', genre: 'drama', poster: '/posters/top17.jpg' },
  { rank: 18, title: '控方证人', year: '1957', rating: '9.6', quality: '4K Remux', category: '悬疑', genre: 'scifi', poster: '/posters/top18.jpg' },
  { rank: 19, title: '无间道', year: '2002', rating: '9.3', quality: '4K Remux', category: '悬疑', genre: 'scifi', poster: '/posters/top19.jpg' },
  { rank: 20, title: '寻梦环游记', year: '2017', rating: '9.1', quality: '4K DV', category: '动画', genre: 'anime', poster: '/posters/top20.jpg' }
]

const filteredPosters = computed(() =>
  activeGenre.value === 'all'
    ? posterItems
    : posterItems.filter((item) => item.genre === activeGenre.value)
)

const strmEvents = [
  {
    time: '20:41:08',
    source: '115 生活事件',
    file: '/华语剧集/星际远航 (2025)/Season 1/S01E16.2160p.DV.mkv',
    output: 'S01E16.strm + tvshow.nfo + poster.jpg',
    latency: '142 ms'
  },
  {
    time: '20:41:09',
    source: 'CD2 Webhook',
    file: '/国漫/苍穹之下 (2025)/Season 2/S02E24.4K.HDR.mkv',
    output: 'S02E24.strm · 已复用本地媒体库校验',
    latency: '96 ms'
  },
  {
    time: '20:41:10',
    source: '内置影视回刷',
    file: 'POST /builtin-media/incremental-refresh',
    output: '单剧集定向刷新完成 · 0 全量扫盘 · 海报秒显',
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
    desc: '只处理变动子目录秒生 .strm，并自动同步剧集根目录 tvshow.nfo 与海报。'
  },
  {
    num: '04',
    title: '内置影视 / Emby',
    tag: 'SQLite WAL',
    desc: '侧车落地自动回刷封面简介，云端 MediaInfo 秒拉参数，支持只读第二库。'
  },
  {
    num: '05',
    title: '302 满速秒播',
    tag: '4K HDR / DV',
    desc: 'Infuse / VidHub / SenPlayer / Emby 客户端直连 8020 端口，零转码满速起播。'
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
  'Telegram Bot'
]

const marqueeRow2 = [
  '115 网盘',
  'CloudDrive2',
  '302 满速直链',
  'qBittorrent',
  '绿联 UGOS Pro',
  '飞牛 fnOS',
  '群晖 DSM',
  '极空间 ZOS',
  'Unraid',
  'Docker amd64 / arm64'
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
      - /vol1/1000/docker/clouddrive2/CloudNAS:/CloudNAS:rslave`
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
    <!-- Atmospheric Volumetric Backdrop -->
    <div class="md-backdrop" aria-hidden="true">
      <div class="md-aurora md-aurora-1"></div>
      <div class="md-aurora md-aurora-2"></div>
      <div class="md-aurora md-aurora-3"></div>
      <div class="md-grid-layer"></div>
    </div>

    <!-- SECTION 1: FLAGSHIP HERO -->
    <section class="md-hero">
      <div class="md-container md-hero-inner">
        <a href="/changelog" class="md-pill-badge">
          <span class="md-pill-dot"></span>
          <span class="md-pill-tag">v0.0.82 正式发布</span>
          <span class="md-pill-text">STRM 剧集根目录同步 &amp; PT 站点图标直迁</span>
          <svg class="md-pill-arrow" viewBox="0 0 16 16" fill="none">
            <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </a>

        <div class="md-hero-brand-row">
          <img src="/logo.svg" alt="MoviDock Logo" class="md-hero-logo" />
        </div>

        <h1 class="md-hero-title">
          <span class="md-hero-wordmark">MoviDock</span>
          <span class="md-hero-headline">下一代全栈 NAS 影视自动化与内置媒体平台</span>
        </h1>

        <p class="md-hero-subtitle">
          Go 单二进制轻量驱动 · 一站打通 <strong>115 / CloudDrive2 归档刮削</strong>、<strong>实时增量 STRM</strong>、<strong>百万级内置影视库</strong>、<strong>Emby 一键迁移</strong>与 <strong>PT 站点管理</strong>，让私人影院真正丝滑秒开。
        </p>

        <div class="md-hero-actions">
          <a href="/guide/docker-install" class="md-btn md-btn-primary">
            <svg viewBox="0 0 20 20" fill="none" class="md-btn-icon">
              <path d="M10 3.5V12.5M10 12.5L6.5 9M10 12.5L13.5 9M4 15.5H16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <span>30 秒部署 Docker</span>
          </a>
          <a href="/guide/getting-started" class="md-btn md-btn-glass">
            <span>阅读官方文档</span>
            <svg viewBox="0 0 16 16" fill="none" class="md-btn-icon-sm">
              <path d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </a>
          <a href="https://github.com/CHENDAOQUAN/MoviDock" target="_blank" rel="noopener" class="md-btn md-btn-subtle">
            <svg viewBox="0 0 24 24" fill="currentColor" class="md-btn-icon">
              <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.36 1.12 2.94.86.09-.67.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.72 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.63 1.03 2.75 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.27 10.27 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z" />
            </svg>
            <span>GitHub</span>
          </a>
          <a href="https://t.me/MoviDock" target="_blank" rel="noopener" class="md-btn md-btn-subtle">
            <svg viewBox="0 0 24 24" fill="currentColor" class="md-btn-icon">
              <path d="M21.9 4.6c.2-.9-.6-1.6-1.5-1.3L2.8 10.1c-1 .4-.9 1.8.1 2.1l4.4 1.4 10.2-6.4c.5-.3.9.1.5.5l-8.3 7.5-.3 4.4c.4 0 .7-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l2.9-15z" />
            </svg>
            <span>Telegram 群</span>
          </a>
        </div>

        <!-- Metric Trust Ribbon -->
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
            <span class="md-metric-val">amd64 / arm64</span>
            <span class="md-metric-label">全系 NAS 即拉即用</span>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 2: INTERACTIVE PRODUCT SHOWCASE WINDOW -->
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
            @click="activeTab = tab.id"
          >
            <span class="md-tab-label">{{ tab.label }}</span>
            <span class="md-tab-badge">{{ tab.badge }}</span>
          </button>
        </div>

        <div class="md-stage-wrap">
          <div class="md-stage-glow" aria-hidden="true"></div>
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
                <span>MoviDock Control Center · v0.0.82</span>
              </div>
              <div class="md-window-status">
                <span class="md-stat-chip">RAM 118 MB</span>
                <span class="md-stat-chip cyan">8020 在线</span>
              </div>
            </div>

            <!-- Window Body: Sidebar + Interactive Canvas -->
            <div class="md-window-body">
              <aside class="md-mock-sidebar" aria-hidden="true">
                <div class="md-mock-brand">
                  <img src="/logo.svg" alt="" class="md-mock-logo" />
                  <span>MoviDock</span>
                </div>
                <div class="md-mock-nav-group">影视与播放</div>
                <div class="md-mock-nav-item" :class="{ active: activeTab === 'builtin' }" @click="activeTab = 'builtin'">
                  <span class="nav-dot"></span>内置媒体
                </div>
                <div class="md-mock-nav-group">归档与串流</div>
                <div class="md-mock-nav-item" :class="{ active: activeTab === 'archive' }" @click="activeTab = 'archive'">
                  <span class="nav-dot"></span>归档刮削
                </div>
                <div class="md-mock-nav-item" :class="{ active: activeTab === 'strm' }" @click="activeTab = 'strm'">
                  <span class="nav-dot"></span>串流生成
                </div>
                <div class="md-mock-nav-group">扩展与维护</div>
                <div class="md-mock-nav-item" :class="{ active: activeTab === 'ptsites' }" @click="activeTab = 'ptsites'">
                  <span class="nav-dot"></span>站点管理
                </div>
                <div class="md-mock-sidebar-foot">
                  <span class="md-tg-mini">SQLite WAL · OK</span>
                </div>
              </aside>

              <div class="md-mock-canvas">
                <!-- TAB 1: BUILTIN MEDIA -->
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
                        @click="activeGenre = g.id"
                      >
                        {{ g.label }}
                      </button>
                    </div>
                    <span class="md-scroll-hint">↕ 支持向下滑动预览（共 {{ filteredPosters.length }} 部）</span>
                  </div>

                  <div class="md-poster-wall-wrap">
                    <div class="md-poster-scroll">
                      <div class="md-poster-grid">
                        <div v-for="item in filteredPosters" :key="item.rank" class="md-poster-card">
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
                      <code>/115/待整理/Star.Voyage.S01E16.2160p.DV.H265.mkv</code>
                    </div>
                    <div class="md-flow-arrow">→ TMDB + NFO 识别 →</div>
                    <div class="md-flow-box success">
                      <span class="md-flow-tag green">二级分类落库</span>
                      <code>/115/影视库/科幻剧集/星际远航 (2025)/Season 1/星际远航 - S01E16.mkv</code>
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

        <p class="md-showcase-caption">
          {{ showcaseTabs.find((t) => t.id === activeTab)?.desc }}
        </p>
      </div>
    </section>

    <!-- SECTION 3: ASYMMETRIC BENTO GRID -->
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
              <strong>完全替代传统媒体服务器：</strong>SQLite WAL 单文件索引轻松承载 10 万+ 分集，支持云端 MediaInfo 秒拉编码信息，一键迁移 Emby 全部收藏与观看记录后即可轻量独立运行。
            </p>
            <div class="md-bento-tags">
              <span>独立 8020 端口</span>
              <span>302 直链秒播</span>
              <span>云端 MediaInfo</span>
              <span>一键迁移 Emby</span>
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
              <div class="sig-step"><span class="sig-dot cyan"></span>增量产出 .strm + 海报</div>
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
            <h3>PT 站点管理与批量迁移</h3>
            <p>支持 Cookie / API 双鉴权管理与实时流量统计，提供两步预览批量导入已有站点凭证、RSS 与原站图标缓存，自带代理安全护栏。</p>
            <a href="/workflow/pt-sites" class="md-bento-link">查看迁移指南 →</a>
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
            <p>纯 Go 独立编译，告别笨重虚拟机内存暴涨。空闲自动释放缓存，高危覆盖与同步删提供延迟确认与二次校验。</p>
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
              <h3>内置 AI 排障助手 + Telegram 双向远控</h3>
              <p>接入 DeepSeek / Kimi / Gemini / Ollama 等任意 OpenAI 兼容模型，在面板里一句话检索日志、归档队列与全系统体检；配合 Telegram 机器人随时接收秒级入库推送与远程管理。</p>
            </div>
            <div class="md-wide-right">
              <div class="md-tg-card">
                <div class="md-tg-title">✅ STRM 实时同步已完成</div>
                <div class="md-tg-line"><span>任务</span><strong>剧集 STRM · 实时增量</strong></div>
                <div class="md-tg-line"><span>结果</span><strong>新增 3 集 · 剧集海报已回刷</strong></div>
                <div class="md-tg-line"><span>耗时</span><strong>0.18 秒 · 零全量扫盘</strong></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 4: ANIMATED 5-STAGE PIPELINE -->
    <section class="md-section">
      <div class="md-container">
        <div class="md-section-header">
          <span class="md-eyebrow">END-TO-END WORKFLOW</span>
          <h2 class="md-section-title">一条丝滑的 NAS 影视自动化闭环</h2>
          <p class="md-section-sub">从网盘转存 / PT 下载到客厅 Apple TV 秒播 4K 原盘，每一步都清晰可见、自动联动。</p>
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

    <!-- SECTION 5: ECOSYSTEM COMPATIBILITY MARQUEE -->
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
            <span v-for="(item, idx) in [...marqueeRow1, ...marqueeRow1]" :key="'r1-' + idx" class="md-eco-pill">
              <span class="eco-dot"></span>{{ item }}
            </span>
          </div>
        </div>
        <div class="md-marquee-row reverse">
          <div class="md-marquee-track">
            <span v-for="(item, idx) in [...marqueeRow2, ...marqueeRow2]" :key="'r2-' + idx" class="md-eco-pill cyan">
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
              <li>自动适配 <strong>linux/amd64</strong> 与 <strong>linux/arm64</strong>（树莓派 / ARM NAS 同样原生运行）</li>
              <li>内置引导式场景向导，已有 Emby / CloudDrive2 环境可直接复用</li>
              <li>需要自定义端口、挂载路径？使用文档内的交互式生成器一键生成</li>
            </ul>
            <div class="md-deploy-links">
              <a href="/guide/docker-install" class="md-btn md-btn-primary">打开交互式 Compose 生成器</a>
              <a href="/reference/env-and-ports" class="md-btn md-btn-glass">端口与环境变量说明</a>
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
          <p>一次部署，持续进化。加入 MoviDock 社区，获取最新版本动态、NAS 实战配置与排障支持。</p>
          <div class="md-cta-actions">
            <a href="/guide/docker-install" class="md-btn md-btn-primary">立即开始部署</a>
            <a href="https://t.me/MoviDock" target="_blank" rel="noopener" class="md-btn md-btn-glass">加入 Telegram 交流群</a>
            <a href="https://github.com/CHENDAOQUAN/MoviDock" target="_blank" rel="noopener" class="md-btn md-btn-subtle">Star on GitHub</a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* === Theme Tokens (Obsidian Cinema Dark First + Clean Light Fallback) === */
.md-landing {
  --ml-bg: #05060e;
  --ml-surface: rgba(15, 19, 36, 0.74);
  --ml-surface-strong: rgba(12, 16, 31, 0.92);
  --ml-surface-soft: rgba(255, 255, 255, 0.035);
  --ml-border: rgba(148, 163, 184, 0.16);
  --ml-border-hover: rgba(139, 110, 255, 0.52);
  --ml-text: #f8fafc;
  --ml-text-2: #a5b4cf;
  --ml-text-3: #64748b;
  --ml-brand: #8b6eff;
  --ml-cyan: #38bdf8;
  --ml-emerald: #10b981;
  --ml-shadow: 0 30px 90px -24px rgba(0, 0, 0, 0.75);

  position: relative;
  overflow: hidden;
  background: var(--ml-bg);
  color: var(--ml-text);
  padding-bottom: 64px;
}

:global(html:not(.dark)) .md-landing {
  --ml-bg: #f6f7fc;
  --ml-surface: rgba(255, 255, 255, 0.84);
  --ml-surface-strong: rgba(255, 255, 255, 0.96);
  --ml-surface-soft: rgba(15, 23, 42, 0.03);
  --ml-border: rgba(100, 116, 139, 0.2);
  --ml-border-hover: rgba(124, 92, 255, 0.55);
  --ml-text: #0f172a;
  --ml-text-2: #475569;
  --ml-text-3: #64748b;
  --ml-shadow: 0 28px 70px -24px rgba(30, 27, 75, 0.18);
}

.md-container {
  position: relative;
  z-index: 2;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

/* === Animated Volumetric Backdrop === */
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
  filter: blur(110px);
  opacity: 0.42;
  will-change: transform;
}

:global(html:not(.dark)) .md-aurora {
  opacity: 0.22;
}

.md-aurora-1 {
  top: -160px;
  left: 50%;
  width: 780px;
  height: 480px;
  transform: translateX(-55%);
  background: radial-gradient(circle, rgba(124, 92, 255, 0.78), rgba(99, 102, 241, 0.18) 65%, transparent 80%);
  animation: auroraDrift1 16s ease-in-out infinite alternate;
}

.md-aurora-2 {
  top: 120px;
  right: -120px;
  width: 560px;
  height: 460px;
  background: radial-gradient(circle, rgba(56, 189, 248, 0.58), rgba(14, 165, 233, 0.12) 65%, transparent 80%);
  animation: auroraDrift2 19s ease-in-out infinite alternate;
}

.md-aurora-3 {
  top: 420px;
  left: -140px;
  width: 520px;
  height: 420px;
  background: radial-gradient(circle, rgba(192, 38, 211, 0.36), rgba(124, 92, 255, 0.1) 65%, transparent 80%);
  animation: auroraDrift3 22s ease-in-out infinite alternate;
}

.md-grid-layer {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.065) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.065) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: radial-gradient(ellipse 85% 58% at 50% 14%, #000 35%, transparent 100%);
  -webkit-mask-image: radial-gradient(ellipse 85% 58% at 50% 14%, #000 35%, transparent 100%);
}

@keyframes auroraDrift1 {
  from { transform: translateX(-58%) translateY(0) scale(1); }
  to { transform: translateX(-44%) translateY(34px) scale(1.08); }
}

@keyframes auroraDrift2 {
  from { transform: translate(0, 0) scale(1); }
  to { transform: translate(-48px, 42px) scale(1.12); }
}

@keyframes auroraDrift3 {
  from { transform: translate(0, 0) scale(1); }
  to { transform: translate(54px, -30px) scale(1.06); }
}

/* === SECTION 1: HERO === */
.md-hero {
  padding: 58px 0 38px;
  text-align: center;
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
  padding: 6px 14px 6px 10px;
  border-radius: 999px;
  background: rgba(124, 92, 255, 0.12);
  border: 1px solid rgba(139, 110, 255, 0.36);
  color: var(--ml-text);
  text-decoration: none;
  font-size: 0.84rem;
  backdrop-filter: blur(12px);
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
  margin-bottom: 24px;
}

.md-pill-badge:hover {
  transform: translateY(-1px);
  border-color: rgba(56, 189, 248, 0.65);
  box-shadow: 0 0 28px rgba(124, 92, 255, 0.28);
}

.md-pill-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #10b981;
  box-shadow: 0 0 10px #10b981;
  animation: pulseDot 2s ease-in-out infinite;
}

.md-pill-tag {
  font-weight: 700;
  color: #c4b5fd;
}

:global(html:not(.dark)) .md-pill-tag {
  color: #6d28d9;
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
  50% { opacity: 0.55; transform: scale(1.25); }
}

.md-hero-brand-row {
  margin-bottom: 18px;
}

.md-hero-logo {
  width: 78px;
  height: 78px;
  border-radius: 22px;
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.14),
    0 18px 46px rgba(124, 92, 255, 0.42),
    0 0 80px rgba(56, 189, 248, 0.24);
  animation: floatLogo 6s ease-in-out infinite;
}

@keyframes floatLogo {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-6px); }
}

.md-hero-title {
  margin: 0 0 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  line-height: 1.14;
  letter-spacing: -0.025em;
}

.md-hero-wordmark {
  font-size: clamp(2.8rem, 6vw, 4.7rem);
  font-weight: 850;
  background: linear-gradient(115deg, #ffffff 0%, #ddd6fe 28%, #8b6eff 55%, #38bdf8 82%, #e0f2fe 100%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: shimmerGrad 8s linear infinite;
}

:global(html:not(.dark)) .md-hero-wordmark {
  background: linear-gradient(115deg, #312e81 0%, #6d28d9 40%, #0284c7 85%, #4f46e5 100%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
}

@keyframes shimmerGrad {
  0% { background-position: 0% center; }
  100% { background-position: 200% center; }
}

.md-hero-headline {
  font-size: clamp(1.5rem, 3.2vw, 2.55rem);
  font-weight: 800;
  color: var(--ml-text);
  max-width: 860px;
}

.md-hero-subtitle {
  max-width: 760px;
  margin: 0 0 32px;
  font-size: clamp(0.98rem, 1.4vw, 1.12rem);
  line-height: 1.75;
  color: var(--ml-text-2);
}

.md-hero-subtitle strong {
  color: var(--ml-text);
  font-weight: 600;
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
  height: 46px;
  padding: 0 22px;
  border-radius: 13px;
  font-size: 0.94rem;
  font-weight: 650;
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}

.md-btn-icon {
  width: 18px;
  height: 18px;
}

.md-btn-icon-sm {
  width: 15px;
  height: 15px;
}

.md-btn-primary {
  position: relative;
  overflow: hidden;
  color: #ffffff;
  background: linear-gradient(135deg, #7c5cff 0%, #6366f1 52%, #0ea5e9 100%);
  box-shadow: 0 12px 32px -6px rgba(124, 92, 255, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.26);
}

.md-btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 18px 40px -6px rgba(124, 92, 255, 0.7), 0 0 24px rgba(56, 189, 248, 0.35);
}

.md-btn-glass {
  color: var(--ml-text);
  background: var(--ml-surface);
  border: 1px solid var(--ml-border);
  backdrop-filter: blur(12px);
}

.md-btn-glass:hover {
  transform: translateY(-2px);
  border-color: var(--ml-border-hover);
  box-shadow: 0 12px 28px -8px rgba(124, 92, 255, 0.24);
}

.md-btn-subtle {
  color: var(--ml-text-2);
  background: var(--ml-surface-soft);
  border: 1px solid var(--ml-border);
}

.md-btn-subtle:hover {
  color: var(--ml-text);
  border-color: var(--ml-border-hover);
  transform: translateY(-2px);
}

/* Metrics Bar */
.md-metrics-bar {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 18px 24px;
  padding: 16px 28px;
  border-radius: 18px;
  background: var(--ml-surface);
  border: 1px solid var(--ml-border);
  backdrop-filter: blur(16px);
  box-shadow: 0 12px 36px -16px rgba(0, 0, 0, 0.45);
}

.md-metric {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.md-metric-val {
  font-size: 0.96rem;
  font-weight: 750;
  color: var(--ml-text);
}

.md-metric-label {
  font-size: 0.76rem;
  color: var(--ml-text-3);
}

.md-metric-sep {
  width: 1px;
  height: 26px;
  background: var(--ml-border);
}

/* === SECTION 2: INTERACTIVE PRODUCT SHOWCASE === */
.md-showcase-section {
  padding: 14px 0 64px;
}

.md-showcase-tabs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-bottom: 24px;
}

.md-tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 12px;
  border: 1px solid var(--ml-border);
  background: var(--ml-surface);
  color: var(--ml-text-2);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  backdrop-filter: blur(10px);
  transition: all 0.2s ease;
}

.md-tab-btn:hover {
  color: var(--ml-text);
  border-color: rgba(139, 110, 255, 0.45);
}

.md-tab-btn.active {
  color: #ffffff;
  background: linear-gradient(135deg, rgba(124, 92, 255, 0.9), rgba(79, 70, 229, 0.9));
  border-color: rgba(196, 181, 253, 0.55);
  box-shadow: 0 10px 28px -6px rgba(124, 92, 255, 0.52);
}

.md-tab-badge {
  font-size: 0.72rem;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
}

.md-stage-wrap {
  position: relative;
}

.md-stage-glow {
  position: absolute;
  inset: -16px 6% -22px;
  border-radius: 32px;
  background: radial-gradient(ellipse at 50% 0%, rgba(124, 92, 255, 0.34), rgba(56, 189, 248, 0.16) 45%, transparent 74%);
  filter: blur(36px);
  pointer-events: none;
  z-index: 0;
}

.md-window {
  position: relative;
  z-index: 1;
  border-radius: 22px;
  overflow: hidden;
  border: 1px solid rgba(139, 110, 255, 0.32);
  background: #0a0d19;
  color: #f8fafc;
  box-shadow:
    0 36px 96px -24px rgba(0, 0, 0, 0.8),
    0 0 0 1px rgba(255, 255, 255, 0.05) inset;
}

.md-window-chrome {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 18px;
  background: rgba(15, 20, 38, 0.92);
  border-bottom: 1px solid rgba(148, 163, 184, 0.14);
}

.md-window-dots {
  display: flex;
  gap: 7px;
}

.md-window-dots .dot {
  width: 11px;
  height: 11px;
  border-radius: 999px;
}

.dot.red { background: #ef4444; }
.dot.yellow { background: #f59e0b; }
.dot.green { background: #10b981; }

.md-window-url {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(148, 163, 184, 0.14);
  font-size: 0.78rem;
  color: #cbd5e1;
  font-family: var(--vp-font-family-mono);
}

.md-live-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #10b981;
  box-shadow: 0 0 8px #10b981;
}

.md-window-status {
  display: flex;
  gap: 8px;
}

.md-stat-chip {
  font-size: 0.72rem;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(139, 110, 255, 0.16);
  color: #c4b5fd;
  border: 1px solid rgba(139, 110, 255, 0.3);
  font-family: var(--vp-font-family-mono);
}

.md-stat-chip.cyan {
  background: rgba(56, 189, 248, 0.15);
  color: #7dd3fc;
  border-color: rgba(56, 189, 248, 0.3);
}

.md-window-body {
  display: grid;
  grid-template-columns: 196px 1fr;
  min-height: 416px;
}

.md-mock-sidebar {
  padding: 18px 14px;
  background: linear-gradient(180deg, rgba(16, 20, 38, 0.96), rgba(10, 13, 25, 0.98));
  border-right: 1px solid rgba(148, 163, 184, 0.12);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.md-mock-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 750;
  font-size: 0.98rem;
  color: #fff;
  padding: 4px 6px 14px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.12);
  margin-bottom: 6px;
}

.md-mock-logo {
  width: 26px;
  height: 26px;
  border-radius: 8px;
}

.md-mock-nav-group {
  font-size: 0.7rem;
  color: #64748b;
  padding: 8px 8px 2px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.md-mock-nav-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 11px;
  border-radius: 10px;
  font-size: 0.85rem;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.18s ease;
}

.md-mock-nav-item:hover {
  background: rgba(255, 255, 255, 0.04);
  color: #e2e8f0;
}

.md-mock-nav-item.active {
  color: #ffffff;
  background: linear-gradient(90deg, rgba(124, 92, 255, 0.34), rgba(124, 92, 255, 0.1));
  border: 1px solid rgba(139, 110, 255, 0.45);
}

.nav-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: currentColor;
  opacity: 0.7;
}

.md-mock-sidebar-foot {
  margin-top: auto;
  padding-top: 12px;
}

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
  padding: 24px 26px;
  background:
    radial-gradient(circle at 85% 15%, rgba(124, 92, 255, 0.14), transparent 44%),
    radial-gradient(circle at 12% 90%, rgba(56, 189, 248, 0.1), transparent 44%),
    #090c18;
}

.md-pane-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 20px;
}

.md-pane-eyebrow {
  font-size: 0.7rem;
  letter-spacing: 0.09em;
  color: #8b6eff;
  font-weight: 700;
  margin-bottom: 4px;
}

.md-pane-title {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 750;
  color: #f8fafc;
}

.md-pane-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.md-chip {
  font-size: 0.74rem;
  padding: 4px 10px;
  border-radius: 999px;
  font-weight: 600;
}

.md-chip.purple {
  background: rgba(124, 92, 255, 0.2);
  color: #ddd6fe;
  border: 1px solid rgba(139, 110, 255, 0.38);
}

.md-chip.green {
  background: rgba(16, 185, 129, 0.16);
  color: #6ee7b7;
  border: 1px solid rgba(16, 185, 129, 0.34);
}

.md-chip.cyan {
  background: rgba(56, 189, 248, 0.16);
  color: #7dd3fc;
  border: 1px solid rgba(56, 189, 248, 0.34);
}

/* Poster Wall inside Showcase (Scrollable Real Posters) */
.md-poster-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.md-genre-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.md-genre-btn {
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: rgba(255, 255, 255, 0.04);
  color: #94a3b8;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
}

.md-genre-btn:hover {
  color: #f8fafc;
  border-color: rgba(139, 110, 255, 0.45);
}

.md-genre-btn.active {
  color: #ffffff;
  background: linear-gradient(135deg, rgba(124, 92, 255, 0.85), rgba(79, 70, 229, 0.85));
  border-color: rgba(196, 181, 253, 0.55);
}

.md-scroll-hint {
  font-size: 0.74rem;
  color: #94a3b8;
}

.md-poster-wall-wrap {
  position: relative;
  margin-bottom: 16px;
}

.md-poster-scroll {
  max-height: 430px;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 4px 8px 28px 2px;
  scrollbar-width: thin;
  scrollbar-color: rgba(139, 110, 255, 0.5) rgba(255, 255, 255, 0.04);
}

.md-poster-scroll::-webkit-scrollbar {
  width: 6px;
}

.md-poster-scroll::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.04);
  border-radius: 999px;
}

.md-poster-scroll::-webkit-scrollbar-thumb {
  background: rgba(139, 110, 255, 0.55);
  border-radius: 999px;
}

.md-poster-scroll::-webkit-scrollbar-thumb:hover {
  background: rgba(167, 139, 250, 0.85);
}

.md-poster-fade {
  position: absolute;
  left: 0;
  right: 8px;
  bottom: 0;
  height: 36px;
  background: linear-gradient(180deg, rgba(9, 12, 24, 0) 0%, rgba(9, 12, 24, 0.96) 100%);
  pointer-events: none;
}

.md-poster-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 14px;
}

.md-poster-card {
  cursor: pointer;
}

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
  background:
    linear-gradient(180deg, rgba(5, 8, 18, 0.62) 0%, rgba(5, 8, 18, 0.05) 34%, rgba(5, 8, 18, 0.08) 64%, rgba(5, 8, 18, 0.78) 100%);
  pointer-events: none;
  z-index: 1;
}

.md-poster-card:hover .md-poster-art {
  transform: translateY(-4px);
  border-color: rgba(167, 139, 250, 0.8);
  box-shadow: 0 18px 34px -10px rgba(124, 92, 255, 0.52);
}

.md-poster-card:hover .md-poster-img {
  transform: scale(1.06);
}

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
  background: rgba(5, 8, 18, 0.72);
  color: #fbbf24;
  backdrop-filter: blur(6px);
}

.md-poster-rank {
  padding: 2px 6px;
  border-radius: 6px;
  font-size: 0.66rem;
  font-weight: 750;
  background: rgba(124, 92, 255, 0.85);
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
  background: rgba(15, 23, 42, 0.62);
  border: 1px solid rgba(255, 255, 255, 0.45);
  color: #fff;
  backdrop-filter: blur(8px);
  opacity: 0;
  transform: scale(0.86);
  transition: transform 0.22s ease, opacity 0.22s ease, background 0.22s ease;
}

.md-poster-play svg {
  width: 17px;
  height: 17px;
  margin-left: 2px;
}

.md-poster-card:hover .md-poster-play {
  opacity: 1;
  transform: scale(1);
  background: rgba(124, 92, 255, 0.9);
}

.md-poster-quality {
  font-size: 0.65rem;
  font-weight: 750;
  padding: 2px 6px;
  border-radius: 5px;
  background: rgba(15, 23, 42, 0.72);
  color: #38bdf8;
  border: 1px solid rgba(56, 189, 248, 0.35);
}

.md-poster-cat {
  font-size: 0.64rem;
  color: rgba(255, 255, 255, 0.82);
}

.md-poster-meta {
  padding-top: 8px;
}

.md-poster-name {
  font-size: 0.8rem;
  font-weight: 650;
  color: #f1f5f9;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.md-poster-year {
  font-size: 0.7rem;
  color: #64748b;
  margin-top: 2px;
}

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

.md-client-label {
  font-size: 0.76rem;
  color: #94a3b8;
  margin-right: 4px;
}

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
  gap: 12px;
  margin-bottom: 18px;
}

.md-preset-mini {
  padding: 14px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(148, 163, 184, 0.15);
}

.md-preset-mini.active {
  background: rgba(124, 92, 255, 0.16);
  border-color: rgba(139, 110, 255, 0.65);
  box-shadow: 0 0 24px rgba(124, 92, 255, 0.22);
}

.md-preset-mini-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 0.88rem;
}

.md-preset-mini p {
  margin: 0;
  font-size: 0.76rem;
  line-height: 1.55;
  color: #94a3b8;
}

.md-mini-badge {
  font-size: 0.68rem;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.2);
  color: #6ee7b7;
  white-space: nowrap;
  flex-shrink: 0;
}

.md-mini-badge.slate {
  background: rgba(148, 163, 184, 0.16);
  color: #cbd5e1;
}

.md-mini-badge.cyan {
  background: rgba(56, 189, 248, 0.18);
  color: #7dd3fc;
}

.md-flow-preview {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  border-radius: 14px;
  background: rgba(4, 7, 16, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.16);
}

.md-flow-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.03);
}

.md-flow-box.success {
  background: rgba(16, 185, 129, 0.09);
  border: 1px solid rgba(16, 185, 129, 0.28);
}

.md-flow-box code {
  font-size: 0.78rem;
  color: #e2e8f0;
  word-break: break-all;
}

.md-flow-tag {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(139, 110, 255, 0.22);
  color: #ddd6fe;
}

.md-flow-tag.green {
  background: rgba(16, 185, 129, 0.22);
  color: #6ee7b7;
}

.md-flow-arrow {
  text-align: center;
  font-size: 0.76rem;
  font-weight: 650;
  color: #38bdf8;
}

/* STRM Event Stream Tab */
.md-event-stream {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.md-event-row {
  padding: 13px 16px;
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(148, 163, 184, 0.14);
}

.md-event-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
  font-size: 0.74rem;
}

.md-event-time {
  font-family: var(--vp-font-family-mono);
  color: #64748b;
}

.md-event-src {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(124, 92, 255, 0.2);
  color: #ddd6fe;
  font-weight: 600;
}

.md-event-lat {
  margin-left: auto;
  font-family: var(--vp-font-family-mono);
  color: #34d399;
}

.md-event-path {
  font-family: var(--vp-font-family-mono);
  font-size: 0.78rem;
  color: #e2e8f0;
  margin-bottom: 4px;
  word-break: break-all;
}

.md-event-out {
  font-size: 0.78rem;
  color: #38bdf8;
}

/* PT Sites Tab */
.md-pt-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.md-pt-card {
  padding: 14px 16px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(148, 163, 184, 0.15);
}

.md-pt-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.md-pt-avatar {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  color: #fff;
  font-size: 0.9rem;
}

.md-pt-name {
  font-size: 0.88rem;
  font-weight: 700;
}

.md-pt-domain {
  font-size: 0.72rem;
  color: #64748b;
  font-family: var(--vp-font-family-mono);
}

.md-pt-ok {
  margin-left: auto;
  font-size: 0.68rem;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.18);
  color: #6ee7b7;
  border: 1px solid rgba(16, 185, 129, 0.32);
}

.md-pt-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 10px 0;
  border-top: 1px solid rgba(148, 163, 184, 0.1);
  border-bottom: 1px solid rgba(148, 163, 184, 0.1);
}

.md-pt-stats span {
  display: block;
  font-size: 0.68rem;
  color: #64748b;
}

.md-pt-stats strong {
  font-size: 0.85rem;
  color: #f8fafc;
}

.md-pt-foot {
  padding-top: 8px;
  font-size: 0.72rem;
  color: #94a3b8;
}

.md-showcase-caption {
  text-align: center;
  margin: 18px auto 0;
  max-width: 680px;
  font-size: 0.9rem;
  color: var(--ml-text-2);
}

/* === SECTION HEADERS === */
.md-section {
  padding: 64px 0;
}

.md-section-header {
  text-align: center;
  max-width: 720px;
  margin: 0 auto 44px;
}

.md-section-header.compact {
  margin-bottom: 30px;
}

.md-eyebrow {
  display: inline-block;
  font-size: 0.74rem;
  font-weight: 750;
  letter-spacing: 0.12em;
  color: var(--ml-brand);
  text-transform: uppercase;
  margin-bottom: 10px;
}

.md-section-title {
  margin: 0 0 12px;
  font-size: clamp(1.65rem, 3vw, 2.35rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.2;
  color: var(--ml-text);
  border: none;
  padding: 0;
}

.md-section-sub {
  margin: 0;
  font-size: 1rem;
  line-height: 1.65;
  color: var(--ml-text-2);
}

/* === SECTION 3: ASYMMETRIC BENTO GRID === */
.md-bento-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 18px;
}

.md-span-7 { grid-column: span 7; }
.md-span-5 { grid-column: span 5; }
.md-span-4 { grid-column: span 4; }
.md-span-12 { grid-column: span 12; }

.md-bento-card {
  position: relative;
  overflow: hidden;
  border-radius: 22px;
  padding: 26px;
  background: var(--ml-surface);
  border: 1px solid var(--ml-border);
  backdrop-filter: blur(14px);
  display: flex;
  flex-direction: column;
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
}

.md-bento-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(139, 110, 255, 0.15), transparent 60%);
  opacity: 0;
  transition: opacity 0.25s ease;
  pointer-events: none;
}

.md-bento-card:hover {
  transform: translateY(-3px);
  border-color: var(--ml-border-hover);
  box-shadow: 0 22px 54px -22px rgba(124, 92, 255, 0.3);
}

.md-bento-card:hover::before {
  opacity: 1;
}

.md-bento-card > * {
  position: relative;
  z-index: 1;
}

.md-bento-featured {
  background:
    radial-gradient(circle at 100% 0%, rgba(124, 92, 255, 0.16), transparent 48%),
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
  width: 44px;
  height: 44px;
  border-radius: 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.md-bento-top .md-bento-icon {
  margin-bottom: 0;
}

.md-bento-icon svg {
  width: 22px;
  height: 22px;
}

.md-bento-icon.purple { background: rgba(124, 92, 255, 0.16); color: #a78bfa; border: 1px solid rgba(139, 110, 255, 0.34); }
.md-bento-icon.cyan { background: rgba(56, 189, 248, 0.16); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.34); }
.md-bento-icon.indigo { background: rgba(99, 102, 241, 0.16); color: #818cf8; border: 1px solid rgba(99, 102, 241, 0.34); }
.md-bento-icon.emerald { background: rgba(16, 185, 129, 0.16); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.34); }
.md-bento-icon.amber { background: rgba(245, 158, 11, 0.16); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.34); }
.md-bento-icon.pink { background: rgba(236, 72, 153, 0.16); color: #f472b6; border: 1px solid rgba(236, 72, 153, 0.34); }

.md-bento-card h3 {
  margin: 0 0 10px;
  font-size: 1.18rem;
  font-weight: 750;
  color: var(--ml-text);
}

.md-bento-card p {
  margin: 0 0 16px;
  font-size: 0.92rem;
  line-height: 1.68;
  color: var(--ml-text-2);
}

.md-bento-card code {
  padding: 1px 6px;
  border-radius: 6px;
  font-size: 0.84em;
  background: rgba(124, 92, 255, 0.14);
  color: var(--ml-brand);
}

.md-mode-switch {
  display: inline-flex;
  padding: 3px;
  border-radius: 10px;
  background: var(--ml-surface-soft);
  border: 1px solid var(--ml-border);
}

.md-mode-switch button {
  padding: 5px 11px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--ml-text-2);
  font-size: 0.76rem;
  font-weight: 650;
  cursor: pointer;
  transition: all 0.18s ease;
}

.md-mode-switch button.active {
  background: linear-gradient(135deg, #7c5cff, #6366f1);
  color: #fff;
}

.md-bento-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}

.md-bento-tags span {
  font-size: 0.76rem;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--ml-surface-soft);
  border: 1px solid var(--ml-border);
  color: var(--ml-text-2);
}

.md-bento-link {
  margin-top: auto;
  display: inline-flex;
  align-items: center;
  font-size: 0.88rem;
  font-weight: 650;
  color: var(--ml-brand);
  text-decoration: none;
}

.md-bento-link:hover {
  color: var(--ml-cyan);
}

/* Mini Vertical Signal in Bento 2 */
.md-mini-signal {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 18px;
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(124, 92, 255, 0.06);
  border: 1px solid var(--ml-border);
}

.sig-step {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--ml-text);
}

.sig-dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  background: #8b6eff;
  box-shadow: 0 0 10px #8b6eff;
}

.sig-dot.cyan { background: #38bdf8; box-shadow: 0 0 10px #38bdf8; }
.sig-dot.green { background: #10b981; box-shadow: 0 0 10px #10b981; }

.sig-line {
  width: 2px;
  height: 12px;
  margin-left: 3.5px;
  background: linear-gradient(180deg, rgba(139, 110, 255, 0.6), rgba(56, 189, 248, 0.6));
}

/* Memory Meter in Bento 5 */
.md-mem-meter {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.78rem;
  color: var(--ml-text-2);
}

.md-mem-bar {
  height: 8px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.18);
  overflow: hidden;
}

.md-mem-fill {
  width: 22%;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #10b981, #38bdf8);
}

/* Wide Bento 6 */
.md-bento-wide {
  display: grid;
  grid-template-columns: 1.25fr 0.95fr;
  gap: 28px;
  align-items: center;
  background:
    radial-gradient(circle at 85% 50%, rgba(56, 189, 248, 0.14), transparent 50%),
    var(--ml-surface);
}

.md-bento-wide p {
  margin-bottom: 0;
}

.md-tg-card {
  padding: 18px 20px;
  border-radius: 16px;
  background: rgba(7, 10, 22, 0.86);
  border: 1px solid rgba(56, 189, 248, 0.28);
  color: #e2e8f0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.md-tg-title {
  font-weight: 750;
  font-size: 0.95rem;
  color: #6ee7b7;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.15);
}

.md-tg-line {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.84rem;
}

.md-tg-line span {
  color: #94a3b8;
}

/* === SECTION 4: ANIMATED PIPELINE === */
.md-pipeline-track {
  position: relative;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
}

.md-beam-line {
  position: absolute;
  top: 34px;
  left: 6%;
  right: 6%;
  height: 2px;
  background: linear-gradient(90deg, rgba(124, 92, 255, 0.25), rgba(56, 189, 248, 0.45), rgba(16, 185, 129, 0.35));
  overflow: hidden;
  z-index: 0;
}

.md-beam-pulse {
  display: block;
  width: 140px;
  height: 100%;
  background: linear-gradient(90deg, transparent, #38bdf8, #ffffff, transparent);
  animation: beamTravel 3.6s linear infinite;
}

@keyframes beamTravel {
  from { transform: translateX(-160px); }
  to { transform: translateX(1180px); }
}

.md-pipe-node {
  position: relative;
  z-index: 1;
  padding: 20px 18px;
  border-radius: 18px;
  background: var(--ml-surface-strong);
  border: 1px solid var(--ml-border);
  backdrop-filter: blur(12px);
  transition: transform 0.22s ease, border-color 0.22s ease;
}

.md-pipe-node:hover {
  transform: translateY(-4px);
  border-color: var(--ml-border-hover);
}

.md-pipe-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 14px;
}

.md-pipe-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 10px;
  font-size: 0.78rem;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(135deg, #7c5cff, #0ea5e9);
  box-shadow: 0 6px 18px rgba(124, 92, 255, 0.36);
}

.md-pipe-tag {
  font-size: 0.7rem;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(139, 110, 255, 0.14);
  color: var(--ml-brand);
  font-weight: 650;
}

.md-pipe-node h4 {
  margin: 0 0 8px;
  font-size: 1rem;
  font-weight: 750;
  color: var(--ml-text);
}

.md-pipe-node p {
  margin: 0;
  font-size: 0.84rem;
  line-height: 1.6;
  color: var(--ml-text-2);
}

/* === SECTION 5: MARQUEE === */
.md-marquee-section {
  padding-top: 40px;
  padding-bottom: 46px;
}

.md-marquee-shell {
  display: flex;
  flex-direction: column;
  gap: 14px;
  mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
}

.md-marquee-row {
  overflow: hidden;
  display: flex;
}

.md-marquee-track {
  display: flex;
  gap: 12px;
  width: max-content;
  animation: marqueeLeft 34s linear infinite;
}

.md-marquee-row.reverse .md-marquee-track {
  animation: marqueeRight 38s linear infinite;
}

.md-marquee-shell:hover .md-marquee-track {
  animation-play-state: paused;
}

@keyframes marqueeLeft {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}

@keyframes marqueeRight {
  from { transform: translateX(-50%); }
  to { transform: translateX(0); }
}

.md-eco-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 999px;
  background: var(--ml-surface);
  border: 1px solid var(--ml-border);
  font-size: 0.88rem;
  font-weight: 650;
  color: var(--ml-text);
  white-space: nowrap;
}

.eco-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #8b6eff;
}

.md-eco-pill.cyan .eco-dot {
  background: #38bdf8;
}

/* === SECTION 6: QUICK DEPLOY TERMINAL === */
.md-deploy-split {
  display: grid;
  grid-template-columns: 0.95fr 1.05fr;
  gap: 32px;
  align-items: center;
}

.md-deploy-title {
  margin: 0 0 14px;
  font-size: clamp(1.65rem, 2.8vw, 2.25rem);
  font-weight: 800;
  line-height: 1.22;
  color: var(--ml-text);
  border: none;
  padding: 0;
}

.md-deploy-desc {
  margin: 0 0 18px;
  font-size: 0.98rem;
  line-height: 1.7;
  color: var(--ml-text-2);
}

.md-deploy-desc code {
  padding: 2px 6px;
  border-radius: 6px;
  background: rgba(124, 92, 255, 0.16);
  color: var(--ml-brand);
}

.md-deploy-checks {
  list-style: none;
  padding: 0;
  margin: 0 0 26px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.md-deploy-checks li {
  position: relative;
  padding-left: 24px;
  font-size: 0.9rem;
  color: var(--ml-text-2);
  line-height: 1.55;
}

.md-deploy-checks li::before {
  content: '✓';
  position: absolute;
  left: 0;
  top: 0;
  color: #10b981;
  font-weight: 800;
}

.md-deploy-links {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.md-terminal-card {
  border-radius: 20px;
  overflow: hidden;
  background: #070a14;
  border: 1px solid rgba(139, 110, 255, 0.34);
  box-shadow: var(--ml-shadow);
}

.md-terminal-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  background: rgba(17, 22, 42, 0.96);
  border-bottom: 1px solid rgba(148, 163, 184, 0.14);
}

.md-terminal-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.md-nas-tab {
  padding: 6px 11px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: #94a3b8;
  font-size: 0.78rem;
  font-weight: 650;
  cursor: pointer;
  transition: all 0.16s ease;
}

.md-nas-tab:hover {
  color: #fff;
}

.md-nas-tab.active {
  color: #fff;
  background: rgba(124, 92, 255, 0.28);
  border-color: rgba(139, 110, 255, 0.55);
}

.md-copy-chip {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid rgba(56, 189, 248, 0.4);
  background: rgba(56, 189, 248, 0.14);
  color: #7dd3fc;
  font-size: 0.78rem;
  font-weight: 650;
  cursor: pointer;
  transition: all 0.16s ease;
}

.md-copy-chip:hover {
  background: rgba(56, 189, 248, 0.24);
}

.md-copy-chip.copied {
  border-color: rgba(16, 185, 129, 0.55);
  background: rgba(16, 185, 129, 0.22);
  color: #6ee7b7;
}

.md-terminal-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  font-size: 0.74rem;
  color: #64748b;
  font-family: var(--vp-font-family-mono);
  border-bottom: 1px solid rgba(148, 163, 184, 0.08);
}

.md-terminal-badge {
  color: #a78bfa;
}

.md-terminal-code {
  margin: 0;
  padding: 16px 18px 20px;
  font-family: var(--vp-font-family-mono);
  font-size: 0.81rem;
  line-height: 1.65;
  color: #e2e8f0;
  overflow-x: auto;
  background: transparent;
}

/* === SECTION 7: CTA BANNER === */
.md-cta-section {
  padding: 36px 0 18px;
}

.md-cta-banner {
  position: relative;
  overflow: hidden;
  text-align: center;
  padding: 56px 28px;
  border-radius: 26px;
  background:
    radial-gradient(circle at 50% 0%, rgba(124, 92, 255, 0.28), transparent 60%),
    radial-gradient(circle at 80% 100%, rgba(56, 189, 248, 0.18), transparent 55%),
    var(--ml-surface-strong);
  border: 1px solid rgba(139, 110, 255, 0.34);
  box-shadow: var(--ml-shadow);
}

.md-cta-banner h2 {
  margin: 0 0 12px;
  font-size: clamp(1.7rem, 3.2vw, 2.45rem);
  font-weight: 850;
  color: var(--ml-text);
  border: none;
  padding: 0;
}

.md-cta-banner p {
  max-width: 600px;
  margin: 0 auto 28px;
  font-size: 1rem;
  color: var(--ml-text-2);
}

.md-cta-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}

/* === RESPONSIVE === */
@media (max-width: 1024px) {
  .md-window-body {
    grid-template-columns: 1fr;
  }
  .md-mock-sidebar {
    display: none;
  }
  .md-poster-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .md-span-7,
  .md-span-5,
  .md-span-4 {
    grid-column: span 6;
  }
  .md-bento-wide {
    grid-template-columns: 1fr;
  }
  .md-pipeline-track {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .md-beam-line {
    display: none;
  }
  .md-deploy-split {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .md-hero {
    padding: 36px 0 26px;
  }
  .md-metric-sep {
    display: none;
  }
  .md-metrics-bar {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 14px;
    padding: 16px;
  }
  .md-window-status {
    display: none;
  }
  .md-poster-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .md-archive-presets,
  .md-pt-grid,
  .md-pipeline-track {
    grid-template-columns: 1fr;
  }
  .md-span-7,
  .md-span-5,
  .md-span-4,
  .md-span-12 {
    grid-column: span 12;
  }
  .md-bento-card {
    padding: 20px;
  }
  .md-cta-banner {
    padding: 40px 20px;
  }
}
</style>
