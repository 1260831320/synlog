export interface ToolboxEntry {
  id: string
  title: string
  shortLabel: string
  description: string
  path: string
  badge: string
  hint: string
  requiresAuth: boolean
}

export const workspaceEntries: ToolboxEntry[] = [
  {
    id: 'inventory',
    title: '库存台账',
    shortLabel: '账',
    description: '按业务日期、出入库单位和差价方向快速查询并维护台账记录。',
    path: '/workspace/inventory',
    badge: '核心业务',
    hint: '查询、分页、编辑',
    requiresAuth: true,
  },
  {
    id: 'import-tasks',
    title: '导入任务',
    shortLabel: '导',
    description: '跟踪 Excel 上传、解析、校验和入库过程，保留任务结果和失败原因。',
    path: '/workspace/import-tasks',
    badge: '流程管理',
    hint: '上传、校验、追踪',
    requiresAuth: true,
  },
  {
    id: 'document-center',
    title: '文档工具',
    shortLabel: '文',
    description: '占位业务模块，用于后续扩展制度文件、模板和内部操作指引。',
    path: '/workspace/document-center',
    badge: '占位模块',
    hint: '目录、模板、指引',
    requiresAuth: true,
  },
]

export const portalLinks = [
  {
    title: '平台首页',
    path: '/',
  },
  {
    title: '介绍页',
    path: '/intro',
  },
  {
    title: '使用手册',
    path: '/manual',
  },
]

export const homeHighlights = [
  {
    label: '统一入口',
    value: '3 个模块',
    note: '首页首屏直接进入当前重点工具能力。',
  },
  {
    label: '访问方式',
    value: '登录守卫',
    note: '未登录访问业务模块时统一跳转到登录页。',
  },
  {
    label: '当前模式',
    value: import.meta.env.VITE_USE_MOCK !== 'false' ? 'Mock 合同' : 'Live API',
    note: '前端页面和接口结构已按真实后端接入方式组织。',
  },
]

export function getDefaultWorkspacePath() {
  return workspaceEntries[0].path
}
