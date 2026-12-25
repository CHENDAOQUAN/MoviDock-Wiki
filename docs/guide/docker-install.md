# Docker 部署与 NAS 挂载精讲

MoviDock 官方镜像 `chendaquan/movidock:latest` 原生提供 **`linux/amd64`**（x86 架构 NAS / 软路由 / 服务器）与 **`linux/arm64`**（ARM 架构 NAS / 树莓派 / 极空间等）双架构支持，拉取时 Docker 会自动匹配本机架构，无需任何外置数据库或依赖容器。

## 一、交互式 Compose 配置生成器

根据你的 NAS 系统与实际目录填写下方表单，即可一键复制可直接运行的 `docker-compose.yml`：

<ComposeBuilder />

## 二、目录挂载拓扑与核心规则（必读）

部署 NAS 影视自动化最容易踩坑的地方**几乎全在目录挂载与权限**。开始部署前，请先看懂下面这张宿主机与容器的映射关系图：

<WikiDiagram type="mount-topology" caption="图 2：NAS 宿主机真实目录映射到 MoviDock 容器内部的标准拓扑，注意 :rslave 与 /strm 一致性" />

### 必须牢记的四条黄金法则

1. **`/app/data` 与 `/app/config` 必须映射为持久化目录**
   - `/app/data` 存放 SQLite 媒体库索引、STRM 持久化索引、海报缓存、PT 站点图标缓存与运行日志；
   - `/app/config` 存放归档策略、监控源、STRM 任务与系统配置；
   - **只要这两个目录做了宿主机持久化映射，以后无论怎么拉取新镜像、重建或升级容器，你的全部数据与配置都不会丢失。**
2. **CloudDrive2 挂载根目录必须追加 `:rslave` 传播模式**
   - 标准写法：`- /volume1/docker/clouddrive2/CloudNAS:/CloudNAS:rslave`；
   - **为什么必须加 `:rslave`？** CloudDrive2 通过 Linux FUSE 将 115 等网盘挂载到宿主机。如果 Docker 挂载不加 `:rslave`，一旦宿主机上的 CD2 容器重启或网络重连，MoviDock 容器里看到的 `/CloudNAS` 就会变成空文件夹或报 `Transport endpoint is not connected`。加上 `:rslave` 后，宿主机重新挂载会自动传播进 MoviDock 容器，彻底不断链。
3. **同时运行 Emby 时，`/strm` 映射路径务必保持一致**
   - 建议将宿主机的 STRM 输出目录（如 `/volume1/media/strm`）在 **MoviDock 容器** 和 **Emby 容器** 里**都映射为 `/strm`**；
   - 这样 MoviDock 写入 `/strm/剧集/...` 后通知 Emby 刷新、或者内置影视一键迁移/复用 Emby 元数据时，路径天然一一对应，零手工换算误差。
4. **本地 PT 保种需要硬链接时，下载目录与目标影视库必须在同一宿主机挂载卷内**
   - Linux 硬链接要求源文件和目标文件位于**同一个容器挂载点**（且同属宿主机同一个磁盘分区/存储空间）。
   - **正确写法**：只挂载父级目录 `- /volume1/media:/media`，里面放 `/media/downloads` 和 `/media/library`（二者同在 `/media` 挂载点内，硬链接瞬时完成且 `0` 额外磁盘占用）；
   - **错误写法**：把 `/volume1/downloads:/downloads` 和 `/volume1/library:/library` 拆成两条独立 `-v` 挂载——即使宿主机是同一块硬盘，容器内跨挂载点也会报 `Invalid cross-device link` 而无法硬链接！

## 三、如何确认你的 `PUID` 和 `PGID`？

`PUID` / `PGID` 决定了 MoviDock 容器进程读写 NAS 文件时使用的用户身份。如果填错，常会导致无法在 `/strm` 写文件或无法读取下载目录。

通过 SSH 登录你的 NAS 执行 `id` 命令即可查看当前管理员账号的 UID 与 GID：

```bash
id
# 输出示例：uid=1000(admin) gid=1000(users) ...
```

各主流 NAS 常见默认值速查：

| NAS 系统 | 常见 `PUID` | 常见 `PGID` | 常见数据根路径前缀 |
| --- | --- | --- | --- |
| **绿联 UGOS Pro** | `1000` | `1000` | `/volume1/...` |
| **飞牛 fnOS** | `1000` | `1000` | `/vol1/1000/...` |
| **群晖 DSM 7.x** | `1026` | `100` | `/volume1/...` |
| **Unraid** | `99` | `100` | `/mnt/user/...` |
| **极空间 ZOS** | `0` 或系统默认 | `0` 或系统默认 | 图形界面勾选共享文件夹 |

## 四、各大 NAS 平台分步部署指南

### 1. 绿联 UGOS Pro（Docker 项目部署）

1. 在「文件管理」中提前建好目录：
   - `/volume1/docker/movidock/data`
   - `/volume1/docker/movidock/config`
   - `/volume1/media/strm`
2. 打开 UGOS Pro「**Docker → 项目 → 创建**」，项目名称填 `movidock`，存放路径选 `/volume1/docker/movidock`；
3. 将上方生成器生成的「绿联 UGOS Pro」YAML 粘贴进编辑器（如果已装 CloudDrive2，确认你的 `CloudNAS` 真实路径并保留 `:rslave`）；
4. 点击「立即部署」，等待镜像拉取完成后，浏览器打开 `http://你的绿联IP:8088`。

