<script setup lang="ts">
defineProps<{
  type:
    | 'mount-topology'
    | 'full-pipeline'
    | 'archive-decision'
    | 'strm-dual-trigger'
    | 'builtin-vs-emby'
    | 'member-cloud-routing'
  caption?: string
}>()
</script>

<template>
  <figure class="wd-shell">
    <!-- 1. DOCKER MOUNT TOPOLOGY -->
    <div v-if="type === 'mount-topology'" class="wd-canvas">
      <div class="wd-head">
        <span class="wd-badge purple">ARCHITECTURE · MOUNT TOPOLOGY</span>
        <strong>NAS 宿主机 ↔ MoviDock 容器路径挂载与 Emby 对齐示意图</strong>
      </div>

      <div class="wd-mount-rows">
        <div class="wd-mount-row-head">
          <div class="wd-col-title">NAS 宿主机真实目录</div>
          <div></div>
          <div class="wd-col-title">MoviDock 容器内部路径</div>
        </div>
        <div class="wd-mount-row">
          <div class="wd-box"><code>/volume1/docker/movidock/data</code><span>数据库、索引、海报与图标缓存</span></div>
          <div class="wd-arr-row"><span>读写持久</span><i>→</i></div>
          <div class="wd-box"><code>/app/data</code><span>DATA_DIR（升级不丢数据）</span></div>
        </div>
        <div class="wd-mount-row">
          <div class="wd-box"><code>/volume1/docker/movidock/config</code><span>任务配置、策略与插件参数</span></div>
          <div class="wd-arr-row"><span>读写持久</span><i>→</i></div>
          <div class="wd-box"><code>/app/config</code><span>CONFIG_DIR（配置持久化）</span></div>
        </div>
        <div class="wd-mount-row">
          <div class="wd-box cyan"><code>/volume1/media/strm</code><span>STRM 与 NFO / 海报共享输出目录</span></div>
          <div class="wd-arr-row cyan"><span>双方一致</span><i>→</i></div>
          <div class="wd-box cyan"><code>/strm</code><span>STRM_OUTPUT_ROOT（与 Emby 同路径）</span></div>
        </div>
        <div class="wd-mount-row">
          <div class="wd-box emerald"><code>/volume1/docker/clouddrive2/CloudNAS</code><span>CloudDrive2 FUSE 网盘挂载根</span></div>
          <div class="wd-arr-row emerald"><span>必加 :rslave</span><i>→</i></div>
          <div class="wd-box emerald"><code>/CloudNAS:rslave</code><span>CD2 重启后自动重挂载不断链</span></div>
        </div>
      </div>

      <div class="wd-footer-note">
        <span class="wd-pill cyan">关键原则</span>
        <span>若同时运行 Emby，务必把宿主机的 <code>/volume1/media/strm</code> 以相同容器路径 <code>/strm</code> 挂载给 MoviDock 与 Emby，避免路径错位导致无法定位海报与直链。</span>
      </div>
    </div>

    <!-- 2. FULL PIPELINE -->
    <div v-else-if="type === 'full-pipeline'" class="wd-canvas">
      <div class="wd-head">
        <span class="wd-badge purple">SYSTEM ARCHITECTURE · FULL PIPELINE</span>
        <strong>MoviDock 全栈影视自动化与内置媒体闭环全景</strong>
      </div>

      <div class="wd-flow-5">
        <div class="wd-stage">
          <span class="wd-num">01</span>
          <div class="wd-st-title">资源与存储层</div>
          <ul>
            <li>115 网盘 / 秒传</li>
            <li>CloudDrive2 API</li>
            <li>本地 PT 硬链接盘</li>
            <li>影视推荐 &amp; PT 站点</li>
          </ul>
        </div>
        <div class="wd-stage">
          <span class="wd-num">02</span>
          <div class="wd-st-title">归档刮削引擎</div>
          <ul>
            <li>TMDB + 随附 NFO</li>
            <li>电影/剧集二级分类</li>
            <li>洗版权重自动择优</li>
            <li>待处理人工核验</li>
          </ul>
        </div>
        <div class="wd-stage cyan">
          <span class="wd-num">03</span>
          <div class="wd-st-title">实时增量 STRM</div>
          <ul>
            <li>115 生活事件 + CD2</li>
            <li>秒生 .strm 零全扫</li>
            <li>剧集根目录海报同步</li>
            <li>云端 FFprobe 加速</li>
          </ul>
        </div>
        <div class="wd-stage emerald">
          <span class="wd-num">04</span>
          <div class="wd-st-title">媒体服务底座</div>
          <ul>
            <li>内置影视（8020 端口）</li>
            <li>Emby 302 反代（8092）</li>
            <li>动态库 &amp; 封面工作室</li>
            <li>会员中心 &amp; 会员云传</li>
          </ul>
        </div>
        <div class="wd-stage amber">
          <span class="wd-num">05</span>
          <div class="wd-st-title">全端 302 秒播</div>
          <ul>
            <li>Infuse / VidHub</li>
            <li>SenPlayer / Hills</li>
            <li>Yamby / Emby App</li>
            <li>4K HDR/DV 零转码</li>
          </ul>
        </div>
      </div>

      <div class="wd-footer-note">
        <span class="wd-pill purple">运维赋能</span>
        <span>全链路内置 <strong>AI 排障助手</strong>、<strong>Telegram / 企微双向远控</strong>、<strong>日志中心</strong> 与 <strong>NAS Docker 容器管理</strong>，单二进制统一调度。</span>
      </div>
    </div>

    <!-- 3. ARCHIVE DECISION -->
    <div v-else-if="type === 'archive-decision'" class="wd-canvas">
      <div class="wd-head">
        <span class="wd-badge purple">ARCHIVE WORKFLOW · 3 MODES</span>
        <strong>归档刮削三种来源模式与安全处理链路</strong>
      </div>

      <div class="wd-cards-3">
        <div class="wd-mode-card purple">
          <div class="wd-mode-top"><strong>模式一：CD2 网盘</strong><span>推荐</span></div>
          <p class="wd-mode-act">动作：CD2 云端移动（0 本地流量）</p>
          <p>走 CloudDrive2 原生 API 秒级移动与权重洗版，配合「115 生活事件」实时触发，完成后自动联动现有 STRM 任务。</p>
        </div>
        <div class="wd-mode-card cyan">
          <div class="wd-mode-top"><strong>模式二：115 直连</strong><span>免 CD2</span></div>
          <p class="wd-mode-act">动作：115 云端移动 + 直链 STRM</p>
          <p>无需部署 CloudDrive2，由 115 生活事件实时发现 + 定时兜底扫描驱动，整理完毕直接产出签名直链 STRM。</p>
        </div>
        <div class="wd-mode-card emerald">
          <div class="wd-mode-top"><strong>模式三：本地 / PT 盘</strong><span>保种首选</span></div>
          <p class="wd-mode-act">动作：硬链接（不动原文件）</p>
          <p>零占用双倍硬盘空间、绝不移动或删除原始做种文件；实时监听本地文件系统变动，整理后可直接入库播放。</p>
        </div>
      </div>

      <div class="wd-converge">
        <span>TMDB + 随附 NFO <code>&lt;tmdbid&gt;</code> 精准识别</span>
        <i>→</i>
        <span>二级分类模板 + 规范命名</span>
        <i>→</i>
        <span>权重洗版 / 同名保护</span>
        <i>→</i>
        <span>旁挂资料随移 + 联动 STRM</span>
      </div>
    </div>

    <!-- 4. STRM DUAL TRIGGER -->
    <div v-else-if="type === 'strm-dual-trigger'" class="wd-canvas">
      <div class="wd-head">
        <span class="wd-badge cyan">INCREMENTAL STRM · DUAL-TRIGGER</span>
        <strong>115 生活事件 + CloudDrive2 Webhook 实时增量双保险</strong>
      </div>

      <div class="wd-split-2">
        <div class="wd-box purple">
          <code>通道 A · 115 生活事件（直接转存 / 移入触发）</code>
          <span>捕获新文件 <code>parent_id</code> → 反查云端真实路径 → 自动刷新 CD2 对应父目录缓存 → 定向投递子目录</span>
        </div>
        <div class="wd-box cyan">
          <code>通道 B · CloudDrive2 Webhook（本地上传 / 移动触发）</code>
          <span>CD2 文件变更瞬间 HTTP 回调 MoviDock → 精确匹配 STRM 任务路径 → 跳过全库遍历</span>
        </div>
      </div>

      <div class="wd-converge">
        <span>精准增量生成 <code>.strm</code></span>
        <i>→</i>
        <span>同步剧集根目录 <code>tvshow.nfo</code> + <code>poster.jpg</code></span>
        <i>→</i>
        <span>云端 FFprobe 补全 <code>-mediainfo.json</code></span>
        <i>→</i>
        <span>通知内置影视 / Emby 局部刷新</span>
      </div>

      <div class="wd-footer-note">
        <span class="wd-pill emerald">安全护栏</span>
        <span>开启「同步删除」时务必配合「删除延迟确认（≥ 60 秒）」，失效项先进入<strong>清理暂存区</strong>，杜绝网盘挂载瞬间抖动导致大面积误删 STRM。</span>
      </div>
    </div>

    <!-- 5. BUILTIN VS EMBY -->
    <div v-else-if="type === 'builtin-vs-emby'" class="wd-canvas">
      <div class="wd-head">
        <span class="wd-badge purple">MEDIA ENGINE · DUAL MODE</span>
        <strong>内置影视引擎两种部署模式对比</strong>
      </div>

      <div class="wd-split-2">
        <div class="wd-mode-card purple">
          <div class="wd-mode-top"><strong>模式 A · Emby 只读第二库</strong><span>零侵入复用</span></div>
          <ul class="wd-ul">
            <li>开启「只读模式」：绝不往媒体盘或 STRM 目录写入任何文件</li>
            <li>一键迁移 Emby 媒体库、会员、观看记录与已刮削海报</li>
            <li>开启「复用已有 Emby 数据」：新剧缺图优先秒补，老片自动跳过</li>
            <li>独立 <code>8020</code> 端口对外提供高速 302 播放，分担原 Emby 负载</li>
          </ul>
        </div>
        <div class="wd-mode-card cyan">
          <div class="wd-mode-top"><strong>模式 B · 独立完整媒体服务器</strong><span>轻量替代</span></div>
          <ul class="wd-ul">
            <li>SQLite WAL 单文件引擎轻松承载 10 万+ 分集，空闲极低内存占用</li>
            <li>自带 TMDB 元数据刮削、演员表、动态规则片库与定时海报轮换</li>
            <li>侧车 <code>tvshow.nfo</code> / <code>poster.jpg</code> 到达自动 O(季数) 即时回刷</li>
            <li>云端 FFprobe 秒拉流信息，Infuse / VidHub / SenPlayer 直连即播</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 6. MEMBER CLOUD ROUTING -->
    <div v-else-if="type === 'member-cloud-routing'" class="wd-canvas">
      <div class="wd-head">
        <span class="wd-badge cyan">MEMBER CLOUD · 4 PLAYBACK MODES</span>
        <strong>会员中心 + 会员云传多账号池分流与 4 种播放模式</strong>
      </div>

      <div class="wd-cards-4">
        <div class="wd-mode-card emerald">
          <div class="wd-mode-top"><strong>1. 秒传直连</strong><span>0 宽带</span></div>
          <p>走会员自己绑定的 115 账号秒传并 302 直链播放，不消耗站主上传宽带，也不占公共号池。</p>
        </div>
        <div class="wd-mode-card purple">
          <div class="wd-mode-top"><strong>2. 负载均衡</strong><span>多号池</span></div>
          <p>由「账号池」内多个 115 账号按负载权重、地区分流与并发熔断智能调度，高并发依然丝滑。</p>
        </div>
        <div class="wd-mode-card cyan">
          <div class="wd-mode-top"><strong>3. 源盘直连</strong><span>亲友直连</span></div>
          <p>直接使用站主源 115 获取 302 直链，不经号池转存、不走家宽上传，适合家庭与少量亲友。</p>
        </div>
        <div class="wd-mode-card amber">
          <div class="wd-mode-top"><strong>4. 游客模式</strong><span>免绑 115</span></div>
          <p>经站主本机内置媒体 / Emby 中转直出流，会员无需绑定任何网盘账号即可直接观看。</p>
        </div>
      </div>
    </div>

    <figcaption v-if="caption" class="wd-caption">{{ caption }}</figcaption>
  </figure>
