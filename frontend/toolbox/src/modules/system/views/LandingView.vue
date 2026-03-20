<script setup lang="ts">
import { useRouter } from 'vue-router'

import ToolEntryCard from '@/modules/system/components/ToolEntryCard.vue'
import { workspaceEntries } from '@/modules/system/toolbox'
import type { ToolboxEntry } from '@/modules/system/toolbox'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const featureBlocks = [
  {
    title: '从平台首页直接进入任务',
    description: '把高频工具放在统一入口层，减少通过菜单层层查找功能的成本。',
  },
  {
    title: '让登录守卫保持一致',
    description: '首页、业务路由和默认跳转遵循同一套规则，避免入口逻辑不一致。',
  },
  {
    title: '业务页回到后台工具标准',
    description: '标题区、查询区、表格区、状态反馈全部围绕执行效率组织，而不是展示叙事。',
  },
]

const roadmap = [
  '登录与会话控制',
  '库存台账查询与维护',
  'Excel 导入任务追踪',
  '文档工具等扩展模块接入',
]

function openEntry(entry: ToolboxEntry) {
  if (entry.requiresAuth && !authStore.isAuthenticated) {
    router.push({
      path: '/login',
      query: { redirect: entry.path },
    })
    return
  }

  router.push(entry.path)
}
</script>

<template>
  <div class="landing-page">
    <section class="landing-hero" v-reveal>
      <span class="page-kicker">平台介绍页</span>
      <h1>企业工具平台不需要花哨，但需要稳定、清晰、能快速进入工作状态。</h1>
      <p>
        这一页只承担平台形象与能力说明，因此允许使用更克制的滚动揭示和淡入效果。真正进入业务页面后，交互回到简洁、直接的后台模式。
      </p>

      <div class="landing-hero__actions">
        <el-button type="primary" @click="router.push('/')">返回首页</el-button>
        <el-button @click="router.push('/manual')">查看手册</el-button>
      </div>
    </section>

    <section class="landing-section">
      <div class="landing-story surface-panel" v-reveal="80">
        <div class="landing-story__copy">
          <span class="page-kicker">设计原则</span>
          <h2>蓝白科技风，强调秩序感与效率。</h2>
          <p>
            首页保留一点展示感，让用户快速理解平台；业务页则控制动画、收紧文案，让查询、录入、上传和分页成为真正的主角。
          </p>
        </div>

        <div class="landing-story__list">
          <article v-for="(item, index) in featureBlocks" :key="item.title" class="landing-note" v-reveal="140 + index * 60">
            <strong>{{ item.title }}</strong>
            <p>{{ item.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="landing-section">
      <div class="landing-roadmap surface-panel">
        <div class="landing-roadmap__aside" v-reveal="80">
          <span class="page-kicker">能力演进</span>
          <h2>先把核心流程做顺，再扩展更多内部工具。</h2>
        </div>

        <ol class="landing-roadmap__steps">
          <li v-for="(item, index) in roadmap" :key="item" class="landing-step" v-reveal="120 + index * 70">
            <span>{{ String(index + 1).padStart(2, '0') }}</span>
            <strong>{{ item }}</strong>
          </li>
        </ol>
      </div>
    </section>

    <section class="landing-section">
      <div class="landing-entries">
        <header class="landing-entries__header" v-reveal="60">
          <span class="page-kicker">可进入模块</span>
          <h2>从介绍页也能直接进入当前工具能力。</h2>
        </header>

        <div class="landing-entry-grid">
          <ToolEntryCard
            v-for="(entry, index) in workspaceEntries"
            :key="entry.id"
            :entry="entry"
            @select="openEntry"
            v-reveal="100 + index * 60"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.landing-page {
  display: grid;
  gap: 32px;
  width: min(1240px, calc(100vw - 40px));
  padding: 32px 0 48px;
  margin: 0 auto;
}

.landing-hero {
  display: grid;
  gap: 18px;
  min-height: 72vh;
  align-content: center;
  padding: clamp(24px, 6vw, 48px) 0;
}

.landing-hero h1 {
  max-width: 11em;
  margin: 0;
  font-size: clamp(42px, 7vw, 74px);
  line-height: 1.08;
}

.landing-hero p {
  max-width: 44rem;
  margin: 0;
  color: var(--text-secondary);
  font-size: 17px;
  line-height: 1.95;
}

.landing-hero__actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.landing-section {
  display: grid;
}

.landing-story,
.landing-roadmap {
  display: grid;
  gap: 28px;
  padding: clamp(24px, 4vw, 36px);
}

.landing-story {
  grid-template-columns: minmax(0, 1fr) minmax(320px, 0.95fr);
}

.landing-story__copy h2,
.landing-roadmap__aside h2,
.landing-entries__header h2 {
  margin: 12px 0 0;
  font-size: clamp(28px, 4vw, 42px);
  line-height: 1.2;
}

.landing-story__copy p,
.landing-roadmap__aside p {
  margin: 12px 0 0;
  color: var(--text-secondary);
  line-height: 1.85;
}

.landing-story__list {
  display: grid;
  gap: 16px;
}

.landing-note {
  display: grid;
  gap: 10px;
  padding: 22px;
  border: 1px solid var(--line-soft);
  border-radius: 22px;
  background: #fbfdff;
}

.landing-note strong {
  font-size: 18px;
}

.landing-note p {
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.75;
}

.landing-roadmap {
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  align-items: start;
}

.landing-roadmap__steps {
  display: grid;
  gap: 16px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.landing-step {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 20px;
  border-radius: 22px;
  background: #f7faff;
}

.landing-step span {
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border-radius: 14px;
  background: linear-gradient(180deg, #2f7cf7, #165dcb);
  color: #ffffff;
  font-weight: 700;
}

.landing-step strong {
  font-size: 18px;
}

.landing-entries {
  display: grid;
  gap: 20px;
}

.landing-entry-grid {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

@media (max-width: 1024px) {
  .landing-story,
  .landing-roadmap {
    grid-template-columns: 1fr;
  }

  .landing-entry-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .landing-page {
    width: min(100vw - 24px, 100vw - 24px);
    padding-top: 20px;
  }

  .landing-hero__actions :deep(.el-button) {
    flex: 1 1 100%;
  }
}
</style>
