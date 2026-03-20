# 架构说明

## 1. 仓库分层

- 后端：Spring Boot
- 前端：Vue 3 + Vite + Pinia + Vue Router + Element Plus
- 数据库脚本：`database/mysql`
- 文档：`docs`

## 2. 登录架构

### 前端

- `frontend/toolbox/src/modules/system/api.ts` 定义登录、会话、手册 API 调用
- `frontend/toolbox/src/api/request.ts` 负责统一请求处理和 Token 注入
- `frontend/toolbox/src/stores/auth.ts` 管理 Token、用户、过期时间和退出登录
- `frontend/toolbox/src/modules/system/mock.ts` 提供 Mock 登录与手册数据

### 后端

- `SecurityConfig` 定义无状态安全策略
- `BearerTokenAuthenticationFilter` 负责解析 Bearer Token
- `AuthTokenStore` 是 Token 存储抽象
- `InMemoryAuthTokenStore` 是默认实现
- `RedisAuthTokenStore` 是预留的 Redis 实现

## 3. 手册下发

当前状态：

- 登录页按钮会加载 `/api/system/manual/current`
- 后端返回内联手册内容
- 前端在弹窗中展示手册内容

后续状态：

- 后端可以返回 OSS 元数据或 URL
- 前端按钮入口保持不变

## 4. 为什么这样设计

- 在真实认证后端启用前，先完成前端登录流程
- 提前稳定 API 合同
- 预留 Redis 支持，但不强制每次本地运行都依赖 Redis
- 将手册入口固定在登录页，让用户在登录前也能先查看说明
