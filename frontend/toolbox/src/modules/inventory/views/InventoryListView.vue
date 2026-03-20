<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'

import StatusTag from '@/components/StatusTag.vue'
import { listInventoryRecords } from '@/modules/inventory/api'

import InventoryFormDialog from '../components/InventoryFormDialog.vue'
import type { DifferenceType, InventoryRecord, InventoryRecordQuery } from '../types'

const loading = ref(true)
const hasLoaded = ref(false)
const dialogVisible = ref(false)
const editingRecord = ref<InventoryRecord | null>(null)
const dateRange = ref<[string, string] | []>([])
const tableData = ref<InventoryRecord[]>([])
const total = ref(0)

const query = reactive<InventoryRecordQuery>({
  keyword: '',
  inboundUnit: '',
  inboundName: '',
  outboundUnit: '',
  outboundName: '',
  differenceType: '',
  startDate: '',
  endDate: '',
  pageNum: 1,
  pageSize: 12,
})

const differenceOptions = [
  { value: 'positive', label: '正差价', type: 'warning' as const },
  { value: 'negative', label: '负差价', type: 'danger' as const },
  { value: 'zero', label: '持平', type: 'success' as const },
]

const currencyFormatter = new Intl.NumberFormat('zh-CN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const initialLoading = computed(() => loading.value && !hasLoaded.value)

function formatCurrency(value: number) {
  return `¥${currencyFormatter.format(value)}`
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

const summaryCards = computed(() => {
  if (!hasLoaded.value) {
    return [
      {
        label: '命中记录',
        value: '加载中',
        note: '正在读取库存台账数据。',
      },
      {
        label: '当前页记录',
        value: '加载中',
        note: '首次进入页面时先展示加载提示。',
      },
      {
        label: '当前页入库金额',
        value: '加载中',
        note: '避免先闪出 0 再刷新成真实值。',
      },
      {
        label: '当前页差价',
        value: '加载中',
        note: '数据准备完成后再展示统计结果。',
      },
    ]
  }

  const inboundAmount = tableData.value.reduce((sum, item) => sum + item.inboundAmount, 0)
  const outboundAmount = tableData.value.reduce((sum, item) => sum + item.outboundAmount, 0)
  const diffAmount = tableData.value.reduce((sum, item) => sum + item.priceDiff, 0)

  return [
    {
      label: '命中记录',
      value: `${total.value} 条`,
      note: '当前筛选条件下的全部库存台账记录。',
    },
    {
      label: '当前页记录',
      value: `${tableData.value.length} 条`,
      note: `每页 ${query.pageSize} 条，便于快速浏览和定位。`,
    },
    {
      label: '当前页入库金额',
      value: formatCurrency(inboundAmount),
      note: '汇总当前页入库侧金额。',
    },
    {
      label: '当前页差价',
      value: formatCurrency(diffAmount),
      note: `出库侧金额 ${formatCurrency(outboundAmount)}。`,
    },
  ]
})

function syncDateRange() {
  query.startDate = dateRange.value[0] ?? ''
  query.endDate = dateRange.value[1] ?? ''
}

async function fetchList() {
  loading.value = true
  syncDateRange()

  try {
    const result = await listInventoryRecords({ ...query })
    tableData.value = result.list
    total.value = result.total
    query.pageNum = result.pageNum
    query.pageSize = result.pageSize
    hasLoaded.value = true
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  query.pageNum = 1
  fetchList()
}

function handleReset() {
  query.keyword = ''
  query.inboundUnit = ''
  query.inboundName = ''
  query.outboundUnit = ''
  query.outboundName = ''
  query.differenceType = ''
  query.startDate = ''
  query.endDate = ''
  query.pageNum = 1
  dateRange.value = []
  fetchList()
}

function openCreateDialog() {
  editingRecord.value = null
  dialogVisible.value = true
}

function openEditDialog(record: InventoryRecord) {
  editingRecord.value = record
  dialogVisible.value = true
}

async function handlePageChange(page: number) {
  query.pageNum = page
  await fetchList()
}

async function handlePageSizeChange(size: number) {
  query.pageSize = size
  query.pageNum = 1
  await fetchList()
}

onMounted(() => {
  fetchList()
})
</script>

<template>
  <div class="workspace-page">
    <header class="page-header">
      <div>
        <span class="page-kicker">业务模块</span>
        <h1 class="page-title">库存台账</h1>
        <p class="page-description">
          在同一张后台工具页中完成查询、分页和编辑，重点保留对业务日期、出入库对象和差价结果的快速定位能力。
        </p>
      </div>

      <div class="page-actions">
        <span v-if="loading" class="loading-hint">正在加载库存数据...</span>
        <el-button @click="fetchList">刷新</el-button>
        <el-button type="primary" @click="openCreateDialog">新增记录</el-button>
      </div>
    </header>

    <section class="summary-grid inventory-page__summary">
      <article
        v-for="item in summaryCards"
        :key="item.label"
        class="summary-card surface-panel"
        :class="{ 'is-loading': initialLoading }"
      >
        <span class="summary-card__label">{{ item.label }}</span>
        <strong class="summary-card__value">{{ item.value }}</strong>
        <p class="summary-card__note">{{ item.note }}</p>
      </article>
    </section>

    <section class="section-shell surface-panel">
      <header class="panel-header">
        <div>
          <h2 class="panel-title">筛选条件</h2>
          <p class="panel-description">查询后默认回到第一页，条件集中维护，不在页面中分散存储。</p>
        </div>
      </header>

      <el-form label-position="top" @submit.prevent="handleSearch">
        <div class="filter-grid inventory-page__filters">
          <el-form-item label="关键字">
            <el-input
              v-model="query.keyword"
              placeholder="搜索单位、名称或备注"
              clearable
            />
          </el-form-item>

          <el-form-item label="业务日期">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              clearable
            />
          </el-form-item>

          <el-form-item label="入库单位">
            <el-input v-model="query.inboundUnit" placeholder="请输入入库单位" clearable />
          </el-form-item>

          <el-form-item label="入库名称">
            <el-input v-model="query.inboundName" placeholder="请输入入库名称" clearable />
          </el-form-item>

          <el-form-item label="出库单位">
            <el-input v-model="query.outboundUnit" placeholder="请输入出库单位" clearable />
          </el-form-item>

          <el-form-item label="出库名称">
            <el-input v-model="query.outboundName" placeholder="请输入出库名称" clearable />
          </el-form-item>

          <el-form-item label="差价方向">
            <el-select v-model="query.differenceType" placeholder="全部" clearable>
              <el-option
                v-for="item in differenceOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </div>

        <div class="table-footer inventory-page__footer">
          <p class="page-caption">后台工具页保留较高信息密度，但交互保持稳定、直接。</p>
          <div class="panel-actions">
            <el-button @click="handleReset">重置</el-button>
            <el-button type="primary" @click="handleSearch">查询</el-button>
          </div>
        </div>
      </el-form>
    </section>

    <section class="section-shell surface-panel">
      <header class="panel-header">
        <div>
          <h2 class="panel-title">台账明细</h2>
          <p class="panel-description">差价单列展示，方便在同一张表中完成查看和编辑。</p>
        </div>
      </header>

      <div class="table-shell">
        <el-table
          :data="tableData"
          v-loading="loading"
          element-loading-text="正在加载库存数据..."
          row-key="id"
          style="width: 100%;"
          empty-text="暂无符合条件的库存记录"
        >
          <el-table-column prop="businessDate" label="业务日期" min-width="120" />

          <el-table-column label="入库信息">
            <el-table-column prop="inboundUnit" label="单位" min-width="180" />
            <el-table-column prop="inboundName" label="名称" min-width="170" />
            <el-table-column prop="inboundQuantity" label="数量" min-width="90" align="right" />
            <el-table-column label="单价" min-width="110" align="right">
              <template #default="{ row }">
                {{ formatCurrency(row.inboundUnitPrice) }}
              </template>
            </el-table-column>
            <el-table-column label="金额" min-width="120" align="right">
              <template #default="{ row }">
                {{ formatCurrency(row.inboundAmount) }}
              </template>
            </el-table-column>
          </el-table-column>

          <el-table-column label="出库信息">
            <el-table-column prop="outboundUnit" label="单位" min-width="180" />
            <el-table-column prop="outboundName" label="名称" min-width="170" />
            <el-table-column prop="outboundQuantity" label="数量" min-width="90" align="right" />
            <el-table-column label="单价" min-width="110" align="right">
              <template #default="{ row }">
                {{ formatCurrency(row.outboundUnitPrice) }}
              </template>
            </el-table-column>
            <el-table-column label="金额" min-width="120" align="right">
              <template #default="{ row }">
                {{ formatCurrency(row.outboundAmount) }}
              </template>
            </el-table-column>
          </el-table-column>

          <el-table-column prop="remark" label="备注" min-width="220" show-overflow-tooltip />

          <el-table-column label="差价" min-width="140">
            <template #default="{ row }">
              <div class="difference-cell">
                <strong
                  class="difference-cell__value"
                  :class="`difference-cell__value--${resolveDifferenceType(row.priceDiff)}`"
                >
                  {{ formatCurrency(row.priceDiff) }}
                </strong>
                <StatusTag :value="resolveDifferenceType(row.priceDiff)" :options="differenceOptions" />
              </div>
            </template>
          </el-table-column>

          <el-table-column label="操作" min-width="88" fixed="right">
            <template #default="{ row }">
              <el-button link @click="openEditDialog(row)">编辑</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="table-footer">
        <p class="page-caption">
          {{ hasLoaded ? `共 ${total} 条记录，支持分页浏览和单条维护。` : '正在准备台账数据...' }}
        </p>
        <el-pagination
          :current-page="query.pageNum"
          :page-size="query.pageSize"
          :page-sizes="[12, 24, 36]"
          :total="total"
          layout="total, sizes, prev, pager, next"
          background
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </section>

    <InventoryFormDialog
      v-model="dialogVisible"
      :editing-record="editingRecord"
      @submitted="fetchList"
    />
  </div>
</template>

<style scoped>
.inventory-page__summary {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.inventory-page__filters {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.inventory-page__footer {
  margin-top: 20px;
}

.difference-cell {
  display: grid;
  gap: 8px;
}

.difference-cell__value {
  font-size: 15px;
  font-weight: 700;
}

.difference-cell__value--positive {
  color: #b76e1f;
}

.difference-cell__value--negative {
  color: #c23a4e;
}

.difference-cell__value--zero {
  color: #1f9d67;
}

@media (max-width: 720px) {
  .inventory-page__summary,
  .inventory-page__filters {
    grid-template-columns: 1fr;
  }
}
</style>
