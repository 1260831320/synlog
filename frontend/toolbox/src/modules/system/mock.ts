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
  title: 'ToolBox 使用手册',
  version: '0.2.0',
  summary: '当前版本提供首页、介绍页、手册页、登录页以及库存台账、导入任务、文档工具等业务入口。',
  sourceType: 'INLINE',
  contentType: 'TEXT',
  content: [
    '1. 首页入口',
    '- 首页首屏提供登录按钮、使用手册按钮和业务入口卡片。',
    '- 未登录点击业务入口会统一跳转到登录页。',
    '',
    '2. 登录与权限',
    '- Mock 模式下可使用 demo.admin / toolbox 登录。',
    '- 登录成功后，如果有 redirect 参数则返回目标业务页，否则返回首页。',
    '',
    '3. 业务模块',
    '- 库存台账：支持查询、分页和表单维护。',
    '- 导入任务：展示上传、解析、校验、入库和结果反馈。',
    '- 文档工具：当前为占位模块，用于后续扩展。',
  ].join('\n'),
  ossUrl: null,
  lastUpdatedAt: '2026-03-20T00:00:00Z',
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