</template>

<style scoped>
.wd-shell {
  margin: 24px 0 28px;
}

.wd-canvas {
  border-radius: 18px;
  padding: 22px;
  border: 1px solid var(--md-card-border);
  background:
    radial-gradient(circle at 92% 8%, rgba(56, 189, 248, 0.09), transparent 44%),
    radial-gradient(circle at 8% 92%, rgba(124, 92, 255, 0.12), transparent 46%),
    var(--md-card-bg);
}

.wd-head {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 18px;
}

.wd-head strong {
  font-size: 1.05rem;
  color: var(--vp-c-text-1);
}

.wd-badge {
  align-self: flex-start;
  font-size: 0.7rem;
  font-weight: 750;
  letter-spacing: 0.08em;
  padding: 3px 9px;
  border-radius: 999px;
}

.wd-badge.purple {
  background: rgba(124, 92, 255, 0.18);
  color: #c4b5fd;
  border: 1px solid rgba(139, 110, 255, 0.35);
}

.wd-badge.cyan {
  background: rgba(56, 189, 248, 0.16);
  color: #7dd3fc;
  border: 1px solid rgba(56, 189, 248, 0.34);
}

/* Mount Topology (Row-Aligned) */
.wd-mount-rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wd-mount-row-head,
.wd-mount-row {
  display: grid;
  grid-template-columns: 1.15fr 76px 0.95fr;
  gap: 10px;
  align-items: center;
}

