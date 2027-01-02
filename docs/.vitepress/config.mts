import { defineConfig } from 'vitepress'

const jsonLdSoftware = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'MoviDock',
  alternateName: ['MoviDock NAS', 'MoviDock 媒体自动化平台'],
  applicationCategory: 'MultimediaApplication',
  operatingSystem: 'Linux, Docker (amd64/arm64), Synology DSM, UGREEN UGOS Pro, fnOS, Unraid',
  softwareVersion: '0.1.11',
  url: 'https://wiki.lblt.com',
  downloadUrl: 'https://hub.docker.com/r/chendaquan/movidock',
  codeRepository: 'https://github.com/CHENDAOQUAN/MoviDock',
  description:
    'MoviDock 是一款基于 Go 独立开发的 NAS 与自托管媒体服务器全栈自动化平台，整合 115 / CloudDrive2 网盘归档刮削、实时增量 STRM 生成、Emby 协议兼容内置影视引擎（SQLite WAL 百万级大库与 302 直链播放）、Emby 一键迁移、PT 站点管理与 AI 排障助手。',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'CNY'
  },
  sameAs: [
    'https://github.com/CHENDAOQUAN/MoviDock',
    'https://hub.docker.com/r/chendaquan/movidock',
    'https://t.me/MovidockChat',
    'https://t.me/MoviDock'
  ]
})

