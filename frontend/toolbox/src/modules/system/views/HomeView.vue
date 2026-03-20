<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import ToolEntryCard from '@/modules/system/components/ToolEntryCard.vue'
import { getDefaultWorkspacePath, homeHighlights, workspaceEntries } from '@/modules/system/toolbox'
import type { ToolboxEntry } from '@/modules/system/toolbox'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const quickEntries = workspaceEntries.slice(0, 3)

const sessionSummary = computed(() => {
  if (!authStore.isAuthenticated) {
    return '未登录'
  }

  return `${authStore.user?.name ?? '当前用户'} / ${authStore.user?.roleName ?? '已登录'}`
})

function openEntry(entry: ToolboxEntry) {
  if (entry.requiresAuth && !authStore.isAuthenticated) {
    router.push({
      path: '/login',
      query: {
        redirect: entry.path,
      },
    })
    return
  }

  router.push(entry.path)
}

function openLogin() {
  router.push('/login')
}

function openManual() {
  router.push('/manual')
}

function openIntro() {
  router.push('/intro')
}

function openWorkspace() {
  router.push(getDefaultWorkspacePath())
}
</script>

<template>
  <div class="portal-page">
    <section class="portal-hero surface-panel">
      <header class="portal-hero__top">
        <RouterLink class="portal-brand" to="/">
          <span class="portal-brand__mark">TB</span>
          <span>
            <strong>ToolBox</strong>
            <small>企业内部工具平台</small>
          </span>
        </RouterLink>

        <div class="portal-hero__actions">
          <el-button @click="openIntro">介绍页</el-button>
          <el-button @click="openManual">使用手册</el-button>
          <el-button type="primary" @click="openLogin">登录</el-button>
        </div>
      </header>

      <div class="portal-hero__body">
        <div class="portal-hero__intro">
          <span class="page-kicker">蓝白科技风工作入口</span>
          <h1>把常用工具放在首页首屏，登录后即可直接执行任务。</h1>
          <p>
            首页面向企业内部使用场景设计，重点是快速找到入口、理解当前能力边界，并在登录后直接进入业务模块。
          </p>

          <div class="portal-hero__cta">
            <el-button type="primary" @click="authStore.isAuthenticated ? openWorkspace() : openLogin()">
              {{ authStore.isAuthenticated ? '进入工作台' : '立即登录' }}
            </el-button>
            <el-button @click="openManual">查看手册</el-button>
          </div>

          <div class="portal-status">
            <div class="portal-status__item">
              <span>当前会话</span>
              <strong>{{ sessionSummary }}</strong>
            </div>
            <div class="portal-status__item">
              <span>入口策略</span>
              <strong>未登录访问业务入口时跳转到登录页</strong>
            </div>
          </div>
        </div>

        <div class="portal-hero__panel">
          <div class="portal-panel">
            <div class="portal-panel__head">
              <span class="page-kicker">快捷入口</span>
              <strong>常用模块</strong>
            </div>

            <div class="portal-entry-grid">
              <ToolEntryCard
                v-for="entry in quickEntries"
                :key="entry.id"
                :entry="entry"
                compact
                @select="openEntry"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="portal-overview">
      <article v-for="item in homeHighlights" :key="item.label" class="summary-card surface-panel">
        <span class="summary-card__label">{{ item.label }}</span>
        <strong class="summary-card__value">{{ item.value }}</strong>
        <p class="summary-card__note">{{ item.note }}</p>
      </article>
    </section>
  </div>
</template>

<style scoped>
.portal-page {
  display: grid;
  gap: 24px;
  width: var(--page-width);
  min-height: 100vh;
  padding: 24px 0 40px;
  margin: 0 auto;
}

.portal-hero {
  display: grid;
  gap: 32px;
  min-height: calc(100vh - 64px);
  padding: clamp(24px, 4vw, 36px);
  background:
    linear-gradient(135deg, rgba(227, 239, 255, 0.88), rgba(255, 255, 255, 0.98)),
    linear-gradient(180deg, #ffffff, #f3f8ff);
}

.portal-hero__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.portal-brand {
  display: inline-flex;
  align-items: center;
  gap: 14px;
}

.portal-brand__mark {
  display: grid;
  width: 48px;
  height: 48px;
  place-items: center;
  border-radius: 18px;
  background: linear-gradient(180deg, #2f7cf7, #165dcb);
  color: #ffffff;
  font-size: 18px;
  font-weight: 700;
}

.portal-brand strong {
  display: block;
  font-size: 20px;
}

.portal-brand small {
  display: block;
  margin-top: 4px;
  color: var(--text-tertiary);
  font-size: 13px;
}

.portal-hero__actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.portal-hero__body {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(360px, 0.95fr);
  gap: 24px;
  align-items: stretch;
}

.portal-hero__intro {
  display: grid;
  align-content: center;
  gap: 18px;
}

.portal-hero__intro h1 {
  max-width: 10em;
  margin: 0;
  font-size: clamp(38px, 5vw, 60px);
  line-height: 1.12;
}

.portal-hero__intro p {
  max-width: 38rem;
  margin: 0;
  color: var(--text-secondary);
  font-size: 16px;
  line-height: 1.9;
}

.portal-hero__cta {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.portal-status {
  display: grid;
  gap: 14px;
  max-width: 38rem;
  margin-top: 8px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.portal-status__item {
  display: grid;
  gap: 8px;
  padding: 18px 20px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.72);
}

.portal-status__item span {
  color: var(--text-tertiary);
  font-size: 13px;
}

.portal-status__item strong {
  font-size: 16px;
  line-height: 1.6;
}

.portal-hero__panel {
  display: grid;
}

.portal-panel {
  display: grid;
  gap: 18px;
  height: 100%;
  padding: 22px;
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.78);
}

.portal-panel__head {
  display: grid;
  gap: 8px;
}

.portal-panel__head strong {
  font-size: 22px;
}

.portal-entry-grid {
  display: grid;
  gap: 16px;
}

.portal-overview {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

@media (max-width: 1100px) {
  .portal-hero {
    min-height: auto;
  }

  .portal-hero__body {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .portal-page {
    padding-top: 16px;
  }

  .portal-status,
  .portal-overview {
    grid-template-columns: 1fr;
  }

  .portal-hero__actions,
  .portal-hero__cta {
    width: 100%;
  }

  .portal-hero__actions :deep(.el-button),
  .portal-hero__cta :deep(.el-button) {
    flex: 1 1 100%;
  }
}
</style>
