import type { PageQuery } from '@/types/http'

export type DifferenceType = 'negative' | 'positive' | 'zero'

export interface InventoryRecord {
  id: number
  businessDate: string
  inboundUnit: string
  inboundName: string
  inboundQuantity: number
  inboundUnitPrice: number
  inboundAmount: number
  outboundUnit: string
  outboundName: string
  outboundQuantity: number
  outboundUnitPrice: number
  outboundAmount: number
  remark: string
  priceDiff: number
}

export interface InventoryRecordQuery extends PageQuery {
  keyword: string
  inboundUnit: string
  inboundName: string
  outboundUnit: string
  outboundName: string
  differenceType: '' | DifferenceType
  startDate: string
  endDate: string
}

export interface InventoryRecordForm {
  id?: number
  businessDate: string
  inboundUnit: string
  inboundName: string
  inboundQuantity: number
  inboundUnitPrice: number
  inboundAmount: number
  outboundUnit: string
  outboundName: string
  outboundQuantity: number
  outboundUnitPrice: number
  outboundAmount: number
  remark: string
  priceDiff: number
}
