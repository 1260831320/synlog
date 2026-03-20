<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import { getCurrentManual } from '@/modules/system/api'
import ManualDocumentPanel from '@/modules/system/components/ManualDocumentPanel.vue'
import type { UserManualDocument } from '@/modules/system/types'

const router = useRouter()
const loading = ref(false)
const manual = ref<UserManualDocument | null>(null)
const errorMessage = ref('')

async function fetchManual() {
  loading.value = true
  errorMessage.value = ''

  try {
    manual.value = await getCurrentManual()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : '请稍后重试'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchManual()
})
</script>

<template>
  <div class="manual-page">
    <header class="manual-page__header">
      <div>
        <span class="page-kicker">公开文档入口</span>
        <h1>平台手册</h1>
        <p>手册入口保持稳定，后续无论内容来自内联文本还是 OSS 地址，都沿用同一路由。</p>
      </div>

      <div class="manual-page__actions">
        <el-button @click="router.push('/')">返回首页</el-button>
        <el-button @click="router.push('/login')">登录</el-button>
        <el-button type="primary" @click="fetchManual">刷新手册</el-button>
      </div>
    </header>

    <ManualDocumentPanel :manual="manual" :loading="loading" :error-message="errorMessage" />
  </div>
</template>

<style scoped>
.manual-page {
  display: grid;
  gap: 24px;
  width: min(1180px, calc(100vw - 40px));
  min-height: 100vh;
  padding: 24px 0 40px;
  margin: 0 auto;
}

.manual-page__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
}

.manual-page__header h1 {
  margin: 12px 0 0;
  font-size: clamp(32px, 5vw, 48px);
}

.manual-page__header p {
  max-width: 44rem;
  margin: 10px 0 0;
  color: var(--text-secondary);
  line-height: 1.8;
}

.manual-page__actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

@media (max-width: 900px) {
  .manual-page__header {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media (max-width: 720px) {
  .manual-page {
    width: min(100vw - 24px, 100vw - 24px);
    padding-top: 18px;
  }

  .manual-page__actions {
    width: 100%;
  }

  .manual-page__actions :deep(.el-button) {
    flex: 1 1 100%;
  }
}
</style>
