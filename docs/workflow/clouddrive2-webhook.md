# 存储连接：115 授权与 CloudDrive2 回调

打通 **115 授权** 与 **CloudDrive2** 是实现「网盘新片秒级归档 + 零全量扫盘精准增量 STRM + 302 满速直链播放」的基石。本章详细拆解两项核心连接的原理与配置步骤。

<WikiDiagram type="strm-dual-trigger" caption="图 3：115 生活事件与 CloudDrive2 Webhook 双通道实时增量闭环示意图" />

---

## 一、115 网盘授权（支持多账号与全局复用）

### 1. 配置入口与扫码步骤

1. 进入 MoviDock 左侧「**插件中心**」，找到「**存储服务 → 115 授权**」卡片；
2. 点击进入详情页，选择登录终端类型并生成二维码，使用手机 115 App 扫码确认即可完成主账号授权；
3. 如有多账号需求（如大库轮询、独立下载账号或给会员云传配置号池），可在同一页面继续添加多个 115 账号并分别备注名称。

<figure class="md-shot">
  <img src="/images/ui/plugins-center.jpg" alt="MoviDock 插件中心 115 授权与 CloudDrive2 入口" loading="lazy" />
  <figcaption>插件中心集中管理 115 授权、CloudDrive2、TMDB、OpenSubtitles、AI 助手等 17 款内置能力</figcaption>
</figure>

### 2. 一次授权，全系统共享

完成 115 授权后，MoviDock 以下全部模块都会**直接复用同一份安全加密的授权凭据**，无需四处重复粘贴 Cookie：

- **115 生活事件监听**：实时捕获网盘转存、移入、重命名、删除事件，主动驱动归档刮削与 STRM 增量更新；
- **文件管理（p115 网盘）**：免挂载直接在浏览器里管理 115 文件目录；
- **115 直连整理与直链 STRM**：即使不装 CloudDrive2 也能完成云端归档和签名 302 直链播放；
- **115 秒传 / 资源接收 / 大包筛选 / 网盘查重**：全套网盘工具开箱可用。

::: warning 账号安全与防风控提示
- 115 账号建议保持单一常用终端登录类型，避免短时间内高频切换终端反复扫码；
- MoviDock 内置了请求频率控制与本地校验缓存，开启实时增量后切勿再额外设置高频定时全量扫盘，能最大程度保护网盘账号稳定。
:::

---

## 二、CloudDrive2 连接与 API 配置

如果你在 NAS 上使用 CloudDrive2 挂载 115 / 阿里云盘等云存储：

1. 先确认 MoviDock 的 Docker Compose 中已经带 `:rslave` 正确挂载了 CD2 目录（例如 `- /volume1/docker/clouddrive2/CloudNAS:/CloudNAS:rslave`）；
2. 在 CloudDrive2 后台获取 API Token（或确认 gRPC/HTTP 服务端口，默认 `19798`）；
3. 进入 MoviDock「**插件中心 → CloudDrive2**」，填入：
   - **服务地址**：如 `http://192.168.1.10:19798`（与 MoviDock 同机且均为 host 网络时可填 `http://127.0.0.1:19798`）；
   - **API Token**：粘贴对应的访问令牌；
4. 点击「**检测连接**」，显示连通成功并出现延迟毫秒数即表示接通。

---

## 三、配置 CloudDrive2 Webhook 实时回调

配置 Webhook 后，只要通过 CD2 上传、移动、重命名或删除网盘文件，CD2 会在毫秒级通知 MoviDock 精准刷新对应子目录，彻底告别低效全量扫盘。

### 配置步骤

1. 打开 MoviDock 左侧「**串流生成 → 实时监控**」；
2. 点击页面中的「**Webhook 设置**」，复制 MoviDock 生成的 **CloudDrive2 全局 Webhook 接收地址**（形如 `http://NAS_IP:8088/api/webhook/clouddrive2?...`）；
3. 打开 CloudDrive2 管理后台 → 进入「**Webhook / 文件变更通知**」配置页；
4. 将复制的 URL 粘贴进去，勾选需要通知的文件事件（新增 / 移动 / 重命名 / 删除），保存并启用；
5. 测试上传或移动一个小文件，回到 MoviDock「**串流生成 → 实时监控**」或「**日志中心**」，看到累计事件数 `+1` 且仅针对变动子目录执行增量即表示彻底打通。

<figure class="md-shot">
  <img src="/images/ui/strm-monitor.jpg" alt="MoviDock STRM 增量实时监控与 Webhook 管理界面" loading="lazy" />
  <figcaption>串流生成 → 实时监控：一站查看全局 Webhook 事件计数、各任务同步策略与最近触发时间</figcaption>
</figure>

---

## 四、核心亮点：115 生活事件 + CD2 双保险机制

很多用户会遇到一个常见痛点：**直接用手机 115 App 转存或第三方工具秒传进 115 网盘的新片，因为没有经过 CloudDrive2 挂载写入，CD2 本地目录缓存没刷新，自然不会触发 CD2 Webhook！**

MoviDock（`v0.0.81+`）内置了独特的**双保险联动机制**来彻底解决这个问题：

1. 只要你同时完成了 **115 授权**，并在 STRM 任务里准确填写了对应的 **`cloudRootPath`（云端根路径，如 `/115/影视库/剧集`）**；
2. 当手机/网页直接向 115 转存或移入新文件时，MoviDock 通过 **115 生活事件** 毫秒级捕获文件 ID 与 `parent_id`，自动反查真实云端路径；
3. MoviDock 自动调用 CloudDrive2 API **精准刷新该片对应的父目录缓存**（绝不刷新整盘），随后立刻触发局部增量生成 `.strm`、拷贝剧集根目录 `tvshow.nfo` 与 `poster.jpg`，并通知内置影视 / Emby 局部入库！

两条通道互为备份，无论文件从哪条路径进入网盘，都能实现**零漏网、零全量扫盘、秒级出海报**。
