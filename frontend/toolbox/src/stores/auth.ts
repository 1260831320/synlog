import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { login, logout } from '@/modules/system/api'
import type { LoginCommand, LoginResult, UserProfile } from '@/modules/system/types'

const TOKEN_KEY = 'toolbox.token'
const USER_KEY = 'toolbox.user'
const EXPIRES_AT_KEY = 'toolbox.expiresAt'

function getSessionStorage() {
  return window.sessionStorage
}

function clearLegacyLocalSession() {
  window.localStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem(USER_KEY)
  window.localStorage.removeItem(EXPIRES_AT_KEY)
}

function isSessionExpired(expiresAt: string) {
  if (!expiresAt) {
    return false
  }

  const expiresAtValue = Date.parse(expiresAt)
  return Number.isFinite(expiresAtValue) && expiresAtValue <= Date.now()
}

function readUser() {
  const cachedUser = getSessionStorage().getItem(USER_KEY)

  if (!cachedUser) {
    return null
  }

  try {
    return JSON.parse(cachedUser) as UserProfile
  } catch {
    getSessionStorage().removeItem(USER_KEY)
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  clearLegacyLocalSession()

  const token = ref(getSessionStorage().getItem(TOKEN_KEY) ?? '')
  const user = ref<UserProfile | null>(readUser())
  const expiresAt = ref(getSessionStorage().getItem(EXPIRES_AT_KEY) ?? '')
  const isAuthenticated = computed(() => Boolean(token.value) && !isSessionExpired(expiresAt.value))

  function setSession(session: LoginResult) {
    token.value = session.token
    user.value = session.user
    expiresAt.value = session.expiresAt
    getSessionStorage().setItem(TOKEN_KEY, session.token)
    getSessionStorage().setItem(USER_KEY, JSON.stringify(session.user))
    getSessionStorage().setItem(EXPIRES_AT_KEY, session.expiresAt)
  }

  function clearSession() {
    token.value = ''
    user.value = null
    expiresAt.value = ''
    getSessionStorage().removeItem(TOKEN_KEY)
    getSessionStorage().removeItem(USER_KEY)
    getSessionStorage().removeItem(EXPIRES_AT_KEY)
    clearLegacyLocalSession()
  }

  async function signIn(command: LoginCommand) {
    const session = await login(command)
    setSession(session)
    return session
  }

  async function signOut() {
    try {
      if (token.value) {
        await logout()
      }
    } finally {
      clearSession()
    }
  }

  if (token.value && isSessionExpired(expiresAt.value)) {
    clearSession()
  }

  return {
    token,
    user,
    expiresAt,
    isAuthenticated,
    setSession,
    clearSession,
    signIn,
    signOut,
  }
})
