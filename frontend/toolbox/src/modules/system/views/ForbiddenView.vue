<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { getDefaultWorkspacePath } from '@/modules/system/toolbox'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const primaryActionLabel = computed(() => {
  return authStore.isAuthenticated ? '返回工作台' : '返回登录页'
})

async function handlePrimaryAction() {
  await router.replace(authStore.isAuthenticated ? getDefaultWorkspacePath() : '/login')
}
</script>

<template>
  <div class="forbidden-page">
    <section class="forbidden-card surface-panel">
      <span class="page-kicker">访问受限</span>
      <h1>当前账号无权访问该页面。</h1>
      <p>请返回首页或使用具备权限的账号重新登录。</p>

      <div class="forbidden-card__actions">
        <el-button type="primary" @click="handlePrimaryAction">{{ primaryActionLabel }}</el-button>
        <el-button @click="router.replace('/')">返回首页</el-button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.forbidden-page {
  display: grid;
  place-items: center;
  width: min(100vw - 24px, 100vw - 24px);
  min-height: 100vh;
  padding: 24px 0;
  margin: 0 auto;
}

.forbidden-card {
  display: grid;
  gap: 20px;
  width: min(540px, 100%);
  padding: 32px;
  text-align: center;
}

.forbidden-card h1 {
  margin: 0;
  font-size: clamp(30px, 5vw, 42px);
  line-height: 1.2;
}

.forbidden-card p {
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.8;
}

.forbidden-card__actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}
</style>
