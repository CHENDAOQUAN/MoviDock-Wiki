# 开放 API（Open API v1）与 Webhook 对接

从 **`v0.0.98`** 起，MoviDock 提供标准 RESTful **开放 API v1（`/api/v1/*`）** 与 **HMAC-SHA256 出站 Webhook**，方便第三方机器人、发卡平台、自动化脚本、自建聚合前端或外部工具安全对接 MoviDock 的六大核心业务域。

---

## 一、快速开启与调试文档

1. 使用**主管理员**账号登录 MoviDock，进入「**系统设置 → 开放 API**」（`/settings?view=openapi`）；
2. 开启「启用开放 API」，按需配置允许跨域调用的 **CORS 白名单**（留空则仅同源/服务端调用）；
3. 点击「创建 API Key」，勾选所需的精细权限 Scope 与每分钟限流额度（默认 `120 req/min`，最高 `6000 req/min`），复制仅展示一次的明文密钥（格式：`mdk_live_...`，服务端仅保存 SHA-256 哈希）；
4. 直接在浏览器访问内建的 **100% 离线零 CDN 交互式文档**与标准 OpenAPI 3.0.3 描述文件：
   - 交互式在线调试页：`http://NAS_IP:8088/api/v1/docs`
   - OpenAPI 3.0.3 JSON Schema：`http://NAS_IP:8088/api/v1/openapi.json`

---

## 二、鉴权方式、限流与响应格式

### 1. 认证请求头（任选其一）

```http
Authorization: Bearer mdk_live_xxxxxxxxxxxxxxxx
```

或：

```http
X-API-Key: mdk_live_xxxxxxxxxxxxxxxx
```

### 2. 统一响应包络与限流头

所有 `/api/v1/*` 接口返回 JSON 并附带以下响应头：
- `X-Request-Id`：单次请求追踪 ID
- `X-RateLimit-Limit` / `X-RateLimit-Remaining`：当前 Key 滑动窗口限流配额与剩余次数（超限返回 `429 Too Many Requests` 与 `Retry-After`）

成功响应示例：

```json
{
  "ok": true,
  "requestId": "req_...",
  "data": { ... }
}
```

错误响应示例：

```json
{
  "ok": false,
  "requestId": "req_...",
  "error": {
    "code": "insufficient_scope",
    "message": "当前 API Key 缺少所需权限：transfer:write"
  }
}
```

---

## 三、6 大业务域与 11 项权限 Scope

创建 API Key 时可勾选单项权限，或选择 `*`（全权）：

| 模块 | Scope | 接口清单 | 说明 |
| --- | --- | --- | --- |
| **系统状态** | `system:read` | `GET /api/v1/ping`<br>`GET /api/v1/system/status` | 连通性探活、版本号、当前 Key 权限与核心组件状态概览 |
| **资源转存** | `transfer:read`<br>`transfer:write` | `POST /api/v1/transfers`<br>`GET /api/v1/transfers`<br>`GET /api/v1/transfers/{id}` | 提交 115 分享 / 离线链接并触发自动归档；查询转存列表及单个批次的 **5 阶段任务时间线（转存 → 识别 → 归档 → STRM → 入库）** |
| **归档刮削** | `archive:read`<br>`archive:write` | `GET /api/v1/archive/stats`<br>`GET /api/v1/archive/sources`<br>`POST /api/v1/archive/sources/{id}/scan`<br>`GET /api/v1/archive/jobs`<br>`GET /api/v1/archive/candidates`<br>`POST /api/v1/archive/jobs/{id}/retry`<br>`POST /api/v1/archive/jobs/{id}/cancel` | 查看归档统计、监控源、作业与待处理/失败候选；触发扫描、重试或取消作业 |
| **串流 STRM** | `strm:read`<br>`strm:write` | `GET /api/v1/strm/tasks`<br>`GET /api/v1/strm/tasks/{id}/runs`<br>`POST /api/v1/strm/tasks/{id}/run`<br>`POST /api/v1/strm/tasks/{id}/pause` | 查看 STRM 任务与运行记录；触发全量/增量/重试同步或暂停任务 |
| **内置影视** | `media:read`<br>`media:write` | `GET /api/v1/media/libraries`<br>`GET /api/v1/media/items`<br>`GET /api/v1/media/items/{id}`<br>`POST /api/v1/media/libraries/{id}/scan`<br>`POST /api/v1/media/notify`<br>`POST /api/v1/media/items/{id}/refresh` | 查询内置媒体库与搜索影视详情；触发目录库扫描、外部路径增量入库及单条元数据刷新 |
| **会员服务** | `members:read`<br>`members:write` | `GET /api/v1/members`<br>`POST /api/v1/members`<br>`GET /api/v1/members/{id}`<br>`PATCH /api/v1/members/{id}`<br>`DELETE /api/v1/members/{id}`<br>`POST /api/v1/members/{id}/renew`<br>`GET /api/v1/members/codes`<br>`POST /api/v1/members/codes`<br>`GET /api/v1/members/policies` | 会员开户、续期、启停、改密、删除、查询策略模板及批量生成卡密注册码（卡密需实例已授权） |

### 常用 `curl` 示例

```bash
# 1. 检测 Key 与版本
curl -s http://127.0.0.1:8088/api/v1/ping \
  -H "Authorization: Bearer mdk_live_YOUR_KEY"

# 2. 提交 115 分享链接并自动归档，随后按批次 ID 查询 5 阶段时间线
curl -s -X POST http://127.0.0.1:8088/api/v1/transfers \
  -H "Authorization: Bearer mdk_live_YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://115cdn.com/s/xxxxxx?password=abcd"}'

curl -s http://127.0.0.1:8088/api/v1/transfers/<BATCH_ID> \
  -H "Authorization: Bearer mdk_live_YOUR_KEY"
```

---

## 四、出站 Webhook 与 HMAC-SHA256 验签

在「**系统设置 → 开放 API**」中添加 Webhook 订阅后，MoviDock 会在对应事件发生时向目标 URL 发送 `POST` JSON 请求（超时 8 秒），并携带如下标准签名头：

| 请求头 | 说明 |
| --- | --- |
| `X-MoviDock-Event` | 事件名（如 `transfer.submitted`、`archive.scan_triggered`、`strm.triggered`、`media.ingested`、`member.created`、`member.renewed`、`member.updated`、`member.deleted`、`ping`） |
| `X-MoviDock-Delivery` | 本次投递唯一 ID |
| `X-MoviDock-Timestamp` | Unix 秒级时间戳（建议接收端校验与当前时间偏差 ≤ 300 秒防重放） |
| `X-MoviDock-Signature` | `sha256=<hex>`，签名原文为 `"{timestamp}.{raw_body}"`，密钥为创建 Webhook 时生成的 `whsec_...` |

### Python 验签示例

```python
import hashlib, hmac

def verify_movidock_webhook(secret: str, timestamp: str, raw_body: bytes, signature: str) -> bool:
    expected = "sha256=" + hmac.new(
        secret.encode("utf-8"),
        f"{timestamp}.".encode("utf-8") + raw_body,
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)
```
