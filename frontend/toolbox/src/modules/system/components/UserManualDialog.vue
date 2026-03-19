<script setup lang="ts">
import { computed } from 'vue'

import type { UserManualDocument } from '@/modules/system/types'

const props = defineProps<{
  modelValue: boolean
  loading: boolean
  manual: UserManualDocument | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
})

const isInlineContent = computed(() => props.manual?.sourceType === 'INLINE' && Boolean(props.manual.content))

const formattedUpdatedAt = computed(() => {
  if (!props.manual?.lastUpdatedAt) {
    return '-'
  }

  return new Intl.DateTimeFormat('en-CA', {
    dateStyle: 'medium',
    timeStyle: 'short',
    hour12: false,
  }).format(new Date(props.manual.lastUpdatedAt))
})
</script>

<template>
  <el-dialog v-model="visible" width="min(960px, 94vw)" top="4vh" destroy-on-close>
    <template #header>
      <div class="manual-viewer__header">
        <div>
          <span class="eyebrow">User Manual</span>
          <div class="manual-viewer__title">{{ manual?.title ?? 'User Manual' }}</div>
          <p class="manual-viewer__summary">
            {{ manual?.summary ?? 'Loading the latest manual content...' }}
          </p>
        </div>

        <div class="manual-viewer__chips">
          <span class="manual-chip">Version {{ manual?.version ?? '-' }}</span>
          <span class="manual-chip">{{ manual?.sourceType ?? 'INLINE' }}</span>
        </div>
      </div>
    </template>

    <div class="manual-viewer__body" v-loading="loading">
      <template v-if="manual">
        <div class="detail-grid manual-viewer__meta">
          <div class="detail-tile">
            <span class="detail-tile__label">Updated</span>
            <span class="detail-tile__value">{{ formattedUpdatedAt }}</span>
          </div>
          <div class="detail-tile">
            <span class="detail-tile__label">Content Type</span>
            <span class="detail-tile__value">{{ manual.contentType }}</span>
          </div>
          <div class="detail-tile">
            <span class="detail-tile__label">Delivery</span>
            <span class="detail-tile__value">{{ manual.sourceType }}</span>
          </div>
        </div>

        <el-alert
          :closable="false"
          show-icon
          type="info"
          title="The manual is currently delivered through the API and can later switch to OSS-backed documents."
        />

        <el-scrollbar max-height="56vh" class="manual-viewer__scroll">
          <div v-if="isInlineContent" class="manual-viewer__content">{{ manual.content }}</div>
          <div v-else class="empty-state">No inline content is available for this version yet.</div>
        </el-scrollbar>

        <div v-if="manual.ossUrl" class="manual-viewer__footer">
          <a :href="manual.ossUrl" class="manual-viewer__link" target="_blank" rel="noreferrer">
            Open OSS Manual
          </a>
        </div>
      </template>
    </div>
  </el-dialog>
</template>

<style scoped>
.manual-viewer__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
}

.manual-viewer__title {
  margin-top: 18px;
  font-size: clamp(28px, 4vw, 40px);
  font-weight: 650;
  line-height: 1.08;
  letter-spacing: -0.04em;
}

.manual-viewer__summary {
  max-width: 36em;
  margin: 10px 0 0;
  color: var(--text-secondary);
  line-height: 1.82;
}

.manual-viewer__chips {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.manual-chip {
  display: inline-flex;
  align-items: center;
  min-height: 34px;
  padding: 0 14px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-secondary);
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.manual-viewer__body {
  display: grid;
  gap: 18px;
}

.manual-viewer__meta {
  margin-bottom: 4px;
}

.manual-viewer__scroll {
  margin-top: 4px;
}

.manual-viewer__content {
  padding: 22px 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.03);
  color: var(--text-primary);
  line-height: 1.96;
  white-space: pre-wrap;
}

.manual-viewer__footer {
  display: flex;
  justify-content: flex-end;
}

.manual-viewer__link {
  display: inline-flex;
  align-items: center;
  min-height: 42px;
  padding: 0 18px;
  border: 1px solid rgba(166, 211, 255, 0.22);
  border-radius: 999px;
  background: rgba(141, 192, 255, 0.12);
  color: #d7e9ff;
  transition:
    transform var(--transition-base),
    background-color var(--transition-base),
    border-color var(--transition-base);
}

.manual-viewer__link:hover {
  transform: translateY(-1px);
  border-color: rgba(166, 211, 255, 0.32);
  background: rgba(141, 192, 255, 0.18);
}

@media (max-width: 720px) {
  .manual-viewer__header {
    flex-direction: column;
  }
}
</style>
