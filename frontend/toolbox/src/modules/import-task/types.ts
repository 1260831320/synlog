import type { PageQuery } from '@/types/http'

export type ImportTaskStatus = 'uploaded' | 'parsing' | 'validated' | 'completed' | 'failed'

export interface ImportTask {
  id: number
  taskNo: string
  fileName: string
  status: ImportTaskStatus
  createdAt: string
  finishedAt: string | null
  successCount: number
  failureCount: number
  operatorName: string
  failureReason?: string
}

export interface ImportTaskQuery extends PageQuery {
  keyword: string
  status: '' | ImportTaskStatus
}

export interface CreateImportTaskCommand {
  fileName: string
}
