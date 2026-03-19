import type { ApiResponse } from '@/types/http'
import type { RequestOptions } from '@/types/request'
import { paginate, readBody, sleep, success } from '@/utils/mock'

import type { DifferenceType, InventoryRecord, InventoryRecordForm, InventoryRecordQuery } from './types'

const inboundUnits = [
  '常州教育装备集采仓',
  '天宁信息化设备备件库',
  '江苏智教硬件供应中心',
  '校园终端整备仓',
]
const outboundUnits = [
  '常州市天宁区实验小学（模拟）',
  '常州市天宁区博爱小学（模拟）',
  '常州市天宁区解放路小学（模拟）',
  '常州市天宁区局前街小学（模拟）',
  '常州市天宁区兰陵小学（模拟）',
]
const hardwareCatalog = [
  { name: '学生台式机（i5/16G/512G）', inboundPrice: 3380, outboundPrice: 3560 },
  { name: '教师办公笔记本（14英寸）', inboundPrice: 4280, outboundPrice: 4460 },
  { name: '24英寸护眼显示器', inboundPrice: 760, outboundPrice: 820 },
  { name: '千兆24口交换机', inboundPrice: 1180, outboundPrice: 1290 },
  { name: '激光打印机', inboundPrice: 1460, outboundPrice: 1590 },
  { name: '校园无线AP', inboundPrice: 920, outboundPrice: 1010 },
  { name: '机械硬盘 4TB', inboundPrice: 540, outboundPrice: 610 },
  { name: 'DDR4 16G 内存条', inboundPrice: 215, outboundPrice: 248 },
]
const remarks = [
  '计算机教室更新',
  '班班通终端补配',
  '教师办公机换新',
  '录播教室扩容',
  '信息化巡检备机',
  '校园机房维护',
]

function roundMoney(value: number) {
  return Number(value.toFixed(2))
}

function resolveDifferenceType(priceDiff: number): DifferenceType {
  if (priceDiff > 0) {
    return 'positive'
  }

  if (priceDiff < 0) {
    return 'negative'
  }

  return 'zero'
}

let inventoryRecords: InventoryRecord[] = Array.from({ length: 28 }, (_, index) => {
  const id = index + 1
  const hardware = hardwareCatalog[index % hardwareCatalog.length]
  const fallbackHardware = hardwareCatalog[(index + 2) % hardwareCatalog.length]
  const inboundQuantity = 6 + (index % 4) * 3
  const outboundQuantity = 4 + (index % 5) * 2
  const inboundUnitPrice = roundMoney(hardware.inboundPrice + (index % 3) * 18 + index * 4.5)
  const outboundUnitPrice = roundMoney(fallbackHardware.outboundPrice + (index % 4) * 22 + index * 5.5)
  const inboundAmount = roundMoney(inboundQuantity * inboundUnitPrice)
  const outboundAmount = roundMoney(outboundQuantity * outboundUnitPrice)
  const priceDiff = roundMoney(outboundAmount - inboundAmount)

  return {
    id,
    businessDate: `2026-03-${String((index % 10) + 6).padStart(2, '0')}`,
    inboundUnit: inboundUnits[index % inboundUnits.length],
    inboundName: hardware.name,
    inboundQuantity,
    inboundUnitPrice,
    inboundAmount,
    outboundUnit: outboundUnits[index % outboundUnits.length],
    outboundName: fallbackHardware.name,
    outboundQuantity,
    outboundUnitPrice,
    outboundAmount,
    remark: `${remarks[index % remarks.length]} / 第 ${id} 批设备调拨`,
    priceDiff,
  }
})

function filterRecords(query: Partial<InventoryRecordQuery>) {
  const keyword = query.keyword?.trim().toLowerCase() ?? ''
  const inboundUnit = query.inboundUnit?.trim().toLowerCase() ?? ''
  const inboundName = query.inboundName?.trim().toLowerCase() ?? ''
  const outboundUnit = query.outboundUnit?.trim().toLowerCase() ?? ''
  const outboundName = query.outboundName?.trim().toLowerCase() ?? ''
  const differenceType = query.differenceType ?? ''
  const startDate = query.startDate ?? ''
  const endDate = query.endDate ?? ''

  return inventoryRecords.filter((record) => {
    const matchesKeyword =
      !keyword ||
      record.inboundUnit.toLowerCase().includes(keyword) ||
      record.inboundName.toLowerCase().includes(keyword) ||
      record.outboundUnit.toLowerCase().includes(keyword) ||
      record.outboundName.toLowerCase().includes(keyword) ||
      record.remark.toLowerCase().includes(keyword)
    const matchesInboundUnit = !inboundUnit || record.inboundUnit.toLowerCase().includes(inboundUnit)
    const matchesInboundName = !inboundName || record.inboundName.toLowerCase().includes(inboundName)
    const matchesOutboundUnit = !outboundUnit || record.outboundUnit.toLowerCase().includes(outboundUnit)
    const matchesOutboundName = !outboundName || record.outboundName.toLowerCase().includes(outboundName)
    const matchesDifferenceType = !differenceType || resolveDifferenceType(record.priceDiff) === differenceType
    const matchesStartDate = !startDate || record.businessDate >= startDate
    const matchesEndDate = !endDate || record.businessDate <= endDate

    return (
      matchesKeyword &&
      matchesInboundUnit &&
      matchesInboundName &&
      matchesOutboundUnit &&
      matchesOutboundName &&
      matchesDifferenceType &&
      matchesStartDate &&
      matchesEndDate
    )
  })
}

export async function handleInventoryMockRequest(
  options: RequestOptions,
): Promise<ApiResponse<unknown> | null> {
  const method = (options.method ?? 'get').toString().toUpperCase()

  if (method === 'GET' && options.url === '/inventory/records') {
    await sleep()
    const query = (options.params ?? {}) as Partial<InventoryRecordQuery>
    const pageNum = Number(query.pageNum ?? 1)
    const pageSize = Number(query.pageSize ?? 12)
    const filtered = filterRecords(query)

    return success(paginate(filtered, pageNum, pageSize))
  }

  if ((method === 'POST' || method === 'PUT') && options.url === '/inventory/records') {
    await sleep()
    const payload = readBody<InventoryRecordForm>(options.data)

    if (payload.id) {
      inventoryRecords = inventoryRecords.map((record) =>
        record.id === payload.id
          ? {
              ...record,
              ...payload,
            }
          : record,
      )

      return success(inventoryRecords.find((record) => record.id === payload.id) as InventoryRecord, '保存成功')
    }

    const nextId = Math.max(...inventoryRecords.map((record) => record.id), 0) + 1
    const nextRecord: InventoryRecord = {
      id: nextId,
      ...payload,
    }

    inventoryRecords = [nextRecord, ...inventoryRecords]
    return success(nextRecord, '创建成功')
  }

  return null
}
