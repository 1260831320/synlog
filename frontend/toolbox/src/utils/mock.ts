import type { ApiResponse, PageResult } from '@/types/http'

export function sleep(duration = 220) {
  return new Promise((resolve) => window.setTimeout(resolve, duration))
}

export function success<T>(data: T, message = 'success'): ApiResponse<T> {
  return {
    code: 0,
    message,
    data,
  }
}

export function fail(message: string, code = 1): ApiResponse<never> {
  return {
    code,
    message,
    data: null as never,
  }
}

export function paginate<T>(list: T[], pageNum: number, pageSize: number): PageResult<T> {
  const start = (pageNum - 1) * pageSize
  const end = start + pageSize

  return {
    list: list.slice(start, end),
    total: list.length,
    pageNum,
    pageSize,
  }
}

export function readBody<T>(body: unknown): T {
  if (typeof body === 'string') {
    return JSON.parse(body) as T
  }

  return (body ?? {}) as T
}
