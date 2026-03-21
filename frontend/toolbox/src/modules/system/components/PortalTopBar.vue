<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { getDefaultWorkspacePath, portalLinks } from '@/modules/system/toolbox'
import { useAuthStore } from '@/stores/auth'

const props = withDefaults(
  defineProps<{
    compact?: boolean
    showWorkspaceEntry?: boolean
  }>(),
  {
    compact: false,
    showWorkspaceEntry: true,
  },
)

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const workspaceActionLabel = computed(() => {
  if (!props.showWorkspaceEntry) {
    return ''
  }

  return authStore.isAuthenticated ? '进入工作台' : '登录'
})

function handleWorkspaceAction() {
  if (authStore.isAuthenticated) {
    router.push(getDefaultWorkspacePath())
    return
  }

  router.push('/login')
}
</script>

<template>
  <div class="portal-topbar" :class="{ 'portal-topbar--compact': compact }">
    <div class="portal-topbar__brand">
      <RouterLink to="/" class="portal-topbar__logo">
        <span class="portal-topbar__mark">TB</span>
        <span class="portal-topbar__text">
          <strong>ToolBox</strong>
          <small>库存与导入工作台</small>
        </span>
      </RouterLink>
    </div>

    <nav class="portal-topbar__nav">
      <RouterLink
        v-for="item in portalLinks"
        :key="item.path"
        :to="item.path"
        class="portal-topbar__link"
        :class="{ 'is-active': route.path === item.path }"
      >
        {{ item.title }}
      </RouterLink>
    </nav>

    <div class="portal-topbar__actions">
      <span v-if="authStore.isAuthenticated" class="portal-topbar__session">
        {{ authStore.user?.name ?? '当前用户' }}
      </span>
      <el-button v-if="showWorkspaceEntry" type="primary" @click="handleWorkspaceAction">
        {{ workspaceActionLabel }}
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.portal-topbar {
  position: sticky;
  top: 16px;
  z-index: 30;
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

.portal-topbar::after {
  content: "";
  position: absolute;
  inset: auto 0 0;
  height: 26px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0), rgba(243, 247, 252, 0.88));
  pointer-events: none;
  transform: translateY(100%);
}

.portal-topbar__logo {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.portal-topbar__mark {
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

.portal-topbar__text {
  display: grid;
}

.portal-topbar__text strong {
  font-size: 18px;
}

.portal-topbar__text small {
  margin-top: 4px;
  color: var(--text-tertiary);
  font-size: 12px;
}

.portal-topbar__nav,
.portal-topbar__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.portal-topbar__nav {
  justify-content: center;
}

.portal-topbar__actions {
  justify-content: flex-end;
}

.portal-topbar__link {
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

.portal-topbar__link:hover,
.portal-topbar__link.is-active {
  background: rgba(237, 244, 255, 0.92);
  color: var(--primary-strong);
}

.portal-topbar__link.is-active {
  font-weight: 600;
}

.portal-topbar__session {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 999px;
  background: rgba(246, 249, 254, 0.92);
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 600;
}

.portal-topbar--compact {
  min-height: 64px;
  padding-block: 12px;
}

@media (max-width: 960px) {
  .portal-topbar {
    grid-template-columns: 1fr;
    justify-items: flex-start;
  }

  .portal-topbar__nav,
  .portal-topbar__actions {
    justify-content: flex-start;
  }
}
</style>
