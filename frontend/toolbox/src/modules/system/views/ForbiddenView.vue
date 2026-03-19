<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const primaryActionLabel = computed(() => {
  return authStore.isAuthenticated ? 'Return to Console' : 'Return to Login'
})

async function handlePrimaryAction() {
  await router.replace(authStore.isAuthenticated ? '/inventory' : '/login')
}

function handleBack() {
  router.back()
}
</script>

<template>
  <div class="forbidden-page">
    <section class="forbidden-panel glass-panel" v-reveal>
      <span class="eyebrow">Access Control</span>
      <h1 class="forbidden-panel__title">This step is not available to the current account.</h1>
      <p class="forbidden-panel__description">
        The current view is outside the available permission scope. Return to the previous page or go back to the
        main console view.
      </p>

      <div class="forbidden-panel__actions">
        <el-button type="primary" @click="handlePrimaryAction">{{ primaryActionLabel }}</el-button>
        <el-button @click="handleBack">Go Back</el-button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.forbidden-page {
  display: grid;
  place-items: center;
  width: var(--page-width);
  min-height: 100vh;
  padding: 24px 0;
  margin: 0 auto;
}

.forbidden-panel {
  display: grid;
  gap: 22px;
  width: min(720px, 100%);
  padding: clamp(28px, 5vw, 48px);
  text-align: center;
}

.forbidden-panel__title {
  margin: 0;
  font-size: clamp(42px, 7vw, 72px);
  font-weight: 700;
  line-height: 0.98;
  letter-spacing: -0.06em;
}

.forbidden-panel__description {
  max-width: 30em;
  margin: 0 auto;
  color: var(--text-secondary);
  line-height: 1.9;
}

.forbidden-panel__actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}
</style>
