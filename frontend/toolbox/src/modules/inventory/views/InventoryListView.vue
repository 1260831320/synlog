<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'

import StatusTag from '@/components/StatusTag.vue'
import { listInventoryRecords } from '@/modules/inventory/api'

import InventoryFormDialog from '../components/InventoryFormDialog.vue'
import type { DifferenceType, InventoryRecord, InventoryRecordQuery } from '../types'

const loading = ref(false)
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

function formatCurrency(value: number) {
  return `¥ ${currencyFormatter.format(value)}`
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

const activeFilterCount = computed(() => {
  const values = [
    query.keyword,
    query.inboundUnit,
    query.inboundName,
    query.outboundUnit,
    query.outboundName,
    query.differenceType,
    query.startDate || query.endDate,
  ]

  return values.filter(Boolean).length
})

const currentPageDiff = computed(() => {
  return tableData.value.reduce((sum, item) => sum + item.priceDiff, 0)
})

const currentPageDiffLabel = computed(() => {
  if (currentPageDiff.value > 0) {
    return '正差价'
  }

  if (currentPageDiff.value < 0) {
    return '负差价'
  }

  return '持平'
})

const summaryCards = computed(() => {
  const inboundAmount = tableData.value.reduce((sum, item) => sum + item.inboundAmount, 0)
  const outboundAmount = tableData.value.reduce((sum, item) => sum + item.outboundAmount, 0)
  const priceDiff = tableData.value.reduce((sum, item) => sum + item.priceDiff, 0)
  const unbalancedCount = tableData.value.filter((item) => item.priceDiff !== 0).length

  return [
    {
      label: '当前页入库金额',
      value: formatCurrency(inboundAmount),
      note: '入库侧成本在这一页的累计表现。',
    },
    {
      label: '当前页出库金额',
      value: formatCurrency(outboundAmount),
      note: '与入库侧并排观察，便于快速比较。',
    },
    {
      label: '当前页差价',
      value: formatCurrency(priceDiff),
      note: '把差价放在台面中央，而不是藏到明细里。',
    },
    {
      label: '波动记录',
      value: `${unbalancedCount} 条`,
      note: '差价不为 0 的记录会在这里被快速看见。',
    },
  ]
})

const heroInsights = computed(() => {
  return [
    {
      label: '命中记录',
      value: `${total.value} 条`,
      note: activeFilterCount.value ? `${activeFilterCount.value} 项筛选已生效` : '当前为默认视图',
    },
    {
      label: '当前窗口',
      value: `${tableData.value.length} 条`,
      note: `${query.pageSize} 条 / 页，适合快速横向比对`,
    },
    {
      label: '差价观察',
      value: currentPageDiffLabel.value,
      note: `当前页累计 ${formatCurrency(currentPageDiff.value)}`,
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
  <div class="page-stack inventory-page">
    <section class="hero-panel glass-panel inventory-page__hero" v-reveal>
      <div>
        <span class="eyebrow">Inventory Ledger</span>
        <h1 class="hero-title">每一笔流转，都有据可循。</h1>
        <p class="hero-description">
          在同一条时间轴上看入库、出库与差价。筛选足够细，视图依然安静，重点始终落在数据本身。
        </p>

        <div class="hero-actions">
          <span class="status-note">
            <span class="status-note__dot"></span>
            Mock 契约已接入
          </span>
          <el-button @click="fetchList">刷新视图</el-button>
          <el-button type="primary" @click="openCreateDialog">新建记录</el-button>
        </div>
      </div>

      <div class="hero-aside">
        <article
          v-for="(item, index) in heroInsights"
          :key="item.label"
          class="hero-detail-card"
          v-reveal="120 + index * 70"
        >
          <span class="hero-detail-card__label">{{ item.label }}</span>
          <span class="hero-detail-card__value">{{ item.value }}</span>
          <span class="hero-detail-card__note">{{ item.note }}</span>
        </article>
      </div>
    </section>

    <section class="metric-grid">
      <article
        v-for="(item, index) in summaryCards"
        :key="item.label"
        class="metric-card glass-panel"
        v-reveal="index * 70"
      >
        <span class="metric-card__label">{{ item.label }}</span>
        <span class="metric-card__value">{{ item.value }}</span>
        <span class="metric-card__note">{{ item.note }}</span>
      </article>
    </section>

    <section class="section-shell glass-panel" v-reveal>
      <header class="section-header">
        <div>
          <h2 class="section-title">收拢视角</h2>
          <p class="section-description">
            关键词、业务日期、主体与差价方向统一放在这里。查询后自动回到第一页，让节奏保持连续。
          </p>
        </div>
        <div class="section-note">当前页容量 {{ query.pageSize }} 条</div>
      </header>

      <el-form label-position="top" @submit.prevent="handleSearch">
        <div class="filter-grid inventory-page__filter-grid">
          <el-form-item label="综合关键词">
            <el-input
              v-model="query.keyword"
              placeholder="入库方、出库方、物料名称或备注"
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
            <el-input v-model="query.inboundUnit" placeholder="例如：常州教育装备集采仓" clearable />
          </el-form-item>

          <el-form-item label="入库名称">
            <el-input v-model="query.inboundName" placeholder="例如：学生台式机" clearable />
          </el-form-item>

          <el-form-item label="出库单位">
            <el-input v-model="query.outboundUnit" placeholder="例如：博爱小学" clearable />
          </el-form-item>

          <el-form-item label="出库名称">
            <el-input v-model="query.outboundName" placeholder="例如：交换机" clearable />
          </el-form-item>

          <el-form-item label="差价方向">
            <el-select v-model="query.differenceType" placeholder="全部方向" clearable>
              <el-option
                v-for="item in differenceOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </div>

        <div class="inventory-page__section-footer">
          <p class="page-caption">
            保留足够宽的呼吸空间，让多条件筛选在信息密度高的时候也不显得拥挤。
          </p>
          <div class="panel-actions">
            <el-button @click="handleReset">重置条件</el-button>
            <el-button type="primary" @click="handleSearch">开始查询</el-button>
          </div>
        </div>
      </el-form>
    </section>

    <section class="section-shell glass-panel" v-reveal>
      <header class="section-header">
        <div>
          <h2 class="section-title">台账明细</h2>
          <p class="section-description">
            入库与出库字段并排展开，减少来回切换。差价单独成列，保持观察焦点稳定。
          </p>
        </div>
        <div class="section-note">共 {{ total }} 条记录</div>
      </header>

      <div class="table-shell">
        <el-table
          class="inventory-page__table"
          :data="tableData"
          v-loading="loading"
          row-key="id"
          style="width: 100%;"
          empty-text="没有符合当前条件的记录"
        >
          <el-table-column prop="businessDate" label="日期" min-width="110" />

          <el-table-column label="入库侧">
            <el-table-column prop="inboundUnit" label="单位" min-width="180" />
            <el-table-column prop="inboundName" label="名称" min-width="170" />
            <el-table-column prop="inboundQuantity" label="数量" min-width="88" align="right" />
            <el-table-column label="单价" min-width="112" align="right">
              <template #default="{ row }">
                {{ formatCurrency(row.inboundUnitPrice) }}
              </template>
            </el-table-column>
            <el-table-column label="金额" min-width="118" align="right">
              <template #default="{ row }">
                {{ formatCurrency(row.inboundAmount) }}
              </template>
            </el-table-column>
          </el-table-column>

          <el-table-column label="出库侧">
            <el-table-column prop="outboundUnit" label="单位" min-width="180" />
            <el-table-column prop="outboundName" label="名称" min-width="170" />
            <el-table-column prop="outboundQuantity" label="数量" min-width="88" align="right" />
            <el-table-column label="单价" min-width="112" align="right">
              <template #default="{ row }">
                {{ formatCurrency(row.outboundUnitPrice) }}
              </template>
            </el-table-column>
            <el-table-column label="金额" min-width="118" align="right">
              <template #default="{ row }">
                {{ formatCurrency(row.outboundAmount) }}
              </template>
            </el-table-column>
          </el-table-column>

          <el-table-column prop="remark" label="备注" min-width="220" show-overflow-tooltip />

          <el-table-column label="差价" min-width="148">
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

          <el-table-column label="操作" min-width="92">
            <template #default="{ row }">
              <el-button link @click="openEditDialog(row)">编辑</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="table-footer">
        <p class="page-caption">
          保持字段完整呈现，同时让滚动、分页和编辑动作看起来像同一套系统里的连续操作。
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
.inventory-page__hero {
  background:
    radial-gradient(circle at top right, rgba(141, 192, 255, 0.18), transparent 28%),
    radial-gradient(circle at 10% 80%, rgba(145, 255, 240, 0.08), transparent 22%),
    linear-gradient(180deg, rgba(20, 25, 35, 0.9), rgba(9, 12, 18, 0.84));
}

.inventory-page__filter-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.inventory-page__section-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 22px;
}

.difference-cell {
  display: grid;
  gap: 10px;
}

.difference-cell__value {
  font-size: 16px;
  font-weight: 650;
  line-height: 1.2;
}

.difference-cell__value--positive {
  color: #ffd59b;
}

.difference-cell__value--negative {
  color: #ffc1cc;
}

.difference-cell__value--zero {
  color: #cbf7ea;
}

@media (max-width: 1024px) {
  .inventory-page__section-footer {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media (max-width: 720px) {
  .inventory-page__filter-grid {
    grid-template-columns: 1fr;
  }
}
</style>
