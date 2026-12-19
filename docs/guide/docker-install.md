# Docker 部署与 NAS 挂载指南

MoviDock 官方镜像 `chendaquan/movidock:latest` 原生支持 **`linux/amd64`** 与 **`linux/arm64`** 双架构（含 SBOM 与 Provenance 溯源），适配绿联、飞牛、群晖、极空间、Unraid 与各类 Linux 服务器。

## 一、交互式 Compose 生成器

直接选择你的 NAS 系统并微调宿主机目录，点击一键复制即可：

<ComposeBuilder />

## 二、目录挂载铁律（90% 新手踩坑点都在这里）

在点下 `docker compose up -d` 之前，务必核对这 4 条路径规范：

1. **必须持久化 `/app/data` 和 `/app/config`**
   - `/app/data` 保存 SQLite 数据库、媒体库索引、海报缓存、PT 站点图标缓存与运行日志；
   - `/app/config` 保存所有任务、插件与系统配置；升级镜像时绝不丢失数据。
2. **CloudDrive2 挂载目录必须带 `:rslave` 传播模式**
   - 例如 `- /volume1/docker/clouddrive2/CloudNAS:/CloudNAS:rslave`；
   - 不加 `:rslave` 会导致宿主机 CD2 重启或重连后，MoviDock 容器内看到空目录或 `Transport endpoint is not connected`。
3. **Emby 与 MoviDock 的 `/strm` 路径尽量保持一致**
   - 如果同时使用 Emby 和 MoviDock，推荐两个容器都把 STRM 目录挂载到容器内的 `/strm`（或在 STRM 任务里明确填写 Emby 侧映射根目录），避免 Emby 找不到文件或 302 路径对不上。
4. **`PUID` / `PGID` 要与 NAS 媒体目录所有者一致**
   - 绿联 / 飞牛常见为 `1000:1000`，群晖常见为 `1026:100`，Unraid 常见为 `99:100`；填错会导致无法写入 `.strm` 或 `tvshow.nfo`。

## 三、主流 NAS 部署要点

### 绿联 UGOS Pro
- 打开「Docker → 项目 → 新建项目」，粘贴上方生成的 `compose.yaml`；
- 确认宿主机路径前缀（通常为 `/volume1/...`）已在文件管理器中提前创建好空目录；
- `network_mode: host` 可直接避免端口映射遗漏，创建完成后浏览器访问 `http://NAS_IP:8088`。

### 飞牛 fnOS
- 在「Docker → Compose → 新增项目」中粘贴 `compose.yaml`；
- 飞牛用户目录通常在 `/vol1/1000/...`，可直接通过飞牛文件管理右键「复制原始路径」核对；
- 若同时使用飞牛内网 CD2，务必将 CD2 挂载点按 `:rslave` 挂载。

### 群晖 DSM（Container Manager）
- 打开「Container Manager → 项目 → 新增」，选择项目文件夹并粘贴 `compose.yaml`；
- 通过 SSH 执行 `id 你的用户名` 获取准确的 `PUID` 和 `PGID`（默认管理员一般为 `1026` / `100`）；
- 若开启了群晖防火墙，放行 `8088` 与 `8020`（内置影视播放器端口）。

### Unraid / 通用 Linux
- 将配置保存为 `compose.yaml`，在同目录运行：

```bash
docker compose pull
docker compose up -d
```

## 四、首次登录与升级命令

- **首次访问**：打开 `http://你的NAS_IP:8088`，首次进入会引导创建管理员账号（镜像内不包含任何默认账号、Cookie 或密钥）。
- **检查运行状态**：访问 `http://你的NAS_IP:8088/health` 可查看当前版本号与进程健康状态。
- **后续一键升级**：

```bash
docker compose pull && docker compose up -d
```

::: tip 升级后缓存无损
镜像升级只替换程序二进制，`/app/data` 与 `/app/config` 中的所有数据库、索引、海报缓存和任务配置均自动保留并平滑迁移。
:::
