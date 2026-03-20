<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, type UploadRequestOptions } from 'element-plus'

import StatusTag from '@/components/StatusTag.vue'
import { createImportTask, listImportTasks } from '@/modules/import-task/api'

import type { ImportTask, ImportTaskQuery } from '../types'

const loading = ref(true)
const hasLoaded = ref(false)
const uploading = ref(false)
const latestTask = ref<ImportTask | null>(null)
const tableData = ref<ImportTask[]>([])
const total = ref(0)

const query = reactive<ImportTaskQuery>({
  keyword: '',
  status: '',
  pageNum: 1,
  pageSize: 10,
})

const statusOptions = [
  { value: 'uploaded', label: '已上传', type: 'info' as const },
  { value: 'parsing', label: '解析中', type: 'warning' as const },
  { value: 'validated', label: '待入库', type: 'primary' as const },
  { value: 'completed', label: '已完成', type: 'success' as const },
  { value: 'failed', label: '失败', type: 'danger' as const },
]

const pipelineStages = [
  '上传文件',
  '解析结构',
  '校验规则',
  '写入业务表',
  '反馈结果',
]

const initialLoading = computed(() => loading.value && !hasLoaded.value)
const focusedTask = computed(() => latestTask.value ?? tableData.value[0] ?? null)

const summaryCards = computed(() => {
  if (!hasLoaded.value) {
    return [
      {
        label: '进行中任务',
        value: '加载中',
        note: '正在读取导入任务统计。',
      },
      {
        label: '完成任务',
        value: '加载中',
        note: '首次进入页面先展示轻提示。',
      },
      {
        label: '失败任务',
        value: '加载中',
        note: '等待真实数据返回后再展示统计结果。',
      },
    ]
  }

  const activeCount = tableData.value.filter((task) =>
    ['uploaded', 'parsing', 'validated'].includes(task.status),
  ).length
  const completedCount = tableData.value.filter((task) => task.status === 'completed').length
  const failedCount = tableData.value.filter((task) => task.status === 'failed').length

  return [
    {
      label: '进行中任务',
      value: `${activeCount} 个`,
      note: '上传后仍在流程中的任务数量。',
    },
    {
      label: '完成任务',
      value: `${completedCount} 个`,
      note: '已走完整个导入流程的任务。',
    },
    {
      label: '失败任务',
      value: `${failedCount} 个`,
      note: '失败任务需要保留原因以便回看。',
    },
  ]
})