.wd-mount-row .wd-box {
  height: 100%;
  justify-content: center;
}

.wd-col-title {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--vp-c-text-2);
  padding-bottom: 4px;
  border-bottom: 1px solid var(--md-card-border);
}

.wd-box {
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--md-card-border);
  background: rgba(124, 92, 255, 0.05);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.wd-box.purple { border-color: rgba(139, 110, 255, 0.42); background: rgba(124, 92, 255, 0.09); }
.wd-box.cyan { border-color: rgba(56, 189, 248, 0.42); background: rgba(56, 189, 248, 0.08); }
.wd-box.emerald { border-color: rgba(16, 185, 129, 0.45); background: rgba(16, 185, 129, 0.08); }

.wd-box code {
  font-size: 0.74rem;
  font-weight: 650;
  overflow-wrap: anywhere;
  word-break: break-word;
  background: transparent;
  padding: 0;
}

.wd-box span {
  font-size: 0.76rem;
  color: var(--vp-c-text-2);
  line-height: 1.45;
}

.wd-arr-row {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  font-size: 0.7rem;
  font-weight: 650;
  color: var(--vp-c-text-2);
  white-space: nowrap;
}

.wd-arr-row i {
  font-style: normal;
  font-size: 1.1rem;
  line-height: 1;
  color: #8b6eff;
}