export default defineConfig({
  lang: 'zh-CN',
  title: 'MoviDock',
  titleTemplate: ':title · MoviDock 官方文档',
  description:
    'MoviDock 是面向 NAS 与自托管媒体服务器的全栈影视自动化与内置媒体平台，支持 115/CloudDrive2 归档刮削、实时增量 STRM、内置影视引擎、Emby 一键迁移与 PT 站点管理。',
  appearance: 'dark',
  lastUpdated: false,
  cleanUrls: true,
  sitemap: {
    hostname: 'https://wiki.lblt.com'
  },
  transformHead({ pageData }) {
    const cleanPath = pageData.relativePath
      .replace(/index\.md$/, '')
      .replace(/\.md$/, '')
    const canonicalUrl = `https://wiki.lblt.com/${cleanPath}`
    return [
      ['link', { rel: 'canonical', href: canonicalUrl }],
      ['meta', { property: 'og:url', content: canonicalUrl }]
    ]
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#7c5cff' }],
    [
      'meta',
      {
        name: 'keywords',
        content:
          'MoviDock,NAS,影视自动化,STRM,115网盘,CloudDrive2,Emby,内置影视,PT站点,刮削,绿联NAS,飞牛fnOS,群晖,Docker'
      }
    ],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'MoviDock 官网与文档' }],
    ['meta', { property: 'og:title', content: 'MoviDock · 全栈 NAS 影视自动化与内置媒体平台' }],
    [
      'meta',
      {
        property: 'og:description',
        content:
          'Go 单二进制轻量驱动 · 一站整合 115/CD2 归档刮削、实时增量 STRM、百万级内置影视库、Emby 一键迁移与 PT 站点管理。'
      }
    ],
    ['script', { type: 'application/ld+json' }, jsonLdSoftware]
  ],
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'MoviDock',
    nav: [
      { text: '产品全景', link: '/guide/getting-started' },
      { text: '部署安装', link: '/guide/docker-install' },
      { text: 'AI Agent 部署', link: '/guide/ai-deploy' },
      { text: '6 步实战', link: '/guide/first-run' },
      {
        text: '功能百科',
        items: [
          { text: '115 授权与 CD2 回调', link: '/workflow/clouddrive2-webhook' },
          { text: '归档刮削与二级分类', link: '/workflow/archive' },
          { text: 'STRM 串流与实时增量', link: '/workflow/strm' },
          { text: '内置影视与 Emby 迁移', link: '/workflow/builtin-media' },
          { text: '媒体服务与封面工作室', link: '/workflow/emby-service' },
          { text: '文件管理与 115 秒传', link: '/workflow/files-and-115' },
          { text: '影视推荐与订阅发现', link: '/workflow/recommendations' },
          { text: 'PT 站点与自动签到', link: '/workflow/pt-sites' },
          { text: '会员中心与会员云传', link: '/workflow/members' },
          { text: '插件中心与 AI 助手', link: '/workflow/plugins-and-ai' }
        ]
      },
      { text: '运维排错', link: '/reference/troubleshooting' },
      {
        text: 'v0.1.11',
        items: [
          { text: '更新日志', link: '/changelog' },
          { text: 'Docker Hub', link: 'https://hub.docker.com/r/chendaquan/movidock' },
          { text: 'GitHub Releases', link: 'https://github.com/CHENDAOQUAN/MoviDock/releases' },
          { text: 'Telegram 交流群', link: 'https://t.me/MovidockChat' },
          { text: 'Telegram 官方频道', link: 'https://t.me/MoviDock' }
        ]
      }
    ],
    sidebar: [
      {
        text: '入门与部署',
        items: [
          { text: '产品全景与架构总览', link: '/guide/getting-started' },
          { text: 'Docker 部署与 NAS 挂载精讲', link: '/guide/docker-install' },
          { text: 'AI Agent 一键部署指南', link: '/guide/ai-deploy' },
          { text: '从零到 4K 秒播：6 步实战', link: '/guide/first-run' }
        ]
      },
      {
        text: '核心影视自动化链路',
        items: [
          { text: '115 授权与 CloudDrive2 回调', link: '/workflow/clouddrive2-webhook' },
          { text: '归档刮削与二级分类详解', link: '/workflow/archive' },
          { text: '串流生成（STRM）与实时增量', link: '/workflow/strm' },
          { text: '内置影视引擎与 Emby 迁移', link: '/workflow/builtin-media' },
          { text: '媒体服务（302 反代与封面工作室）', link: '/workflow/emby-service' }
        ]
      },
      {
        text: '网盘、发现与站点生态',
        items: [
          { text: '文件管理与 115 秒传中心', link: '/workflow/files-and-115' },
          { text: '影视推荐与订阅发现', link: '/workflow/recommendations' },
          { text: 'PT 站点管理、搜索与签到', link: '/workflow/pt-sites' }
        ]
      },
      {
        text: '会员共享与扩展生态',
        items: [
          { text: '会员中心与会员云传分流', link: '/workflow/members' },
          { text: '插件中心、AI 助手与通知远控', link: '/workflow/plugins-and-ai' }
        ]
      },
      {
        text: '运维与参考手册',
        items: [
          { text: '系统设置、日志中心与容器管理', link: '/reference/ops-and-settings' },
          { text: '开放 API v1 与 Webhook 对接', link: '/reference/open-api' },
          { text: '环境变量、端口与目录规范', link: '/reference/env-and-ports' },
          { text: '常见问题与实战排错手册', link: '/reference/troubleshooting' },
          { text: '版本更新日志', link: '/changelog' }
        ]
      }
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/CHENDAOQUAN/MoviDock' }],
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档'
          },
          modal: {
            noResultsText: '未找到相关内容',
            resetButtonTitle: '清除搜索条件',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    },
    outline: {
      label: '本页目录',
      level: [2, 3]
    },
    docFooter: {
      prev: '上一篇',
      next: '下一篇'
    },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '目录',
    darkModeSwitchLabel: '主题切换',
    footer: {
      message: '基于 Go 独立开发的 NAS 影视自动化与内置媒体平台',
      copyright:
        'MoviDock · <a href="https://t.me/MovidockChat" target="_blank">Telegram 交流群</a> · <a href="https://t.me/MoviDock" target="_blank">官方频道</a> · <a href="https://hub.docker.com/r/chendaquan/movidock" target="_blank">Docker Hub</a>'
    }
  }
})
