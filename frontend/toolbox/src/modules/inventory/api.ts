import { request } from '@/api/request'
import type { PageResult } from '@/types/http'

import type { InventoryRecord, InventoryRecordForm, InventoryRecordQuery } from './types'

export function listInventoryRecords(query: Partial<InventoryRecordQuery>) {
  return request<PageResult<InventoryRecord>>({
    url: '/inventory/records',
    method: 'get',
    params: query,
  })
}

export function saveInventoryRecord(payload: InventoryRecordForm) {
  return request<InventoryRecord>({
    url: '/inventory/records',
    method: payload.id ? 'put' : 'post',
    data: payload,
  })
}