.wd-arr-row.cyan, .wd-arr-row.cyan i { color: #38bdf8; }
.wd-arr-row.emerald, .wd-arr-row.emerald i { color: #10b981; }

/* 5-Stage Full Pipeline (Balanced Grid for Doc Width) */
.wd-flow-5 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  gap: 10px;
}

.wd-stage {
  padding: 14px 12px;
  border-radius: 14px;
  border: 1px solid var(--md-card-border);
  background: rgba(124, 92, 255, 0.06);
}

.wd-stage.cyan { border-color: rgba(56, 189, 248, 0.36); background: rgba(56, 189, 248, 0.07); }
.wd-stage.emerald { border-color: rgba(16, 185, 129, 0.36); background: rgba(16, 185, 129, 0.07); }
.wd-stage.amber { border-color: rgba(245, 158, 11, 0.36); background: rgba(245, 158, 11, 0.07); }

.wd-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  font-size: 0.72rem;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(135deg, #7c5cff, #0ea5e9);
  margin-bottom: 8px;
}

.wd-st-title {
  font-size: 0.88rem;
  font-weight: 750;
  margin-bottom: 8px;
  color: var(--vp-c-text-1);
}

.wd-stage ul {
  margin: 0;
  padding-left: 15px;
  font-size: 0.77rem;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

/* Mode Cards */
.wd-cards-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.wd-cards-4 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.wd-split-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.wd-mode-card {
  padding: 15px;
  border-radius: 14px;
  border: 1px solid var(--md-card-border);
  background: rgba(124, 92, 255, 0.05);
}

.wd-mode-card.purple { border-color: rgba(139, 110, 255, 0.42); background: rgba(124, 92, 255, 0.09); }
.wd-mode-card.cyan { border-color: rgba(56, 189, 248, 0.42); background: rgba(56, 189, 248, 0.08); }
.wd-mode-card.emerald { border-color: rgba(16, 185, 129, 0.42); background: rgba(16, 185, 129, 0.08); }
.wd-mode-card.amber { border-color: rgba(245, 158, 11, 0.42); background: rgba(245, 158, 11, 0.08); }

.wd-mode-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.wd-mode-top strong {
  font-size: 0.92rem;
  color: var(--vp-c-text-1);
}

.wd-mode-top span {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  color: var(--vp-c-text-1);
  white-space: nowrap;
}

.wd-mode-act {
  margin: 0 0 6px !important;
  font-size: 0.8rem !important;
  font-weight: 700;
  color: var(--vp-c-brand-1) !important;
}

.wd-mode-card p {
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.58;
  color: var(--vp-c-text-2);
}

.wd-ul {
  margin: 8px 0 0;
  padding-left: 16px;
  font-size: 0.82rem;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.wd-converge {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px dashed rgba(139, 110, 255, 0.42);
  background: rgba(124, 92, 255, 0.06);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px 10px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.wd-converge i {
  font-style: normal;
  color: #38bdf8;
  font-weight: 800;
}

.wd-footer-note {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--md-card-border);
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.82rem;
  line-height: 1.58;
  color: var(--vp-c-text-2);
}

.wd-pill {
  flex-shrink: 0;
  font-size: 0.7rem;
  font-weight: 750;
  padding: 2px 9px;
  border-radius: 999px;
  margin-top: 2px;
}

.wd-pill.purple { background: rgba(124, 92, 255, 0.2); color: #c4b5fd; }
.wd-pill.cyan { background: rgba(56, 189, 248, 0.18); color: #7dd3fc; }
.wd-pill.emerald { background: rgba(16, 185, 129, 0.2); color: #6ee7b7; }

.wd-caption {
  margin-top: 10px;
  text-align: center;
  font-size: 0.8rem;
  color: var(--vp-c-text-3);
}

@media (max-width: 720px) {
  .wd-shell {
    margin: 18px 0 22px;
  }

  .wd-canvas {
    padding: 14px 12px;
    border-radius: 14px;
  }

  .wd-head {
    margin-bottom: 12px;
  }

  .wd-head strong {
    font-size: 0.94rem;
    line-height: 1.4;
  }

  .wd-badge {
    font-size: 0.65rem;
    padding: 2px 8px;
  }

  .wd-cards-4,
  .wd-cards-3,
  .wd-split-2,
  .wd-flow-5 {
    grid-template-columns: 1fr;
    gap: 9px;
  }

  .wd-mount-row-head {
    display: none;
  }

  .wd-mount-row {
    grid-template-columns: 1fr;
    gap: 5px;
  }

  .wd-box {
    padding: 9px 10px;
    border-radius: 10px;
  }

  .wd-box code {
    font-size: 0.71rem;
    line-height: 1.45;
  }

  .wd-box span {
    font-size: 0.74rem;
  }

  .wd-arr-row {
    flex-direction: row;
    justify-content: center;
    gap: 6px;
  }

  .wd-arr-row i {
    transform: rotate(90deg);
  }

  .wd-stage {
    padding: 12px;
    border-radius: 12px;
  }

  .wd-stage ul {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
    gap: 4px 14px;
    font-size: 0.75rem;
    line-height: 1.5;
  }

  .wd-stage li {
    margin: 0;
  }

  .wd-mode-card {
    padding: 12px;
    border-radius: 12px;
  }

  .wd-mode-top strong {
    font-size: 0.88rem;
  }

  .wd-converge {
    flex-direction: column;
    align-items: stretch;
    text-align: center;
    padding: 10px 12px;
    gap: 4px;
    font-size: 0.77rem;
  }

  .wd-converge i {
    transform: rotate(90deg);
    line-height: 1;
  }

  .wd-footer-note {
    flex-direction: column;
    gap: 6px;
    font-size: 0.78rem;
    margin-top: 12px;
    padding-top: 10px;
  }
}
</style>

<style>
html:not(.dark) .wd-shell .wd-badge.purple { color: #5b21b6; }
html:not(.dark) .wd-shell .wd-badge.cyan { color: #0369a1; }
html:not(.dark) .wd-shell .wd-pill.purple { color: #5b21b6; }
html:not(.dark) .wd-shell .wd-pill.cyan { color: #0369a1; }
html:not(.dark) .wd-shell .wd-pill.emerald { color: #047857; }
html:not(.dark) .wd-shell .wd-mode-top span { background: rgba(79, 70, 229, 0.1); color: #4338ca; }
</style>
