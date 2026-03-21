# 前端工作说明

## 项目定位

这是 `ToolBox` 平台前端工程，服务于企业内部后台工具场景，不是面向 C 端的营销官网。

当前目标不是一次性做完整个平台，而是先完成一个可持续扩展的后台前端骨架，并优先支撑以下能力：

1. 历史 `Excel` 数据导入任务管理
2. 出入库记录的多条件查询与 `CRUD`
3. 登录页、会话管理、手册入口与后端合同联调
4. 工具平台首页、介绍页和后续业务模块扩展入口

## 当前阶段目标

优先完成以下内容：

1. 蓝白科技风的工具平台首页 `HOME`
2. 极简登录页与基础登录态守卫
3. 使用手册页与介绍页
4. 库存台账页、导入任务页、占位业务模块页
5. 固定顶部导航与固定业务入口侧栏
6. 可折叠的工作台左侧栏
7. 首次加载轻提示与稳定的加载反馈
8. 通用请求封装、错误处理、类型定义
9. 基于 `Mock` 的前后端接口合同联调

当前阶段暂不处理：

- 大屏可视化首页
- 完整 `RBAC`
- 微前端
- 过度抽象的动态引擎
- 依赖真实后端完全就绪后才开始写页面

## 视觉与交互原则

- 设计方向：蓝色 + 白色，简洁、专业、轻量、企业级
- 首页允许有更强的入口展示感，但重点仍是快速进入工具能力
- 介绍页允许使用适度的缓加载、淡入和分段揭示
- 业务页保持后台工具标准：少动画、强可读性、强调效率
- 表格、表单、分页、上传、弹窗不加入复杂动画
- 公共页面入口固定在顶部，业务模块入口固定在左侧，减少无效来回查找
- 左侧业务栏默认不要过宽，必要时允许折叠，把更多横向空间留给表格和主内容区
- 首次加载优先显示轻提示或加载态，避免先出现 `0` 数据再跳成真实值

## 技术约束

- 使用 `Vue 3 + Vite + TypeScript`
- 使用 `Pinia` 管理全局状态
- 使用 `Vue Router` 管理路由
- 使用 `Element Plus` 搭建后台界面
- HTTP 请求统一走 `request` 模块
- 所有接口数据结构统一用 `TypeScript interface/type`
- 页面统一使用 `Composition API`
- 样式优先使用组件能力和局部 `scoped` 样式，避免全局污染

## 架构原则

- 优先按业务模块组织代码，不要把所有 `api`、所有 `views` 粗暴堆到一起
- 页面、类型、`api`、组件尽量在业务模块内聚合
- 优先保证目录清晰、类型清晰、职责清晰
- 不为了未来假想需求提前实现复杂抽象
- 不生成大量未使用的工具函数和 `hooks`
- 不在多个页面硬编码路由、标题和业务入口信息
- 公共业务入口、顶部导航、模块描述集中维护

## 推荐目录

```text
src/
  api/
  layout/
  modules/
    inventory/
    import-task/
    system/
  router/
  stores/
  styles/
  types/
  utils/
```

新增模块时，优先在对应业务目录下新增 `views`、`api`、`types`，不要继续往公共目录里堆。

## 页面与交互约定

### 首页 `HOME`

- 首页首屏必须能直接看到登录按钮、使用手册按钮和业务入口卡片
- 公共页面顶部导航需要固定在顶部，并带模糊遮罩效果
- 业务入口点击逻辑保持一致：
  - 已登录：直接进入业务页
  - 未登录：跳转登录页，并带上 `redirect`
- 首页用于快速理解“平台有什么工具、怎么进入”，不要做成后台菜单首页或营销页

### 登录页

- 仅保留登录所需内容：账号、密码、登录按钮
- 登录框必须首屏可见，不需要滚动
- 输入框内按 `Enter` 必须可以直接提交登录
- 不加入注册、找回密码、第三方登录、品牌故事等无关内容

### 介绍页

- 仅介绍页允许使用较强的展示效果
- 动效要克制，避免重型 3D 和性能负担
- 作用是建立平台专业感，不是喧宾夺主
- 顶部公共导航保持固定可见

### 手册页

- 手册作为独立公开页面存在
- 顶部公共导航保持固定可见
- 保留刷新手册入口，便于后续切换真实来源

### 业务页

- 后台列表页尽量保持统一结构：
  1. 顶部标题区
  2. 查询区 / 上传区
  3. 内容区 / 表格区
  4. 分页区 / 状态反馈
- 工作台中的业务入口固定在左侧侧栏
- 左侧侧栏支持折叠，默认优先让出右侧空间
- 查询条件必须支持重置
- 查询后默认回到第一页
- 新增和编辑尽量共用一个弹窗组件
- 上传成功不等于导入成功，流程阶段必须清楚区分
- 首次加载时优先展示轻提示和加载状态，不先显示空统计值或 `0`

## API 合同约定

- 真实后端未完成前，优先使用 `Mock` 开发页面
- `Mock` 返回结构尽量贴近最终真实接口
- 页面里不要直接拼接接口 `URL`
- 复杂数据转换优先放到 `api` 层或适配层，不要散落在页面里

推荐统一返回结构：

- `code`
- `message`
- `data`

分页结构尽量统一：

- `list`
- `total`
- `pageNum`
- `pageSize`

## 状态管理原则

- 全局状态只存真正跨页面共享的信息
- 页面局部状态尽量留在页面内部
- 不要把所有查询条件都塞进 `Pinia`
- 登录态、用户基础信息可以放在 `store`
- 业务表单的临时状态不要做成全局状态

