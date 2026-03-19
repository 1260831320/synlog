import axios, { AxiosHeaders } from 'axios'
import { ElMessage } from 'element-plus'

import { handleMockRequest } from '@/api/mock'
import { pinia } from '@/stores'
import { useAuthStore } from '@/stores/auth'
import type { ApiResponse } from '@/types/http'
import type { RequestOptions } from '@/types/request'

class RequestError extends Error {
  code: number

  constructor(message: string, code: number) {
    super(message)
    this.name = 'RequestError'
    this.code = code
  }
}

type AxiosHeadersInput = Parameters<typeof AxiosHeaders.from>[0]

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  timeout: 8000,
})

function withAuthHeader(options: RequestOptions): RequestOptions {
  const authStore = useAuthStore(pinia)
  const headers = AxiosHeaders.from(options.headers as AxiosHeadersInput)

  if (authStore.token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${authStore.token}`)
  }

  return {
    ...options,
    headers,
  }
}

function shouldUseMock(options: RequestOptions) {
  if (typeof options.mock === 'boolean') {
    return options.mock
  }

  return import.meta.env.VITE_USE_MOCK !== 'false'
}

function resolveErrorMessage(error: unknown) {
  if (error instanceof RequestError) {
    return error.message
  }

  if (axios.isAxiosError(error)) {
    const responseMessage = (error.response?.data as ApiResponse<unknown> | undefined)?.message
    return responseMessage ?? error.message ?? 'Request failed'
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Request failed'
}

export async function request<T>(options: RequestOptions) {
  const requestOptions = withAuthHeader(options)

  try {
    const payload = shouldUseMock(requestOptions)
      ? await handleMockRequest<T>(requestOptions)
      : (await http.request<ApiResponse<T>>(requestOptions)).data

    if (payload.code !== 0) {
      throw new RequestError(payload.message, payload.code)
    }

    return payload.data
  } catch (error) {
    if (!requestOptions.skipErrorHandler) {
      ElMessage.error(resolveErrorMessage(error))
    }

    throw error
  }
}
