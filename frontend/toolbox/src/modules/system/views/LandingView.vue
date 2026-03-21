<script setup lang="ts">
import { useRouter } from 'vue-router'

import PortalTopBar from '@/modules/system/components/PortalTopBar.vue'
import ToolEntryCard from '@/modules/system/components/ToolEntryCard.vue'
import { workspaceEntries } from '@/modules/system/toolbox'
import type { ToolboxEntry } from '@/modules/system/toolbox'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const featureBlocks = [
  {
    title: '库存台账集中维护',
    description: '支持按业务日期、出入库单位、设备名称和差价方向查询，并在列表中直接维护记录。',
  },
  {
    title: 'Excel 导入全程留痕',
    description: '文件上传后生成任务，持续展示解析、校验、入库结果和失败原因。',
  },
  {
    title: '资料与手册统一入口',
    description: '制度文件、导入模板和操作指引集中查阅，减少口径不一致。',
  },
]

const roadmap = [
  '登录并进入工作台',
  '查询或维护库存台账',
  '上传 Excel 并跟踪导入任务',
  '查阅资料中心与使用手册',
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
    <PortalTopBar />

    <section class="landing-hero" v-reveal>
      <span class="page-kicker">业务说明</span>
      <h1>围绕台账维护、Excel 导入和资料查阅组织工作入口。</h1>
      <p>
        当前公开页面只保留业务说明和手册入口，登录后进入工作台处理具体业务，减少无关展示内容对操作路径的干扰。
      </p>

      <div class="landing-hero__actions">
        <el-button type="primary" @click="router.push('/')">返回首页</el-button>
        <el-button @click="router.push('/manual')">查看手册</el-button>
      </div>
    </section>

    <section class="landing-section">
      <div class="landing-story surface-panel" v-reveal="80">
        <div class="landing-story__copy">
          <span class="page-kicker">当前能力</span>
          <h2>先把日常高频动作收拢到一个入口。</h2>
          <p>
            当前版本围绕库存台账和导入任务展开，资料中心用于集中查看模板、制度文件和操作说明，保证日常处理路径清晰直接。
          </p>
        </div>

        <div class="landing-story__list">
          <article
            v-for="(item, index) in featureBlocks"
            :key="item.title"
            class="landing-note"
            v-reveal="140 + index * 60"
          >
            <strong>{{ item.title }}</strong>
            <p>{{ item.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="landing-section">
      <div class="landing-roadmap surface-panel">
        <div class="landing-roadmap__aside" v-reveal="80">
          <span class="page-kicker">使用路径</span>
          <h2>从登录、处理到查阅，路径尽量保持直接。</h2>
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
          <h2>需要处理业务时可直接进入对应模块。</h2>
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
  padding: 16px 0 48px;
  margin: 0 auto;
}

.landing-hero {
  display: grid;
  gap: 18px;
  min-height: 64vh;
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
    padding-top: 12px;
  }

  .landing-hero__actions :deep(.el-button) {
    flex: 1 1 100%;
  }
}
</style>
