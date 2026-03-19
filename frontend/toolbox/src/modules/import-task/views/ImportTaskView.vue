<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, type UploadRequestOptions } from 'element-plus'

import StatusTag from '@/components/StatusTag.vue'
import { createImportTask, listImportTasks } from '@/modules/import-task/api'

import type { ImportTask, ImportTaskQuery } from '../types'

const loading = ref(false)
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
  {
    title: '上传',
    description: '文件进入系统，先生成任务，而不是直接宣告完成。',
  },
  {
    title: '解析',
    description: '读取结构与内容，提前发现列定义或模板问题。',
  },
  {
    title: '校验',
    description: '检查重复、缺失和业务格式，让入库前的问题被看见。',
  },
  {
    title: '入库',
    description: '只有通过校验的数据才会进入正式业务表。',
  },
  {
    title: '完成 / 失败',
    description: '结果必须可追踪，失败原因也必须有明确落点。',
  },
]

const focusedTask = computed(() => latestTask.value ?? tableData.value[0] ?? null)

const summaryCards = computed(() => {
  const activeCount = tableData.value.filter((task) =>
    ['uploaded', 'parsing', 'validated'].includes(task.status),
  ).length
  const completedCount = tableData.value.filter((task) => task.status === 'completed').length
  const failedCount = tableData.value.filter((task) => task.status === 'failed').length
  const reviewedRows = tableData.value.reduce((sum, task) => sum + task.successCount + task.failureCount, 0)

  return [
    {
      label: '活跃任务',
      value: `${activeCount} 个`,
      note: '上传后还在继续流转的任务数量。',
    },
    {
      label: '完成任务',
      value: `${completedCount} 个`,
      note: '这一页中已经完成的任务。',
    },
    {
      label: '失败任务',
      value: `${failedCount} 个`,
      note: '失败也必须被看见，而不是只弹一条提示。',
    },
    {
      label: '已处理行数',
      value: `${reviewedRows} 行`,
      note: '把成功与失败都纳入同一条统计口径。',
    },
  ]
})

