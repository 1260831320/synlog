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
    description: '按业务日期、出入库单位、设备名称和差价方向查询台账，并支持新增、编辑。',
    path: '/workspace/inventory',
    badge: '台账维护',
    hint: '查询、分页、编辑',
    requiresAuth: true,
  },
  {
    id: 'import-tasks',
    title: '导入任务',
    shortLabel: '导',
    description: '按任务编号和状态跟踪 Excel 导入，查看解析、校验、入库结果及失败原因。',
    path: '/workspace/import-tasks',
    badge: '导入处理',
    hint: '上传、校验、追踪',
    requiresAuth: true,
  },
  {
    id: 'document-center',
    title: '资料中心',
    shortLabel: '资',
    description: '集中查看制度文件、导入模板和操作指引，减少线下分散传递带来的版本差异。',
    path: '/workspace/document-center',
    badge: '资料管理',
    hint: '制度、模板、指引',
    requiresAuth: true,
  },
]

export const portalLinks = [
  {
    title: '平台首页',
    path: '/',
  },
  {
    title: '业务说明',
    path: '/intro',
  },
  {
    title: '使用手册',
    path: '/manual',
  },
]

export const homeHighlights = [
  {
    label: '当前模块',
    value: '3 个入口',
    note: '库存台账、导入任务、资料中心统一从首页进入。',
  },
  {
    label: '访问控制',
    value: '登录后办理',
    note: '业务页面需登录后访问，未登录会自动跳转到登录页。',
  },
  {
    label: '接口模式',
    value: import.meta.env.VITE_USE_MOCK !== 'false' ? 'Mock 合同' : 'Live API',
    note: '当前页面和接口结构已按真实业务接入方式组织。',
  },
]

export function getDefaultWorkspacePath() {
  return workspaceEntries[0].path
}
