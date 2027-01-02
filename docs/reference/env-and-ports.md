# 环境变量、端口与目录规范

本页汇总 MoviDock 容器运行的全部常用环境变量、端口职责、持久化目录结构与健康探针接口，方便你在编排 Compose、配置反代或自动化监控时快速查阅。

---

## 一、常用环境变量速查表

| 变量名 | 默认值 | 必填 | 详细说明 |
| --- | --- | --- | --- |
| `PORT` | `8088` | 否 | MoviDock Web 管理后台、API 与 Webhook 主监听端口 |
| `BUILTIN_MEDIA_PORT` | `8020` | 否 | 内置影视引擎独立端口（兼容 Infuse / VidHub / SenPlayer / Hills / Yamby / Emby 客户端） |
| `EMBY_REVERSE_PORT` | `8092` | 否 | Emby 独立 302 直链反代端口（在「媒体服务 → 反代配置」中按需启用） |
| `TZ` | `Asia/Shanghai` | 推荐 | 容器时区，直接影响计划任务、每日签到与日志时间戳 |
| `PUID` | `1000` | 推荐 | 容器内进程运行 UID，需与 NAS 媒体目录所属用户一致（群晖常为 `1026`，Unraid 常为 `99`） |
| `PGID` | `1000` | 推荐 | 容器内进程运行 GID，需具备 `/strm` 与媒体挂载目录读写权限 |
| `DATA_DIR` | `/app/data` | 否 | 持久化数据目录（SQLite 数据库、海报缓存、PT 站点图标缓存、日志），**务必挂载宿主机卷** |
| `CONFIG_DIR` | `/app/config` | 否 | 持久化配置目录（任务规则、插件设置），**务必挂载宿主机卷** |
| `NAS_LOCAL_ROOT` | `/media` | 否 | 文件管理与本地归档默认本地存储根目录 |
| `STRM_OUTPUT_ROOT` | `/strm` | 否 | STRM 默认输出根目录（与 Emby 共享时双方保持一致） |
| `ONE15_LIFE_POLL_INTERVAL_MS` | `10000` | 否 | 115 生活事件轮询间隔（毫秒，最低 `5000`，`v0.0.99+` 默认降至 `10000` 并自带异常指数退避） |
| `COOKIE_SECURE` | 自动推断 | 否 | 仅当在纯 HTTP 局域网环境遇到登录 Cookie 无法保存时显式设为 `false` |

---

## 二、端口规划与网络模式建议

- **Linux NAS（绿联 / 飞牛 / 群晖 / Unraid）强烈推荐 `network_mode: host`**：
  - 无需繁琐映射多组端口，且容器内部可直接通过 `127.0.0.1` 或局域网 IP 高速访问同机上的 CloudDrive2（`19798`）、Emby（`8096`）、qBittorrent（`8080`）与代理出口；
- **如果必须使用 Bridge 桥接模式**：请显式映射至少以下端口：
  ```yaml
  ports:
    - "8088:8088"   # Web 管理面板 & Webhook
    - "8020:8020"   # 内置影视独立客户端端口
    - "8092:8092"   # Emby 302 反代端口（如需使用）
  ```

---

## 三、容器标准目录布局

```text
/app/data/                     # 持久化数据目录（升级镜像绝不丢失）
├── builtin-metadata/          # 内置影视海报/背景图缓存（只读第二库模式写入此处，不动原盘）
├── builtin-media-index.db     # SQLite WAL 内置影视核心索引
├── pt-site-logos/             # PT 站点本地缓存图标
└── ...                        # 归档索引、STRM 持久化索引、通知队列表与运行日志

/app/config/                   # 持久化配置目录（加密备份与策略配置）
/strm/                         # STRM 输出目录（建议与 Emby 挂载到相同容器路径 /strm）
/media/                        # NAS 本地硬盘下载与影视目录（硬链接保种需同属此挂载卷）
/CloudNAS/                     # CloudDrive2 挂载根目录（宿主机挂载务必加 :rslave）
```

---

## 四、健康检查与监控接口

MoviDock 暴露无鉴权轻量探针 `/health`，可直接对接 Docker `HEALTHCHECK`、Uptime Kuma 或自动化脚本：

```bash
curl -s http://127.0.0.1:8088/health
# 返回示例：
# {"name":"MoviDock","status":"ok","version":"0.1.11"}
```

---

## 五、反向代理与 HTTPS 配置 checklist

1. 同时为 `8088`（面板）和 `8020`（内置影视）或 `8092`（Emby 反代）配置标准 HTTPS 转发；
2. 必须透传 `Upgrade` / `Connection`（WebSocket 支持实时日志与播放会话状态）、`X-Real-IP`、`X-Forwarded-For`、`X-Forwarded-Proto`；
3. 关闭反代响应缓冲（`proxy_buffering off`），取消上传大小限制（`client_max_body_size 0`）；
4. 切勿在反代层拦截或重写 `302 Found` 响应头，否则客户端将无法拿到网盘直链。
