<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { portalLinks, workspaceEntries } from '@/modules/system/toolbox'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const currentPageTitle = computed(() => String(route.meta.title ?? '工作台'))
const sessionLabel = computed(() => {
  if (!authStore.expiresAt) {
    return '当前会话'
  }

  return new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'short',
    timeStyle: 'short',
    hour12: false,
  }).format(new Date(authStore.expiresAt))
})

async function handleLogout() {
  await authStore.signOut()
  await router.replace('/')
}
</script>

<template>
  <div class="workspace-shell">
    <header class="workspace-shell__header surface-panel">
      <div class="workspace-shell__brand">
        <RouterLink to="/" class="workspace-brand">
          <span class="workspace-brand__mark">TB</span>
          <span>
            <strong>ToolBox</strong>
            <small>企业后台工具箱</small>
          </span>
        </RouterLink>

        <div class="workspace-shell__caption">
          <span class="page-kicker">当前页面</span>
          <strong>{{ currentPageTitle }}</strong>
        </div>
      </div>

      <nav class="workspace-shell__nav">
        <RouterLink
          v-for="item in workspaceEntries"
          :key="item.id"
          :to="item.path"
          class="workspace-nav-link"
        >
          {{ item.title }}
        </RouterLink>
      </nav>

      <div class="workspace-shell__actions">
        <RouterLink v-for="item in portalLinks" :key="item.path" :to="item.path" class="workspace-link">
          {{ item.title }}
        </RouterLink>

        <div class="workspace-user">
          <strong>{{ authStore.user?.name ?? '当前用户' }}</strong>
          <span>{{ authStore.user?.roleName ?? '已登录' }} · {{ sessionLabel }}</span>
        </div>

        <el-button @click="handleLogout">退出登录</el-button>
      </div>
    </header>

    <main class="workspace-shell__main">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.workspace-shell {
  display: grid;
  gap: 20px;
  width: var(--page-width);
  min-height: 100vh;
  padding: 20px 0 36px;
  margin: 0 auto;
}

.workspace-shell__header {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 20px;
  padding: 18px 22px;
}

.workspace-shell__brand {
  display: flex;
  align-items: center;
  gap: 18px;
}

.workspace-brand {
  display: inline-flex;
  align-items: center;
  gap: 14px;
}

.workspace-brand__mark {
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border-radius: 14px;
  background: linear-gradient(180deg, #2f7cf7, #165dcb);
  color: #ffffff;
  font-size: 16px;
  font-weight: 700;
}

.workspace-brand strong {
  display: block;
  font-size: 18px;
}

.workspace-brand small,
.workspace-shell__caption span,
.workspace-user span {
  color: var(--text-tertiary);
  font-size: 12px;
}

.workspace-shell__caption {
  display: grid;
  gap: 6px;
}

.workspace-shell__caption strong {
  font-size: 14px;
}

.workspace-shell__nav,
.workspace-shell__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.workspace-shell__nav {
  justify-content: center;
}

.workspace-shell__actions {
  justify-content: flex-end;
}

.workspace-nav-link,
.workspace-link {
  display: inline-flex;
  align-items: center;
  min-height: 38px;
  padding: 0 14px;
  border-radius: 999px;
  color: var(--text-secondary);
  transition:
    background-color var(--transition-base),
    color var(--transition-base);
}

.workspace-nav-link.router-link-active {
  background: #ebf3ff;
  color: var(--primary-strong);
  font-weight: 600;
}

.workspace-link:hover,
.workspace-nav-link:hover {
  background: #f3f8ff;
  color: var(--text-primary);
}

.workspace-user {
  display: grid;
  gap: 4px;
  padding: 10px 14px;
  border-radius: 16px;
  background: #f6f9fe;
}

.workspace-user strong {
  font-size: 14px;
}

.workspace-shell__main {
  width: var(--content-width);
  margin: 0 auto;
}

@media (max-width: 1220px) {
  .workspace-shell__header {
    grid-template-columns: 1fr;
  }

  .workspace-shell__nav,
  .workspace-shell__actions {
    justify-content: flex-start;
  }
}

@media (max-width: 720px) {
  .workspace-shell {
    padding-top: 14px;
  }

  .workspace-shell__brand {
    align-items: flex-start;
    flex-direction: column;
  }

  .workspace-shell__main {
    width: 100%;
  }
}
</style>
