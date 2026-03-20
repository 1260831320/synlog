<script setup lang="ts">
import { computed } from 'vue'

import type { UserManualDocument } from '@/modules/system/types'

const props = defineProps<{
  manual: UserManualDocument | null
  loading?: boolean
  errorMessage?: string
}>()

const formattedUpdatedAt = computed(() => {
  if (!props.manual?.lastUpdatedAt) {
    return '-'
  }

  return new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    hour12: false,
  }).format(new Date(props.manual.lastUpdatedAt))
})
</script>

<template>
  <section class="manual-panel surface-panel" v-loading="loading">
    <template v-if="manual">
      <header class="manual-panel__header">
        <div>
          <span class="page-kicker">使用手册</span>
          <h1 class="manual-panel__title">{{ manual.title }}</h1>
          <p class="manual-panel__summary">{{ manual.summary }}</p>
        </div>

        <div class="manual-panel__chips">
          <span class="manual-chip">版本 {{ manual.version }}</span>
          <span class="manual-chip">{{ manual.sourceType }}</span>
          <span class="manual-chip">{{ manual.contentType }}</span>
        </div>
      </header>

      <div class="manual-panel__meta">
        <div class="manual-meta-item">
          <span>最近更新</span>
          <strong>{{ formattedUpdatedAt }}</strong>
        </div>
        <div class="manual-meta-item">
          <span>内容来源</span>
          <strong>{{ manual.sourceType === 'INLINE' ? '平台内置' : 'OSS 地址' }}</strong>
        </div>
        <div class="manual-meta-item">
          <span>阅读方式</span>
          <strong>{{ manual.contentType === 'TEXT' ? '纯文本' : 'Markdown' }}</strong>
        </div>
      </div>

      <div class="manual-panel__content">
        {{ manual.content || '当前版本暂未提供内联手册内容。' }}
      </div>

      <div v-if="manual.ossUrl" class="manual-panel__footer">
        <a :href="manual.ossUrl" target="_blank" rel="noreferrer">打开外部手册</a>
      </div>
    </template>

    <el-result
      v-else-if="errorMessage"
      icon="error"
      title="手册加载失败"
      :sub-title="errorMessage"
    />

    <el-empty v-else description="当前暂无可展示的手册内容。" />
  </section>
</template>

<style scoped>
.manual-panel {
  display: grid;
  gap: 24px;
  padding: clamp(24px, 4vw, 36px);
}

.manual-panel__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
}

.manual-panel__title {
  margin: 12px 0 0;
  font-size: clamp(28px, 4vw, 40px);
  line-height: 1.15;
}

.manual-panel__summary {
  max-width: 52rem;
  margin: 12px 0 0;
  color: var(--text-secondary);
  line-height: 1.8;
}

.manual-panel__chips {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.manual-chip {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  background: #eef5ff;
  color: var(--primary-strong);
  font-size: 12px;
  font-weight: 600;
}

.manual-panel__meta {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.manual-meta-item {
  display: grid;
  gap: 8px;
  padding: 18px 20px;
  border-radius: 18px;
  background: #f6f9fe;
}

.manual-meta-item span {
  color: var(--text-tertiary);
  font-size: 13px;
}

.manual-meta-item strong {
  font-size: 16px;
}

.manual-panel__content {
  padding: 22px 24px;
  border: 1px solid var(--line-soft);
  border-radius: 20px;
  background: #fbfdff;
  line-height: 1.9;
  white-space: pre-wrap;
}

.manual-panel__footer {
  display: flex;
  justify-content: flex-end;
}

.manual-panel__footer a {
  color: var(--primary-strong);
  font-weight: 600;
}

@media (max-width: 900px) {
  .manual-panel__header {
    flex-direction: column;
  }

  .manual-panel__meta {
    grid-template-columns: 1fr;
  }
}
</style>
