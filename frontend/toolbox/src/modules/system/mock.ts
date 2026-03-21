import type { ApiResponse } from '@/types/http'
import type { RequestOptions } from '@/types/request'
import { fail, readBody, sleep, success } from '@/utils/mock'

import type { LoginCommand, LoginResult, UserManualDocument, UserProfile } from './types'

const demoUsers: Record<string, { password: string; user: UserProfile }> = {
  'demo.admin': {
    password: 'toolbox',
    user: {
      id: 1,
      username: 'demo.admin',
      name: '系统管理员',
      roleName: '平台管理员',
    },
  },
  'demo.viewer': {
    password: 'toolbox',
    user: {
      id: 2,
      username: 'demo.viewer',
      name: '审阅人员',
      roleName: '只读账号',
    },
  },
}

const currentManual: UserManualDocument = {
  title: 'Synlog 使用手册',
  version: '0.3.0',
  summary: '当前版本支持登录、库存台账查询维护、Excel 导入任务跟踪，以及资料中心入口。',
  sourceType: 'INLINE',
  contentType: 'TEXT',
  content: [
    '1. 登录进入工作台',
    '- 未登录访问库存台账、导入任务、资料中心时，系统会先跳转到登录页。',
    '- 测试环境可使用 demo.admin / toolbox 或 demo.viewer / toolbox 登录。',
    '- 登录成功后会返回目标页面，或进入首页。',
    '',
    '2. 库存台账',
    '- 支持按业务日期、出入库单位、设备名称和差价方向查询台账记录。',
    '- 支持新增、编辑单条记录，并在列表中查看当前页统计结果。',
    '',
    '3. Excel 导入任务',
    '- 上传 Excel 后会立即创建导入任务。',
    '- 任务会展示解析、校验、入库结果，以及成功失败行数和失败原因。',
    '',
    '4. 资料中心与手册',
    '- 使用手册用于说明当前系统的操作方式。',
    '- 资料中心用于集中查看制度文件、导入模板和操作指引。',
  ].join('\n'),
  ossUrl: null,
  lastUpdatedAt: '2026-03-21T00:00:00Z',
}

function createLoginResult(user: UserProfile): LoginResult {
  return {
    token: `syn_mock_${user.username}`,
    tokenType: 'Bearer',
    expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
    user,
  }
}

function resolveAuthorization(headers: RequestOptions['headers']) {
  if (!headers) {
    return ''
  }

  if (typeof (headers as { get?: (key: string) => string | undefined }).get === 'function') {
    return (headers as { get: (key: string) => string | undefined }).get('Authorization') ?? ''
  }

  const record = headers as Record<string, unknown>
  const authorization = record.Authorization ?? record.authorization
  return typeof authorization === 'string' ? authorization : ''
}

export async function handleSystemMockRequest(options: RequestOptions): Promise<ApiResponse<unknown> | null> {
  const method = (options.method ?? 'get').toString().toUpperCase()

  if (method === 'POST' && options.url === '/auth/login') {
    await sleep()
    const command = readBody<LoginCommand>(options.data)

    if (!command.username || !command.password) {
      return fail('账号和密码不能为空', 40001)
    }

    const matchedUser = demoUsers[command.username]

    if (!matchedUser || matchedUser.password !== command.password) {
      return fail('账号或密码错误', 40101)
    }

    return success<LoginResult>(createLoginResult(matchedUser.user))
  }

  if (method === 'POST' && options.url === '/auth/logout') {
    await sleep(120)
    return success<void>(undefined)
  }

  if (method === 'GET' && options.url === '/auth/session') {
    await sleep(120)
    const authorization = resolveAuthorization(options.headers)

    if (!authorization.startsWith('Bearer syn_mock_')) {
      return fail('未授权或会话已过期', 40100)
    }

    const username = authorization.replace('Bearer syn_mock_', '').trim()
    const matchedUser = demoUsers[username]

    if (!matchedUser) {
      return fail('未授权或会话已过期', 40100)
    }

    return success<LoginResult>(createLoginResult(matchedUser.user))
  }

  if (method === 'GET' && options.url === '/system/manual/current') {
    await sleep(180)
    return success<UserManualDocument>(currentManual)
  }

  return null
}
