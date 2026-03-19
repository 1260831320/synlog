import { request } from '@/api/request'

import type { LoginCommand, LoginResult, UserManualDocument } from './types'

export function login(command: LoginCommand) {
  return request<LoginResult>({
    url: '/auth/login',
    method: 'post',
    data: command,
  })
}

export function logout() {
  return request<void>({
    url: '/auth/logout',
    method: 'post',
  })
}

export function getCurrentSession() {
  return request<LoginResult>({
    url: '/auth/session',
    method: 'get',
  })
}

export function getCurrentManual() {
  return request<UserManualDocument>({
    url: '/system/manual/current',
    method: 'get',
  })
}
