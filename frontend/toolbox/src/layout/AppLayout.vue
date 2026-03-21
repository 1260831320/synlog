<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { portalLinks, workspaceEntries } from '@/modules/system/toolbox'
import { useAuthStore } from '@/stores/auth'

const SIDEBAR_COLLAPSED_KEY = 'toolbox.sidebarCollapsed'

function readSidebarCollapsed() {
  const cachedValue = window.sessionStorage.getItem(SIDEBAR_COLLAPSED_KEY)
  return cachedValue === '1'
}

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const sidebarCollapsed = ref(readSidebarCollapsed())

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

function toggleSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value
  window.sessionStorage.setItem(SIDEBAR_COLLAPSED_KEY, sidebarCollapsed.value ? '1' : '0')
}

async function handleLogout() {
  await authStore.signOut()
  await router.replace('/')
}
</script>

<template>
  <div class="workspace-shell">
    <header class="workspace-shell__topbar">
      <div class="workspace-shell__topbar-inner">
        <RouterLink to="/" class="workspace-shell__brand">
          <span class="workspace-shell__mark">TB</span>
          <span class="workspace-shell__brand-text">
            <strong>ToolBox</strong>
            <small>库存与导入工作台</small>
          </span>
        </RouterLink>

        <nav class="workspace-shell__portal-nav">
          <RouterLink
            v-for="item in portalLinks"
            :key="item.path"
            :to="item.path"
            class="workspace-shell__portal-link"
            :class="{ 'is-active': route.path === item.path }"
          >
            {{ item.title }}
          </RouterLink>
        </nav>

        <div class="workspace-shell__top-actions">
          <div class="workspace-shell__user">
            <strong>{{ authStore.user?.name ?? '当前用户' }}</strong>
            <span>{{ authStore.user?.roleName ?? '已登录' }} · {{ sessionLabel }}</span>
          </div>

          <el-button @click="handleLogout">退出登录</el-button>
        </div>
      </div>
    </header>

    <div class="workspace-shell__body" :class="{ 'is-collapsed': sidebarCollapsed }">
      <aside class="workspace-sidebar surface-panel" :class="{ 'workspace-sidebar--collapsed': sidebarCollapsed }">
        <div class="workspace-sidebar__heading">
          <div class="workspace-sidebar__heading-main">
            <span v-if="!sidebarCollapsed" class="page-kicker">业务入口</span>
            <h2 v-if="!sidebarCollapsed">{{ currentPageTitle }}</h2>
            <p v-if="!sidebarCollapsed">左侧保留常用模块，右侧用于查询、录入和任务处理。</p>
          </div>

          <el-button
            class="workspace-sidebar__toggle"
            text
            :title="sidebarCollapsed ? '展开侧栏' : '收起侧栏'"
            @click="toggleSidebar"
          >
            {{ sidebarCollapsed ? '展开' : '收起' }}
          </el-button>
        </div>

        <nav class="workspace-sidebar__nav">
          <RouterLink
            v-for="item in workspaceEntries"
            :key="item.id"
            :to="item.path"
            class="workspace-sidebar__link"
            :title="item.title"
          >
            <span class="workspace-sidebar__link-mark">{{ item.shortLabel }}</span>
            <span v-if="!sidebarCollapsed" class="workspace-sidebar__link-text">
              <strong>{{ item.title }}</strong>
              <small>{{ item.hint }}</small>
            </span>
          </RouterLink>
        </nav>
      </aside>

      <main class="workspace-shell__main">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
.workspace-shell {
  display: grid;
  gap: 20px;
  width: var(--page-width);
  min-height: 100vh;
  padding: 16px 0 36px;
  margin: 0 auto;
}

.workspace-shell__topbar {
  position: sticky;
  top: 16px;
  z-index: 35;
}

.workspace-shell__topbar-inner {
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 16px;
  min-height: 72px;
  padding: 14px 18px;
  border: 1px solid rgba(31, 85, 163, 0.12);
  border-radius: 22px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.84), rgba(247, 251, 255, 0.74));
  box-shadow: 0 16px 36px rgba(30, 79, 150, 0.1);
  backdrop-filter: blur(18px) saturate(150%);
  -webkit-backdrop-filter: blur(18px) saturate(150%);
}

.workspace-shell__topbar-inner::after {
  content: "";
  position: absolute;
  inset: auto 0 0;
  height: 26px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0), rgba(243, 247, 252, 0.88));
  pointer-events: none;
  transform: translateY(100%);
}

