export interface UserProfile {
  id: number
  username: string
  name: string
  roleName: string
}

export interface LoginCommand {
  username: string
  password: string
}

export interface LoginResult {
  token: string
  tokenType: string
  expiresAt: string
  user: UserProfile
}

export type ManualSourceType = 'INLINE' | 'OSS_URL'
export type ManualContentType = 'TEXT' | 'MARKDOWN'

export interface UserManualDocument {
  title: string
  version: string
  summary: string
  sourceType: ManualSourceType
  contentType: ManualContentType
  content?: string
  ossUrl?: string | null
  lastUpdatedAt: string
}
