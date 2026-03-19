<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/auth'

interface NavItem {
  path: string
  title: string
  caption: string
  summary: string
}

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const navItems: NavItem[] = [
  {
    path: '/inventory',
    title: 'Inventory Ledger',
    caption: 'Ledger',
    summary: 'Track inbound, outbound, and adjustment records in one operational ledger view.',
  },
  {
    path: '/import-tasks',
    title: 'Import Tasks',
    caption: 'Pipeline',
    summary: 'Follow upload, parsing, validation, and persistence in one continuous import workflow.',
  },
]

const currentItem = computed(() => {
  return navItems.find((item) => route.path.startsWith(item.path)) ?? navItems[0]
})

const environmentLabel = computed(() => {
  return import.meta.env.VITE_USE_MOCK !== 'false' ? 'Mock Contract' : 'Live API'
})

const sessionLabel = computed(() => {
  if (!authStore.expiresAt) {
    return 'Pending session'
  }

  return new Intl.DateTimeFormat('en-CA', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(authStore.expiresAt))
})

async function handleLogout() {
  await authStore.signOut()
  await router.replace('/login')
}
</script>

<template>
  <div class="app-shell">
    <header class="app-chrome glass-panel" v-reveal>
      <RouterLink class="app-brand" to="/inventory">
        <span class="app-brand__mark">SL</span>
        <span class="app-brand__text">
          <strong>Synlog</strong>
          <small>System Console</small>
        </span>
      </RouterLink>

      <nav class="app-chrome__nav">
        <RouterLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="app-nav-pill"
        >
          <span>{{ item.title }}</span>
          <small>{{ item.caption }}</small>
        </RouterLink>
      </nav>

      <div class="app-chrome__actions">
        <span class="status-note">
          <span class="status-note__dot"></span>
          {{ environmentLabel }}
        </span>

        <div class="profile-pill">
          <strong>{{ authStore.user?.name ?? 'Not signed in' }}</strong>
          <span>{{ authStore.user?.roleName ?? 'Guest' }}</span>
        </div>

        <el-button @click="handleLogout">Sign out</el-button>
      </div>
    </header>

    <section class="scene-band glass-panel" v-reveal="80">
      <div>
        <span class="eyebrow">Synlog Console</span>
        <h1 class="scene-band__title">{{ currentItem.title }}</h1>
        <p class="scene-band__description">{{ currentItem.summary }}</p>
      </div>

      <div class="scene-band__meta">
        <div class="scene-stat">
          <span>Environment</span>
          <strong>{{ environmentLabel }}</strong>
        </div>
        <div class="scene-stat">
          <span>Session</span>
          <strong>{{ sessionLabel }}</strong>
        </div>
      </div>
    </section>

    <main class="app-shell__main">
      <RouterView v-slot="{ Component, route: currentRoute }">
        <Transition name="view-stage" mode="out-in">
          <component :is="Component" :key="currentRoute.fullPath" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  display: grid;
  gap: 20px;
  width: var(--page-width);
  min-height: 100vh;
  padding: 20px 0 36px;
  margin: 0 auto;
}

.app-chrome {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 20px;
  padding: 18px 22px;
}

.app-brand {
  display: inline-flex;
  align-items: center;
  gap: 14px;
}

.app-brand__mark {
  display: grid;
  width: 44px;
  height: 44px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 16px;
  background: linear-gradient(180deg, rgba(168, 212, 255, 0.28), rgba(82, 128, 204, 0.18));
  color: #f7fbff;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.app-brand__text {
  display: grid;
}

.app-brand__text strong {
  font-size: 18px;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.app-brand__text small {
  margin-top: 4px;
  color: var(--text-tertiary);
  font-size: 12px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.app-chrome__nav {
  display: flex;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}

.app-nav-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 18px;
  border: 1px solid transparent;
  border-radius: 999px;
  color: var(--text-secondary);
  transition:
    transform var(--transition-base),
    background-color var(--transition-base),
    border-color var(--transition-base),
    color var(--transition-base);
}

.app-nav-pill span {
  font-weight: 600;
}

.app-nav-pill small {
  color: var(--text-tertiary);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.app-nav-pill:hover {
  transform: translateY(-1px);
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-primary);
}

.app-nav-pill.router-link-active {
  border-color: rgba(166, 211, 255, 0.24);
  background: rgba(141, 192, 255, 0.12);
  color: #f7fbff;
  box-shadow: 0 14px 28px rgba(0, 0, 0, 0.16);
}

.app-nav-pill.router-link-active small {
  color: rgba(212, 231, 255, 0.86);
}

.app-chrome__actions {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  flex-wrap: wrap;
}

.profile-pill {
  display: grid;
  gap: 4px;
  padding: 10px 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  text-align: right;
}

.profile-pill strong {
  font-size: 14px;
  font-weight: 600;
}

.profile-pill span {
  color: var(--text-tertiary);
  font-size: 12px;
}

.scene-band {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  padding: 24px 28px;
}

.scene-band__title {
  margin: 18px 0 8px;
  font-size: clamp(28px, 3vw, 42px);
  font-weight: 650;
  line-height: 1.08;
  letter-spacing: -0.04em;
}

.scene-band__description {
  max-width: 34em;
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.86;
}

.scene-band__meta {
  display: grid;
  gap: 12px;
  min-width: 240px;
}

.scene-stat {
  padding: 16px 18px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.04);
}

.scene-stat span {
  display: block;
  color: var(--text-tertiary);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.scene-stat strong {
  display: block;
  margin-top: 10px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
}

.app-shell__main {
  width: var(--content-width);
  margin: 0 auto;
}

@media (max-width: 1180px) {
  .app-chrome {
    grid-template-columns: 1fr;
    justify-items: flex-start;
  }

  .app-chrome__nav {
    justify-content: flex-start;
  }

  .app-chrome__actions {
    justify-content: flex-start;
  }

  .scene-band {
    flex-direction: column;
    align-items: flex-start;
  }

  .scene-band__meta {
    width: 100%;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .app-shell {
    gap: 16px;
    padding-top: 14px;
  }

  .app-chrome,
  .scene-band {
    padding: 18px;
  }

  .scene-band__meta {
    grid-template-columns: 1fr;
  }

  .app-shell__main {
    width: 100%;
  }
}
</style>
