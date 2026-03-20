# 开发指南

## 1. 环境要求

- JDK 17+
- Maven 3.9+
- Node.js 20+
- npm 10+
- 如果要在本地切换到 Redis Token 存储，还需要 Redis 7+

## 2. 后端

启动：

```bash
mvn spring-boot:run
```

默认配置：

- 端口：`8080`
- Token 存储：`memory`
- Token TTL：`PT8H`

可用环境变量：

- `SERVER_PORT`
- `SYNLOG_AUTH_TOKEN_STORE`
- `SYNLOG_AUTH_TOKEN_TTL`
- `REDIS_HOST`
- `REDIS_PORT`
- `REDIS_DATABASE`

## 3. 前端

启动：

```bash
cd frontend/toolbox
npm install
npm run dev
```

环境变量：

- `VITE_API_BASE_URL=/api`
- `VITE_USE_MOCK=true`

行为说明：

- 当 `VITE_USE_MOCK=true` 时，前端走本地 Mock 处理器
- 当 `VITE_USE_MOCK=false` 时，前端直接调用后端 API

## 4. 验证

前端：

```bash
cd frontend/toolbox
cmd /c npm run build
```

后端：

```bash
mvn test
```

## 5. 切换 Redis Token 存储

示例：

```bash
SYNLOG_AUTH_TOKEN_STORE=redis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

代码里已经同时包含内存版和 Redis 版 Token 存储实现。
