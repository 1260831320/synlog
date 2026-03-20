# Synlog

`Synlog` 是一个企业内部工具平台仓库，当前包含：

- Spring Boot 后端骨架
- Vue 3 后台工具前端
- MySQL 初始化脚本目录
- 用户手册、API 合同和开发文档

当前基线已经完成蓝白科技风的 ToolBox 前端门户、基础登录态守卫、手册入口、介绍页，以及库存台账和导入任务两个后台业务示例页。

## 当前能力

- 公开页面：
  - 首页 `/`
  - 介绍页 `/intro`
  - 手册页 `/manual`
  - 登录页 `/login`
- 受保护业务页：
  - 库存台账 `/workspace/inventory`
  - 导入任务 `/workspace/import-tasks`
  - 手册中心占位页 `/workspace/document-center`
- 前端支持：
  - 蓝白企业工具风 UI
  - 顶部固定公共导航
  - 左侧固定且可折叠的业务入口侧栏
  - 登录页 `Enter` 提交
  - 首次加载轻提示，避免先闪 `0` 数据
- 后端支持：
  - Spring Security 认证骨架
  - 可扩展的 Token 存储结构
  - 手册与认证接口预留
- 联调阶段：
  - 前端可基于 `Mock` 独立运行
  - 后端与真实数据库能力可继续逐步接入

## 技术栈

- 后端：`Java 17`、`Spring Boot 3.4.3`、`Spring Security`、`Redis`
- 前端：`Vue 3`、`Vite`、`TypeScript`、`Pinia`、`Vue Router`、`Element Plus`
- 数据库：`MySQL`

## 仓库结构

```text
.
├─ src/                  Spring Boot 后端源码
├─ frontend/toolbox/     Vue 前端工程
├─ database/mysql/       MySQL 初始化与增量脚本目录
├─ docs/                 项目文档、手册、API 合同
├─ AGENTS.md             仓库级协作说明
└─ README.md             仓库首页说明
```

## 快速开始

### 1. 启动后端

```bash
mvn spring-boot:run
```

- 默认地址：`http://localhost:8080`

### 2. 启动前端

```bash
cd frontend/toolbox
npm install
npm run dev
```

- 默认地址：`http://localhost:5173`
- 环境变量模板：`frontend/toolbox/.env.example`

## 常用验证

### 前端构建

```bash
cd frontend/toolbox
cmd /c npm run build
```

### 后端测试

```bash
mvn test
```

## 开发约定

- 不要直接在 `develop` 上开发，使用独立 `feature/*` 分支。
- 前端开发优先遵循 `frontend/toolbox/AGENTS.md`。
- MySQL 库名使用 `synlog`，表前缀使用 `tb_`。
- 数据库改动优先落在 `database/mysql` 下的增量脚本中。

## 文档入口

- [文档总览](docs/README.md)
- [用户手册](docs/user-manual.md)
- [认证与手册 API 合同](docs/auth-and-manual-api.md)
- [开发指南](docs/development-guide.md)
- [架构说明](docs/architecture.md)

## 当前状态说明

- 当前远端稳定基线：`origin/develop`
- 前端已完成门户化首页和示例业务页，不再是早期深色叙事化界面
- `Vite` 构建仍有一个 chunk size warning，不影响当前功能
- 仓库中仍保留部分本地未跟踪目录，未默认纳入常规提交