async function fetchList() {
  loading.value = true

  try {
    const result = await listImportTasks({ ...query })
    tableData.value = result.list
    total.value = result.total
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
  query.status = ''
  query.pageNum = 1
  fetchList()
}

async function handleUploadRequest(options: UploadRequestOptions) {
  uploading.value = true

  try {
    const task = await createImportTask({ fileName: options.file.name })
    latestTask.value = task
    options.onSuccess?.(task)
    ElMessage.success('文件已上传，导入任务已创建。')
    await fetchList()
  } catch (error) {
    options.onError?.(error as never)
  } finally {
    uploading.value = false
  }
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
        <h1 class="page-title">导入任务</h1>
        <p class="page-description">
          上传文件只是任务开始。页面需要持续展示解析、校验、入库和结果反馈，而不是只给一条瞬时提示。
        </p>
      </div>

      <div class="page-actions">
        <span v-if="loading" class="loading-hint">正在加载导入任务...</span>
        <el-button @click="fetchList">刷新</el-button>
      </div>
    </header>

    <section class="summary-grid import-page__summary">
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

    <section class="import-page__top">
      <div class="section-shell surface-panel">
        <header class="panel-header">
          <div>
            <h2 class="panel-title">上传入口</h2>
            <p class="panel-description">支持 `.xlsx` 和 `.xls`，上传后直接创建导入任务。</p>
          </div>
        </header>

        <el-upload
          drag
          :show-file-list="false"
          :http-request="handleUploadRequest"
          :disabled="uploading"
          accept=".xlsx,.xls"
        >
          <div class="import-page__upload">
            <strong>{{ uploading ? '正在创建导入任务...' : '拖拽文件到这里，或点击上传' }}</strong>
            <p>上传成功不等于导入完成，系统会继续执行解析、校验和入库。</p>
          </div>
        </el-upload>
      </div>

      <div class="section-shell surface-panel">
        <header class="panel-header">
          <div>
            <h2 class="panel-title">流程阶段</h2>
            <p class="panel-description">导入结果必须可追踪，每个阶段都应可解释。</p>
          </div>
        </header>

        <ol class="import-page__pipeline">
          <li v-for="item in pipelineStages" :key="item">{{ item }}</li>
        </ol>
      </div>
    </section>

    <section class="section-shell surface-panel">
      <header class="panel-header">
        <div>
          <h2 class="panel-title">当前关注任务</h2>
          <p class="panel-description">最近任务或当前上传任务会优先显示在这里。</p>
        </div>
      </header>

      <div v-if="focusedTask" class="summary-grid import-page__focus-grid">
        <article class="summary-card">
          <span class="summary-card__label">任务编号</span>
          <strong class="summary-card__value">{{ focusedTask.taskNo }}</strong>
          <p class="summary-card__note">{{ focusedTask.fileName }}</p>
        </article>
        <article class="summary-card">
          <span class="summary-card__label">当前状态</span>
          <strong class="summary-card__value">
            <StatusTag :value="focusedTask.status" :options="statusOptions" />
          </strong>
          <p class="summary-card__note">操作人：{{ focusedTask.operatorName }}</p>
        </article>
        <article class="summary-card">
          <span class="summary-card__label">处理结果</span>
          <strong class="summary-card__value">
            {{ focusedTask.successCount }} / {{ focusedTask.failureCount }}
          </strong>
          <p class="summary-card__note">
            成功 {{ focusedTask.successCount }} 行，失败 {{ focusedTask.failureCount }} 行
          </p>
        </article>
      </div>

      <div v-else-if="initialLoading" class="empty-state">正在加载任务焦点数据...</div>

      <div v-if="focusedTask?.failureReason" class="import-page__error">
        {{ focusedTask.failureReason }}
      </div>

      <div v-if="!focusedTask && !initialLoading" class="empty-state">最近上传的任务会显示在这里。</div>
    </section>

    <section class="section-shell surface-panel">
      <header class="panel-header">
        <div>
          <h2 class="panel-title">历史任务</h2>
          <p class="panel-description">支持按任务编号、文件名和状态查询历史任务。</p>
        </div>
      </header>

      <el-form label-position="top" @submit.prevent="handleSearch">
        <div class="filter-grid import-page__filters">
          <el-form-item label="关键字">
            <el-input
              v-model="query.keyword"
              placeholder="搜索任务编号或文件名"
              clearable
            />
          </el-form-item>

          <el-form-item label="状态">
            <el-select v-model="query.status" placeholder="全部状态" clearable>
              <el-option
                v-for="item in statusOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </div>

        <div class="table-footer import-page__footer">
          <p class="page-caption">失败原因、操作人和统计结果在同一张列表里统一展示。</p>
          <div class="panel-actions">
            <el-button @click="handleReset">重置</el-button>
            <el-button type="primary" @click="handleSearch">查询</el-button>
          </div>
        </div>
      </el-form>

      <div class="table-shell">
        <el-table
          :data="tableData"
          v-loading="loading"
          element-loading-text="正在加载导入任务..."
          row-key="id"
          style="width: 100%;"
          empty-text="暂无导入任务"
        >
          <el-table-column prop="taskNo" label="任务编号" min-width="170" />
          <el-table-column prop="fileName" label="文件名" min-width="240" />
          <el-table-column label="状态" min-width="120">
            <template #default="{ row }">
              <StatusTag :value="row.status" :options="statusOptions" />
            </template>
          </el-table-column>
          <el-table-column prop="successCount" label="成功行数" min-width="100" />
          <el-table-column prop="failureCount" label="失败行数" min-width="100" />
          <el-table-column prop="operatorName" label="操作人" min-width="120" />
          <el-table-column label="失败原因" min-width="240" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.failureReason ?? '-' }}
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="table-footer">
        <p class="page-caption">
          {{ hasLoaded ? `共 ${total} 个任务，后续可继续挂接明细和日志入口。` : '正在准备导入任务数据...' }}
        </p>
        <el-pagination
          :current-page="query.pageNum"
          :page-size="query.pageSize"
          :page-sizes="[10, 20, 30]"
          :total="total"
          layout="total, sizes, prev, pager, next"
          background
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.import-page__summary {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.import-page__top {
  display: grid;
  gap: 20px;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
}

.import-page__upload {
  display: grid;
  gap: 10px;
  padding: 16px 8px;
}

.import-page__upload strong {
  font-size: 22px;
}

.import-page__upload p {
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.8;
}

.import-page__pipeline {
  display: grid;
  gap: 14px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.import-page__pipeline li {
  padding: 16px 18px;
  border: 1px solid var(--line-soft);
  border-radius: 18px;
  background: #f8fbff;
  font-weight: 600;
}

.import-page__focus-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.import-page__focus-grid .summary-card {
  padding: 18px 20px;
  border-radius: 18px;
  background: #f8fbff;
}

.import-page__error {
  padding: 16px 18px;
  border-radius: 18px;
  background: rgba(208, 76, 95, 0.08);
  color: #b23548;
  line-height: 1.75;
}

.import-page__filters {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.import-page__footer {
  margin-top: 20px;
}

@media (max-width: 1024px) {
  .import-page__top {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .import-page__summary,
  .import-page__focus-grid,
  .import-page__filters {
    grid-template-columns: 1fr;
  }
}
</style>
