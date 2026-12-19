# 环境变量、端口与目录规范

## 一、常用环境变量一览

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `8088` | MoviDock Web 管理与 API 监听端口 |
| `HOST` | `0.0.0.0` | 监听地址（默认全网卡） |
| `BUILTIN_MEDIA_PORT` | `8020` | 内置影视 Emby 协议兼容端口（供 Infuse / VidHub / SenPlayer 等直连） |
| `EMBY_REVERSE_PORT` | `8092` | Emby 反向代理 / 302 播放服务端口 |
| `TZ` | `Asia/Shanghai` | 容器时区（影响签到日程、日志时间与定时任务） |
| `PUID` / `PGID` | `1000` / `1000` | 运行进程 UID/GID，需对媒体与 `/strm` 目录拥有读写权限 |
| `DATA_DIR` | `/app/data` | SQLite 数据库、媒体索引、海报与图标缓存、运行日志目录 |
| `CONFIG_DIR` | `/app/config` | 配置文件持久化目录 |
| `NAS_LOCAL_ROOT` | `/media` | 容器内本地/挂载媒体根目录 |
| `STRM_OUTPUT_ROOT` | `/strm` | 容器内 STRM 默认输出根目录 |
| `COOKIE_SECURE` | 自动 | 设为 `false` 允许纯内网 HTTP 登录；外网 HTTPS 反代建议保持默认或 `true` |

## 二、标准容器目录结构

```text
/app/data/                     # 数据库、索引、海报缓存、PT 站点图标缓存（必须持久化）
  ├── builtin-media-go.json    # 内置媒体库配置与状态
  ├── builtin-metadata/        # 只读模式下保存的覆写元数据（0 改动媒体目录）
  ├── builtin-media-item-covers/ # 复用的海报/背景图缓存
  └── pt-site-logos/           # PT 站点图标本地持久化缓存
/app/config/                   # 系统与任务配置（必须持久化）
/strm/                         # STRM 与旁挂 NFO/海报输出目录（建议放本地 SSD）
/media/                        # 本地硬盘媒体目录或下载目录
/CloudNAS/                     # CloudDrive2 挂载目录（必须带 :rslave）
```

## 三、备份与迁移到新机器

要把整套 MoviDock 完整迁移到另一台 NAS，只需：
1. 停止旧容器：`docker compose down`；
2. 完整打包备份宿主机上的 `./data`、`./config`（以及 `./strm`）；
3. 在新 NAS 对应位置解压，确保新 `compose.yaml` 中容器内部挂载路径（`/media`、`/strm`、`/CloudNAS`）与旧机保持一致；
4. 执行 `docker compose up -d` 启动即可无缝恢复全部任务、索引与授权。
