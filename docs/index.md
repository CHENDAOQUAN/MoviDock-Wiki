---
layout: home

hero:
  name: MoviDock
  text: 全栈 NAS 影视自动化与内置媒体平台
  tagline: Go 单二进制轻量驱动 · 一站整合 115 / CloudDrive2 归档刮削、实时增量 STRM、百万级内置影视库、Emby 一键迁移与 PT 站点管理
  image:
    src: /logo.svg
    alt: MoviDock Logo
  actions:
    - theme: brand
      text: 快速部署指南
      link: /guide/docker-install
    - theme: alt
      text: AI 全程代布置
      link: /guide/ai-setup
    - theme: alt
      text: 查看 v0.0.82 更新
      link: /changelog
    - theme: alt
      text: Telegram 交流群
      link: https://t.me/MoviDock

features:
  - icon: 🎬
    title: 高性能内置影视引擎
    details: 独立端口（默认 8020）兼容 Infuse / VidHub / SenPlayer / Hills / Yamby 直连与 302 播放，SQLite WAL 轻松承载 10 万+ 分集大库，支持从 Emby 一键迁移与零写入只读第二库。
  - icon: 🗂️
    title: 防呆归档刮削与二级分类
    details: 支持本地硬盘硬链接保种、CloudDrive2 云端移动与 115 直连整理；自动识别 TMDB 与 MoviePilot NFO，内置洗版权重保护、多季识别与 3 步新手向导。
  - icon: ⚡
    title: 115 / CD2 实时增量 STRM
    details: 监听 115 生活事件与 CloudDrive2 Webhook 精准增量生成，自动同步剧集根目录 tvshow.nfo 与 poster.jpg，多集复用本地校验缓存，彻底告别低效全量扫盘。
  - icon: 🛰️
    title: PT 站点与 MoviePilot 一键迁移
    details: 全版本兼容 MoviePilot V1/V2/V3，支持 API 令牌或账号密码 + 2FA 两步预览迁移站点凭证、RSS、流量统计与缓存图标，自带代理防坑护栏。
  - icon: 🤖
    title: AI 助手 + 官方 AI 直读 Wiki
    details: 内置流式 Function Calling 排障助手；本官网提供标准 llms.txt 与全量部署规范，部署完 Docker 后直接交给你的 AI 即可全程配好整条链路。
  - icon: 🛡️
    title: 极致内存与安全护栏
    details: 纯 Go 独立编译，支持 linux/amd64 与 linux/arm64；空闲极低内存占用，高危覆盖/同步删提供延迟确认与二次校验，严守不删原文件底线。
---

<div class="md-home-section">
  <div class="md-pipeline-card">
    <h2 class="md-pipeline-title">一条丝滑的 NAS 自动化影视闭环</h2>
    <p class="md-pipeline-sub">从网盘转存 / PT 下载到手机、电视、Apple TV 秒播 4K 原盘，全部在一个界面里防呆串联。</p>
    <div class="md-pipeline-steps">
      <div class="md-step">
        <span class="md-step-num">1</span>
        <h4>入库来源</h4>
        <p>115 秒传/转存、MoviePilot 下载上传至 CD2，或本地 PT 硬盘保种。</p>
      </div>
      <div class="md-step">
        <span class="md-step-num">2</span>
        <h4>归档刮削</h4>
        <p>115 生活事件 / 本地监控实时发现新片，TMDB + NFO 精准识别并按二级分类整理。</p>
      </div>
      <div class="md-step">
        <span class="md-step-num">3</span>
        <h4>增量 STRM</h4>
        <p>仅对变动子目录秒生 .strm，同时拷贝剧集根目录 tvshow.nfo 与 poster.jpg。</p>
      </div>
      <div class="md-step">
        <span class="md-step-num">4</span>
        <h4>内置影视 / Emby</h4>
        <p>侧车落地自动回刷剧集海报与简介，云端 MediaInfo 秒拉流参数，0 额外扫盘。</p>
      </div>
      <div class="md-step">
        <span class="md-step-num">5</span>
        <h4>客户端 302 秒播</h4>
        <p>Infuse / VidHub / SenPlayer / Emby 客户端直连 8020 端口，302 直链满速起播。</p>
      </div>
    </div>
  </div>
</div>

<div class="md-home-section" style="margin-bottom: 56px;">
  <div class="md-pipeline-card">
    <h2 class="md-pipeline-title">30 秒 Docker 启动，剩下交给 AI 或防呆向导</h2>
    <p class="md-pipeline-sub">先跑起容器，再去 <a href="/guide/docker-install">交互式 Compose 生成器</a> 定制你的 NAS 路径，或用 <a href="/guide/ai-setup">AI 全程代布置</a> 一键配通。</p>

```yaml
services:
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
      # - /vol1/1000/media:/media
      # - /vol1/1000/docker/clouddrive2/CloudNAS:/CloudNAS:rslave
```

  </div>
</div>
