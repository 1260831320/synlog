import type { ApiResponse } from '@/types/http'
import type { RequestOptions } from '@/types/request'
import { handleImportTaskMockRequest } from '@/modules/import-task/mock'
import { handleInventoryMockRequest } from '@/modules/inventory/mock'
import { handleSystemMockRequest } from '@/modules/system/mock'

type MockHandler = (options: RequestOptions) => Promise<ApiResponse<unknown> | null>

const handlers: MockHandler[] = [
  handleSystemMockRequest,
  handleInventoryMockRequest,
  handleImportTaskMockRequest,
]

export async function handleMockRequest<T>(options: RequestOptions): Promise<ApiResponse<T>> {
  for (const handler of handlers) {
    const result = await handler(options)

    if (result) {
      return result as ApiResponse<T>
    }
  }

  const method = (options.method ?? 'get').toString().toUpperCase()
  return {
    code: 404,
    message: `Mock handler not found: ${method} ${options.url}`,
    data: null as T,
  }
}
