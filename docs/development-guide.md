# Development Guide

## 1. Requirements

- JDK 17+
- Maven 3.9+
- Node.js 20+
- npm 10+
- Redis 7+ only if you want to switch the token store to Redis locally

## 2. Backend

Run:

```bash
mvn spring-boot:run
```

Default configuration:

- port: `8080`
- token store: `memory`
- token TTL: `PT8H`

Available environment variables:

- `SERVER_PORT`
- `SYNLOG_AUTH_TOKEN_STORE`
- `SYNLOG_AUTH_TOKEN_TTL`
- `REDIS_HOST`
- `REDIS_PORT`
- `REDIS_DATABASE`

## 3. Frontend

Run:

```bash
cd frontend/toolbox
npm install
npm run dev
```

Environment variables:

- `VITE_API_BASE_URL=/api`
- `VITE_USE_MOCK=true`

Behavior:

- when `VITE_USE_MOCK=true`, the frontend uses local mock handlers
- when `VITE_USE_MOCK=false`, the frontend calls the backend APIs

## 4. Verification

Frontend:

```bash
cd frontend/toolbox
cmd /c npm run build
```

Backend:

```bash
mvn test
```

## 5. Redis Token Store Switch

Example:

```bash
SYNLOG_AUTH_TOKEN_STORE=redis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

The code already contains both memory and Redis token-store implementations.
