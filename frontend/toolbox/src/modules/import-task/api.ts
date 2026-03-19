import { request } from '@/api/request'
import type { PageResult } from '@/types/http'

import type { CreateImportTaskCommand, ImportTask, ImportTaskQuery } from './types'

export function listImportTasks(query: Partial<ImportTaskQuery>) {
  return request<PageResult<ImportTask>>({
    url: '/import-tasks',
    method: 'get',
    params: query,
  })
}

export function createImportTask(command: CreateImportTaskCommand) {
  return request<ImportTask>({
    url: '/import-tasks',
    method: 'post',
    data: command,
  })
}
