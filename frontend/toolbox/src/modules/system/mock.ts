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
      name: 'System Admin',
      roleName: 'Platform Admin',
    },
  },
  'demo.viewer': {
    password: 'toolbox',
    user: {
      id: 2,
      username: 'demo.viewer',
      name: 'Reviewer',
      roleName: 'Read Only',
    },
  },
}

const currentManual: UserManualDocument = {
  title: 'Synlog User Manual',
  version: '0.1.0',
  summary: 'Login, mock authentication, manual entry, and reserved backend contracts are available in this build.',
  sourceType: 'INLINE',
  contentType: 'TEXT',
  content: [
    '1. Login',
    '- Use demo.admin / toolbox to enter the console in mock mode.',
    '',
    '2. Authentication plan',
    '- Frontend currently uses mock handlers.',
    '- Backend already reserves Spring Security and Redis-based token storage contracts.',
    '',
    '3. User manual entry',
    '- The login page button calls /api/system/manual/current.',
    '- The response can later switch from inline content to OSS URL without changing the button entry.',
  ].join('\n'),
  ossUrl: null,
  lastUpdatedAt: '2026-03-19T00:00:00Z',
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
      return fail('Username and password are required', 40001)
    }

    const matchedUser = demoUsers[command.username]

    if (!matchedUser || matchedUser.password !== command.password) {
      return fail('Invalid username or password', 40101)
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
      return fail('Unauthorized or session expired', 40100)
    }

    const username = authorization.replace('Bearer syn_mock_', '').trim()
    const matchedUser = demoUsers[username]

    if (!matchedUser) {
      return fail('Unauthorized or session expired', 40100)
    }

    return success<LoginResult>(createLoginResult(matchedUser.user))
  }

  if (method === 'GET' && options.url === '/system/manual/current') {
    await sleep(180)
    return success<UserManualDocument>(currentManual)
  }

  return null
}