## 路由与权限

- 当前公开路由：
  - `/`
  - `/intro`
  - `/manual`
  - `/login`
- 当前业务路由：
  - `/workspace/inventory`
  - `/workspace/import-tasks`
  - `/workspace/document-center`
- 先实现基础路由与登录态守卫
- 权限系统当前只做占位，不提前实现完整 `RBAC`
- 未登录访问业务路由时统一跳转到登录页

## 错误处理

- 请求失败要有统一提示策略
- 页面要区分空数据、加载失败、无权限
- 不要吞掉异常
- 上传、导入、保存操作必须给出明确结果反馈

## 默认工作方式

- 先阅读当前目录与相关代码，再开始修改
- 优先在现有风格基础上扩展，不要脱离现有工程另起炉灶
- 优先保证页面可运行、结构清晰、便于后续接入真实接口
- 文件检索优先使用 `rg`，文件列表优先使用 `rg --files`
- 如果当前终端无法识别 `rg`，先检查 ripgrep 是否已加入 `PATH`，再临时回退到 PowerShell `Get-ChildItem` / `Select-String`
- 如果需求存在明显歧义，先做最小可行实现，并明确写出假设

## 最近更新

- 2026-03-19：重建了全局路由与布局骨架，引入统一设计变量与 `reveal` 动效机制，并将登录页、库存台账页、导入任务页升级为产品化界面。
- 2026-03-20：将首页重构为蓝白科技风工具平台入口，新增 `HOME / 介绍页 / 手册页`，将业务页收口到 `/workspace/*`，并把登录页改为首屏极简表单。
- 2026-03-20：新增固定顶部导航与固定左侧业务栏，首页、介绍页、手册页统一接入模糊遮罩导航，登录页支持按 `Enter` 直接提交。
- 2026-03-20：将工作台左侧业务栏改为可折叠，并为库存台账页、导入任务页补充首次加载轻提示与稳定加载态，随后合并并推送到 `origin/develop`。
- 2026-03-21：统一调整首页、业务说明、手册、登录页与工作台模块文案，使界面表述更贴近库存台账、Excel 导入和资料查阅的实际业务流程。

## 2026-03-20 接力记录

当前稳定基线分支：`develop`
当前远端基线：`origin/develop`
最近完成并已合并的功能分支：`feature/sidebar-loading-polish`

### 当前状态

- 默认入口为首页 `/`
- 新增公开路由：`/intro`、`/manual`
- 业务路由统一在 `/workspace/*`
- 登录态继续使用 `sessionStorage`
- 未登录访问业务入口时会跳转到登录页，并保留 `redirect`
- 手册入口从登录弹窗改为独立页面
- 公共页面顶部导航固定显示，并带模糊遮罩效果
- 工作台业务入口固定在左侧侧栏，且支持折叠
- 左侧栏默认缩窄，优先把空间留给右侧表格和主内容区
- 登录页表单支持按 `Enter` 直接提交
- 库存台账页、导入任务页首次加载时不再先显示 `0` 统计值
- 上述前端状态已合并到 `develop` 并推送到远端

### 当前前端关键文件

- `src/router/index.ts`
- `src/layout/AppLayout.vue`
- `src/styles/index.css`
- `src/api/request.ts`
- `src/components/StatusTag.vue`
- `src/modules/system/toolbox.ts`
- `src/modules/system/components/PortalTopBar.vue`
- `src/modules/system/components/ToolEntryCard.vue`
- `src/modules/system/components/ManualDocumentPanel.vue`
- `src/modules/system/views/HomeView.vue`
- `src/modules/system/views/LandingView.vue`
- `src/modules/system/views/ManualView.vue`
- `src/modules/system/views/LoginView.vue`
- `src/modules/system/views/ForbiddenView.vue`
- `src/modules/system/views/ToolPlaceholderView.vue`
- `src/modules/system/mock.ts`
- `src/modules/inventory/views/InventoryListView.vue`
- `src/modules/inventory/components/InventoryFormDialog.vue`
- `src/modules/inventory/mock.ts`
- `src/modules/import-task/views/ImportTaskView.vue`
- `src/modules/import-task/mock.ts`

### 已清理

- 删除旧的 `src/modules/system/components/UserManualDialog.vue`
- 清理前端可见中文乱码和旧深色叙事化文案

### 已验证

- 前端构建通过：
  - `cd frontend/toolbox`
  - `cmd /c npm run build`

### 当前已知事项

- `Vite` 构建仍有一个 chunk size warning，不影响当前功能，但后续可以继续做代码分包
- 仓库仍存在本地未跟踪内容，不属于当前前端提交范围：
  - `database/`
  - `frontend/toolbox/AGENTS_HANDOFF.md`
  - `frontend_toolbox_scaffold/`

### 下一位接手建议

1. 先执行 `git status --short`，确认当前未提交改动集合
2. 如需人工验收，执行：
   - `cd frontend/toolbox`
   - `npm run dev`
3. 重点检查：
  - 首页首屏是否可见顶部导航、业务入口和登录入口
  - 未登录点击业务入口是否跳转到登录页
  - 登录页按 `Enter` 是否直接提交
  - 工作台左侧业务栏是否可折叠且切换业务正常
  - 宽表格场景下右侧主内容区是否比之前更宽
  - 库存台账页和导入任务页首次加载时是否先显示加载提示而不是 `0`
4. 若只是继续常规开发，请从新的 `feature/*` 分支开始，不要直接在 `develop` 上修改。