async function fetchList() {
  loading.value = true

  try {
    const result = await listImportTasks({ ...query })
    tableData.value = result.list
    total.value = result.total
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
    ElMessage.success('文件已接入系统，导入任务已经创建。')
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
  <div class="page-stack import-task-page">
    <section class="hero-panel glass-panel import-task-page__hero" v-reveal>
      <div>
        <span class="eyebrow">Batch Pipeline</span>
        <h1 class="hero-title">导入，不止上传。</h1>
        <p class="hero-description">
          让上传、解析、校验和入库留在同一条轨道里。动作克制，结果明确，失败原因也能被完整追踪。
        </p>

        <div class="hero-actions">
          <span class="status-note">
            <span class="status-note__dot"></span>
            上传成功不等于导入完成
          </span>
          <el-button @click="fetchList">刷新队列</el-button>
        </div>
      </div>

      <div class="hero-aside">
        <article class="hero-detail-card" v-reveal="120">
          <span class="hero-detail-card__label">聚焦任务</span>
          <span class="hero-detail-card__value">
            {{ focusedTask?.taskNo ?? '等待新任务' }}
          </span>
          <span class="hero-detail-card__note">
            {{ focusedTask ? focusedTask.fileName : '最新上传的任务会在这里停留。' }}
          </span>
        </article>

        <article class="hero-detail-card" v-reveal="190">
          <span class="hero-detail-card__label">当前状态</span>
          <span class="hero-detail-card__value">
            {{ focusedTask ? '持续追踪' : '待上传' }}
          </span>
          <span class="hero-detail-card__note">
            {{ focusedTask ? '最新任务会与历史任务共享同一套可追踪结构。' : '先放入一个 Excel 文件，系统会创建任务。' }}
          </span>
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

    <section class="import-task-page__stage-grid">
      <div class="section-shell glass-panel import-task-page__upload" v-reveal>
        <header class="section-header">
          <div>
            <h2 class="section-title">放入文件</h2>
            <p class="section-description">
              先把文件送进系统，再让任务自己推进。入口简洁，结果区分明确。
            </p>
          </div>
          <div class="section-note">支持 `.xlsx` 与 `.xls`</div>
        </header>

        <el-upload
          drag
          :show-file-list="false"
          :http-request="handleUploadRequest"
          :disabled="uploading"
          accept=".xlsx,.xls"
        >
          <div class="upload-zone">
            <span class="upload-zone__eyebrow">Excel Upload</span>
            <h3 class="upload-zone__title">
              {{ uploading ? '正在创建任务…' : '把文件拖进来，或点按上传。' }}
            </h3>
            <p class="upload-zone__description">
              上传之后会立即生成任务，但不会把这一步当作最终结果。解析、校验和入库会继续推进。
            </p>
          </div>
        </el-upload>
      </div>

      <div class="section-shell glass-panel" v-reveal="100">
        <header class="section-header">
          <div>
            <h2 class="section-title">任务轨道</h2>
            <p class="section-description">
              把导入流程拆成更容易理解的阶段，让每一步都能单独被解释，也能连成完整叙事。
            </p>
          </div>
        </header>

        <ol class="pipeline-list">
          <li
            v-for="(stage, index) in pipelineStages"
            :key="stage.title"
            class="pipeline-step"
            v-reveal="120 + index * 50"
          >
            <span class="pipeline-step__index">{{ String(index + 1).padStart(2, '0') }}</span>
            <div>
              <h3 class="pipeline-step__title">{{ stage.title }}</h3>
              <p class="pipeline-step__description">{{ stage.description }}</p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <section class="section-shell glass-panel" v-reveal>
      <header class="section-header">
        <div>
          <h2 class="section-title">任务焦点</h2>
          <p class="section-description">
            最近一次任务不应该只是短暂的提示，而应该有稳定、可回看的结果面板。
          </p>
        </div>
      </header>

      <el-collapse-transition>
        <div v-if="focusedTask" class="detail-grid">
          <div class="detail-tile">
            <span class="detail-tile__label">任务编号</span>
            <span class="detail-tile__value">{{ focusedTask.taskNo }}</span>
            <span class="detail-tile__note">{{ focusedTask.fileName }}</span>
          </div>

          <div class="detail-tile">
            <span class="detail-tile__label">当前状态</span>
            <span class="detail-tile__value">
              <StatusTag :value="focusedTask.status" :options="statusOptions" />
            </span>
            <span class="detail-tile__note">
              创建于 {{ focusedTask.createdAt }}，操作人 {{ focusedTask.operatorName }}
            </span>
          </div>

          <div class="detail-tile">
            <span class="detail-tile__label">处理结果</span>
            <span class="detail-tile__value">
              {{ focusedTask.successCount }} / {{ focusedTask.failureCount }}
            </span>
            <span class="detail-tile__note">
              成功 {{ focusedTask.successCount }} 行，失败 {{ focusedTask.failureCount }} 行
            </span>
          </div>
        </div>
      </el-collapse-transition>

      <div v-if="focusedTask?.failureReason" class="import-task-page__failure">
        {{ focusedTask.failureReason }}
      </div>

      <div v-if="!focusedTask" class="empty-state">
        最近一次上传会显示在这里，便于继续追踪。
      </div>
    </section>

    <section class="section-shell glass-panel" v-reveal>
      <header class="section-header">
        <div>
          <h2 class="section-title">历史任务</h2>
          <p class="section-description">
            在同一块面板里完成筛选、查看和分页。列表不仅承载历史，也承载追踪入口。
          </p>
        </div>
        <div class="section-note">共 {{ total }} 个任务</div>
      </header>

      <el-form label-position="top" @submit.prevent="handleSearch">
        <div class="filter-grid import-task-page__filter-grid">
          <el-form-item label="关键词">
            <el-input
              v-model="query.keyword"
              placeholder="任务编号或文件名"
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

        <div class="import-task-page__section-footer">
          <p class="page-caption">
            失败原因、操作人和结果行数都留在同一视图里，减少来回切换。
          </p>
          <div class="panel-actions">
            <el-button @click="handleReset">重置条件</el-button>
            <el-button type="primary" @click="handleSearch">开始查询</el-button>
          </div>
        </div>
      </el-form>

      <div class="table-shell">
        <el-table
          :data="tableData"
          v-loading="loading"
          row-key="id"
          style="width: 100%;"
          empty-text="暂无导入任务"
        >
          <el-table-column prop="taskNo" label="任务编号" min-width="170" />
          <el-table-column prop="fileName" label="文件名" min-width="240" />
          <el-table-column label="状态" min-width="140">
            <template #default="{ row }">
              <StatusTag :value="row.status" :options="statusOptions" />
            </template>
          </el-table-column>
          <el-table-column prop="successCount" label="成功行数" min-width="110" />
          <el-table-column prop="failureCount" label="失败行数" min-width="110" />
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
          每个任务都可以继续挂接失败明细、日志和进一步的诊断视图。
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
.import-task-page__hero {
  background:
    radial-gradient(circle at top right, rgba(141, 192, 255, 0.18), transparent 26%),
    radial-gradient(circle at 14% 78%, rgba(151, 255, 240, 0.08), transparent 24%),
    linear-gradient(180deg, rgba(18, 23, 32, 0.9), rgba(8, 11, 17, 0.84));
}

.import-task-page__stage-grid {
  display: grid;
  gap: 20px;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
}

.upload-zone {
  display: grid;
  gap: 12px;
  padding: 16px 8px;
}

.upload-zone__eyebrow {
  color: var(--accent-strong);
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.upload-zone__title {
  margin: 0;
  font-size: clamp(28px, 4vw, 42px);
  font-weight: 650;
  line-height: 1.06;
  letter-spacing: -0.04em;
}

.upload-zone__description {
  max-width: 34em;
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.86;
}

.pipeline-list {
  display: grid;
  gap: 14px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.pipeline-step {
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr);
  gap: 16px;
  padding: 16px 18px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.04);
}

.pipeline-step__index {
  display: grid;
  width: 52px;
  height: 52px;
  place-items: center;
  border: 1px solid rgba(166, 211, 255, 0.2);
  border-radius: 18px;
  background: rgba(141, 192, 255, 0.12);
  color: #dcecff;
  font-size: 13px;
  font-weight: 650;
  letter-spacing: 0.12em;
}

.pipeline-step__title {
  margin: 0;
  font-size: 20px;
  font-weight: 650;
  letter-spacing: -0.03em;
}

.pipeline-step__description {
  margin: 8px 0 0;
  color: var(--text-secondary);
  line-height: 1.82;
}

.import-task-page__failure {
  padding: 18px 20px;
  border: 1px solid rgba(255, 156, 171, 0.16);
  border-radius: 24px;
  background: rgba(255, 156, 171, 0.1);
  color: #ffd3db;
  line-height: 1.82;
}

.import-task-page__filter-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.import-task-page__section-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 22px;
}

@media (max-width: 1180px) {
  .import-task-page__stage-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 1024px) {
  .import-task-page__section-footer {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media (max-width: 720px) {
  .pipeline-step {
    grid-template-columns: 1fr;
  }

  .import-task-page__filter-grid {
    grid-template-columns: 1fr;
  }
}
</style>