.workspace-shell__brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.workspace-shell__mark {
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

.workspace-shell__brand-text {
  display: grid;
}

.workspace-shell__brand-text strong {
  font-size: 18px;
}

.workspace-shell__brand-text small,
.workspace-shell__user span {
  margin-top: 4px;
  color: var(--text-tertiary);
  font-size: 12px;
}

.workspace-shell__portal-nav,
.workspace-shell__top-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.workspace-shell__portal-nav {
  justify-content: center;
}

.workspace-shell__top-actions {
  justify-content: flex-end;
}

.workspace-shell__portal-link {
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

.workspace-shell__portal-link:hover,
.workspace-shell__portal-link.is-active {
  background: rgba(237, 244, 255, 0.92);
  color: var(--primary-strong);
}

.workspace-shell__portal-link.is-active {
  font-weight: 600;
}

.workspace-shell__user {
  display: grid;
  gap: 2px;
  padding: 10px 14px;
  border-radius: 16px;
  background: rgba(246, 249, 254, 0.92);
}

.workspace-shell__user strong {
  font-size: 14px;
}

.workspace-shell__body {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
  transition: grid-template-columns var(--transition-base);
}

.workspace-shell__body.is-collapsed {
  grid-template-columns: 92px minmax(0, 1fr);
}

.workspace-sidebar {
  position: sticky;
  top: 108px;
  display: grid;
  gap: 20px;
  padding: 18px 14px;
}

.workspace-sidebar--collapsed {
  padding-inline: 10px;
}

.workspace-sidebar__heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.workspace-sidebar__heading-main {
  display: grid;
  gap: 10px;
}

.workspace-sidebar__heading-main h2 {
  margin: 0;
  font-size: 22px;
}

.workspace-sidebar__heading-main p {
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.75;
}

.workspace-sidebar__toggle {
  min-height: auto;
  padding: 6px 8px;
  color: var(--primary-strong);
  white-space: nowrap;
}

.workspace-sidebar__nav {
  display: grid;
  gap: 10px;
}

.workspace-sidebar__link {
  display: grid;
  grid-template-columns: 38px minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  padding: 12px 10px;
  border-radius: 18px;
  color: var(--text-secondary);
  transition:
    background-color var(--transition-base),
    color var(--transition-base),
    box-shadow var(--transition-base);
}

.workspace-sidebar--collapsed .workspace-sidebar__link {
  grid-template-columns: 1fr;
  justify-items: center;
  padding-inline: 8px;
}

.workspace-sidebar__link:hover,
.workspace-sidebar__link.router-link-active {
  background: #eef5ff;
  color: var(--text-primary);
  box-shadow: inset 0 0 0 1px rgba(47, 124, 247, 0.12);
}

.workspace-sidebar__link.router-link-active {
  color: var(--primary-strong);
}

.workspace-sidebar__link-mark {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border-radius: 14px;
  background: #f4f8ff;
  color: var(--primary-strong);
  font-size: 14px;
  font-weight: 700;
}

.workspace-sidebar__link.router-link-active .workspace-sidebar__link-mark {
  background: linear-gradient(180deg, #2f7cf7, #165dcb);
  color: #ffffff;
}

.workspace-sidebar__link-text {
  display: grid;
  gap: 4px;
}

.workspace-sidebar__link-text strong {
  font-size: 15px;
}

.workspace-sidebar__link-text small {
  color: var(--text-tertiary);
  font-size: 12px;
}

.workspace-shell__main {
  width: 100%;
  min-width: 0;
}

@media (max-width: 1120px) {
  .workspace-shell__topbar-inner {
    grid-template-columns: 1fr;
    justify-items: flex-start;
  }

  .workspace-shell__portal-nav,
  .workspace-shell__top-actions {
    justify-content: flex-start;
  }

  .workspace-shell__body,
  .workspace-shell__body.is-collapsed {
    grid-template-columns: 1fr;
  }

  .workspace-sidebar,
  .workspace-sidebar--collapsed {
    position: static;
    padding-inline: 14px;
  }

  .workspace-sidebar__heading {
    align-items: center;
  }

  .workspace-sidebar--collapsed .workspace-sidebar__link {
    grid-template-columns: 38px minmax(0, 1fr);
    justify-items: stretch;
    padding-inline: 10px;
  }
}

@media (max-width: 720px) {
  .workspace-shell {
    padding-top: 12px;
  }

  .workspace-shell__topbar {
    top: 12px;
  }

  .workspace-shell__portal-nav,
  .workspace-shell__top-actions {
    width: 100%;
  }
}
</style>