### 2. 飞牛 fnOS（Docker Compose 部署）

1. 在「文件管理 → 我的文件」中找到个人存储根路径（右键文件夹属性 → 复制原始路径，常见为 `/vol1/1000/...`；Docker 选择路径界面可能显示为 `存储空间 1/用户 1000 的文件/...`，但 YAML 中须填写 Linux 真实路径 `/vol1/1000/...`）；
2. **务必先在文件管理中手动新建** `docker/movidock/data`、`docker/movidock/config` 和 `media/strm`，避免 Docker 启动时以 `root` 自动创建目录导致文件管理中不可见或 `PUID=1000` 写入权限异常；
3. 打开 fnOS「**Docker → Compose → 新增项目**」，选择路径并选择「创建 `docker-compose.yml`」；
4. 粘贴上方生成器生成的「飞牛 fnOS」配置，确认 `network_mode: host` 与 CD2 的 `:rshared`（或 `:rslave`）路径无误；若本机已有 Emby 容器使用 `UID=1000, GID=100`，可将 MoviDock 的 `PGID` 一并对齐为 `100` 或确保共享媒体目录属组可读写；
5. 点击创建并启动，浏览器访问 `http://你的飞牛IP:8088`。

### 3. 群晖 DSM 7.2+（Container Manager 部署）

1. 在「File Station」的 `docker` 共享文件夹下新建 `movidock/data`、`movidock/config`，在 `video` 下新建 `strm`；
2. 打开「**Container Manager → 项目 → 新增**」，项目名称填 `movidock`，路径选 `/docker/movidock`，来源选「创建 `docker-compose.yml`」；
3. 粘贴上方生成器生成的「群晖 DSM」配置，重点核对 `PUID: "1026"`、`PGID: "100"`（或你 SSH `id` 查到的实际值）；
4. 如需读取 CloudDrive2 挂载目录，确保宿主机已开启共享挂载传播（`mount --make-shared /volume1/docker/clouddrive2/CloudNAS`）并在 Compose 中使用 `:rslave`；
5. 构建启动后访问 `http://你的群晖IP:8088`。

### 4. Unraid / 通用 Linux SSH 命令行部署

```bash
# 1. 创建工作与持久化目录
mkdir -p /opt/movidock/{data,config,strm}
cd /opt/movidock

# 2. 保存 docker-compose.yml 后拉取并后台启动
docker compose pull
docker compose up -d

# 3. 验证服务健康状态与版本号
curl -s http://127.0.0.1:8088/health
# 正常返回示例：{"name":"MoviDock","status":"ok","version":"0.0.94"}
```

::: tip 关于宿主机 Docker 容器管理功能
如果你想在 MoviDock 左侧「**容器管理**」里直接查看和启停同一台 NAS 上的其它 Docker 容器，只需在 `volumes` 中增加一行只读或读写套接字挂载即可（不需要该功能可不挂）：
```yaml
- /var/run/docker.sock:/var/run/docker.sock
```
:::

## 五、首次初始化与容器挂载自检

1. 浏览器访问 `http://NAS_IP:8088`，首次进入会自动跳转到 **初始化向导（`/setup`）**，设置管理员用户名、昵称与密码（建议 10 位以上包含字母与数字）。
2. 登录进入工作台后，**强烈建议第一时间打开左侧「文件管理 → 本地目录」**，肉眼确认 `/strm`、`/media`、`/CloudNAS` 是否都能正常展开并看到里面的真实文件夹——这一步能提前排除 95% 的挂载与权限问题。

## 六、公网 HTTPS 反向代理配置示例

如果你希望通过自定义域名（如 `https://media.example.com`）安全访问 MoviDock 面板、内置影视或接收外部 Webhook，反向代理务必开启 **WebSocket 透传**、**真实 IP 转发**与**不缓冲大文件/流式响应**：

### Caddy 示例（自动申请 HTTPS 证书）

```text
# MoviDock Web 管理面板
media.example.com {
    reverse_proxy 127.0.0.1:8088
}

# 内置影视 8020 端口独立域名（给 Infuse / VidHub 外网直连）
play.example.com {
    reverse_proxy 127.0.0.1:8020
}
```

### Nginx / Lucky 关键转发头

```nginx
location / {
    proxy_pass http://127.0.0.1:8088;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_buffering off;
    client_max_body_size 0;
}
```

::: warning HTTPS 混合内容与 Cookie 注意事项
- 当通过 HTTPS 域名反代访问时，请确保在「**系统设置 → 网络与访问**」核对「对外链接地址」，避免页面为 HTTPS 而内部回调或播放链接仍为明文 HTTP；
- 如果仅在局域网纯 HTTP 下访问却遇到登录后被踢回登录页，请在环境变量中添加 `COOKIE_SECURE: "false"` 并重启容器。
:::

## 七、日常升级与无损迁移

```bash
# 日常拉取最新版（保留全部 data/config/strm）
docker compose pull && docker compose up -d
```

- **锁定指定版本**：将镜像名改为 `chendaquan/movidock:0.0.94` 即可固定版本；
- **跨设备迁移 NAS**：停止旧机容器，完整打包复制 `./data` 和 `./config`（以及 `./strm`）到新机对应目录，保持相同 `compose.yaml` 启动即可秒级恢复全部媒体索引、会员账号与任务配置；也可以在「**系统设置 → 备份与恢复**」一键导出加密配置包。
