# Synlog

Synlog 是一个内部工作空间，包含 Spring Boot 后端、Vue 前端和 MySQL 初始化脚本。
当前交付版本已经具备完整的前端登录流程、用于界面联调的 Mock 认证、预留的认证/手册 API，以及首版用户手册文档集。

## 仓库结构

- `src/`: Spring Boot 后端源码
- `frontend/toolbox`: Vue 3 + Vite 前端工作区
- `database/mysql`: MySQL 初始化脚本
- `docs`: 用户手册、API 合同、开发说明和架构说明

## 当前范围

- 带 Mock 登录流程的前端登录页
- 前后端共用的登录 / 会话 / 手册 API 合同
- 基于 Spring Security 的后端认证骨架，并预留 Redis Token 存储
- 登录页上的使用手册按钮，后续可切换到基于 OSS 的手册来源

## 快速开始

### 后端

```bash
mvn spring-boot:run
```

默认地址：`http://localhost:8080`

### 前端

```bash
cd frontend/toolbox
npm install
npm run dev
```

默认地址：`http://localhost:5173`

本地环境变量模板请参考 `frontend/toolbox/.env.example`。

## 验证

- 前端构建：`cmd /c npm run build`
- 后端测试：`mvn test`

## 文档索引

- [文档总览](docs/README.md)
- [用户手册](docs/user-manual.md)
- [认证与手册 API 合同](docs/auth-and-manual-api.md)
- [开发指南](docs/development-guide.md)
- [架构说明](docs/architecture.md)
