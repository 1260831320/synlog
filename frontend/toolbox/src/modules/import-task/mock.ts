import type { ApiResponse } from '@/types/http'
import type { RequestOptions } from '@/types/request'
import { paginate, readBody, sleep, success } from '@/utils/mock'

import type { CreateImportTaskCommand, ImportTask, ImportTaskQuery, ImportTaskStatus } from './types'

const taskStatuses: ImportTaskStatus[] = ['uploaded', 'parsing', 'validated', 'completed', 'failed']

let importTasks: ImportTask[] = Array.from({ length: 10 }, (_, index) => {
  const id = index + 1
  const status = taskStatuses[index % taskStatuses.length]

  return {
    id,
    taskNo: `IMP-202603-${String(id).padStart(3, '0')}`,
    fileName: `库存台账-${id}.xlsx`,
    status,
    createdAt: `2026-03-${String(index + 6).padStart(2, '0')} 10:2${index % 6}`,
    finishedAt:
      status === 'completed' || status === 'failed'
        ? `2026-03-${String(index + 6).padStart(2, '0')} 10:4${index % 6}`
        : null,
    successCount: status === 'failed' ? 72 : 120 + index,
    failureCount: status === 'failed' ? 8 : index % 4,
    operatorName: ['周琳', '陈涵', '高杰'][index % 3],
    failureReason: status === 'failed' ? '存在重复批次号，部分数据未入库。' : undefined,
  }
})

export async function handleImportTaskMockRequest(
  options: RequestOptions,
): Promise<ApiResponse<unknown> | null> {
  const method = (options.method ?? 'get').toString().toUpperCase()

  if (method === 'GET' && options.url === '/import-tasks') {
    await sleep()
    const query = (options.params ?? {}) as Partial<ImportTaskQuery>
    const keyword = query.keyword?.trim().toLowerCase() ?? ''
    const status = query.status ?? ''
    const filtered = importTasks.filter((task) => {
      const matchesKeyword =
        !keyword || task.taskNo.toLowerCase().includes(keyword) || task.fileName.toLowerCase().includes(keyword)
      const matchesStatus = !status || task.status === status

      return matchesKeyword && matchesStatus
    })

    return success(paginate(filtered, Number(query.pageNum ?? 1), Number(query.pageSize ?? 10)))
  }

  if (method === 'POST' && options.url === '/import-tasks') {
    await sleep(380)
    const command = readBody<CreateImportTaskCommand>(options.data)
    const nextId = Math.max(...importTasks.map((task) => task.id), 0) + 1
    const nextTask: ImportTask = {
      id: nextId,
      taskNo: `IMP-202603-${String(nextId).padStart(3, '0')}`,
      fileName: command.fileName,
      status: nextId % 2 === 0 ? 'parsing' : 'validated',
      createdAt: '2026-03-20 14:35',
      finishedAt: null,
      successCount: 0,
      failureCount: 0,
      operatorName: '当前用户',
    }

    importTasks = [nextTask, ...importTasks]
    return success(nextTask, '任务已创建')
  }

  return null
}
