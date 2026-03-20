<script setup lang="ts">
const todoList = [
  '挂接制度文件和模板目录',
  '接入全文检索与分类筛选',
  '补充下载记录和访问日志',
]
</script>

<template>
  <div class="workspace-page">
    <header class="page-header">
      <div>
        <span class="page-kicker">占位业务模块</span>
        <h1 class="page-title">文档工具</h1>
        <p class="page-description">
          这是预留给后续内部文档管理能力的占位页，用于演示首页业务入口、登录守卫和工作台扩展方式。
        </p>
      </div>

      <div class="page-actions">
        <el-button>新增目录</el-button>
        <el-button type="primary">上传模板</el-button>
      </div>
    </header>

    <section class="summary-grid">
      <article class="summary-card surface-panel">
        <span class="summary-card__label">当前状态</span>
        <strong class="summary-card__value">模块占位</strong>
        <p class="summary-card__note">当前页面用于承接业务入口卡片和后续模块扩展。</p>
      </article>
      <article class="summary-card surface-panel">
        <span class="summary-card__label">建议下一步</span>
        <strong class="summary-card__value">先做目录与检索</strong>
        <p class="summary-card__note">优先保证资料可查找，再继续做审批或分享能力。</p>
      </article>
      <article class="summary-card surface-panel">
        <span class="summary-card__label">路由形态</span>
        <strong class="summary-card__value">已接入工作台</strong>
        <p class="summary-card__note">该模块已纳入统一布局、权限和首页入口配置。</p>
      </article>
    </section>

    <section class="section-shell surface-panel">
      <header class="panel-header">
        <div>
          <h2 class="panel-title">模块规划</h2>
          <p class="panel-description">保持页面克制，只展示当前占位模块需要的关键信息。</p>
        </div>
      </header>

      <div class="simple-list">
        <div v-for="item in todoList" :key="item" class="simple-list__item">
          <strong>{{ item }}</strong>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.simple-list {
  display: grid;
  gap: 14px;
}

.simple-list__item {
  padding: 18px 20px;
  border: 1px solid var(--line-soft);
  border-radius: 18px;
  background: #f8fbff;
}

.simple-list__item strong {
  font-size: 15px;
}
</style>
