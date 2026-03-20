# 认证与手册 API 合同

## 1. 统一响应结构

所有 API 都返回：

```json
{
  "code": 0,
  "message": "成功",
  "data": {}
}
```

规则如下：

- `code = 0` 表示成功
- 非 0 表示失败
- `message` 为可直接展示的提示信息
- `data` 为业务数据载荷

## 2. 认证 API

### POST `/api/auth/login`

用途：使用用户名和密码登录。

请求：

```json
{
  "username": "demo.admin",
  "password": "toolbox"
}
```

响应：

```json
{
  "code": 0,
  "message": "成功",
  "data": {
    "token": "syn_xxx",
    "tokenType": "Bearer",
    "expiresAt": "2026-03-19T08:00:00Z",
    "user": {
      "id": 1,
      "username": "demo.admin",
      "name": "系统管理员",
      "roleName": "平台管理员"
    }
  }
}
```

### POST `/api/auth/logout`

用途：使当前 Token 失效。

请求头：

```text
Authorization: Bearer <token>
```

### GET `/api/auth/session`

用途：获取当前已认证会话。

请求头：

```text
Authorization: Bearer <token>
```

## 3. 手册 API

### GET `/api/system/manual/current`

用途：获取登录页“使用手册”按钮展示的当前手册内容。

响应字段：

- `title`
- `version`
- `summary`
- `sourceType`：`INLINE` 或 `OSS_URL`
- `contentType`：`TEXT` 或 `MARKDOWN`
- `content`
- `ossUrl`
- `lastUpdatedAt`

## 4. 当前实现说明

- 前端默认使用 Mock 模式
- 前端请求路径与后端 API 路径已经对齐
- 后端已经暴露认证与手册接口
- Token 存储当前默认使用内存，后续可以切换到 Redis

## 5. 后续演进

### 认证

- 接入真实用户存储
- 将登录切换到正式的 Spring Security 认证流程
- 使用 Redis 管理 Token 过期与失效

### 手册下发

- 将手册内容迁移到 OSS
- 保持前端按钮入口不变
- 由后端返回 OSS 元数据或 URL
