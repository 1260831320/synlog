<script setup lang="ts">
const todoList = [
  '按分类维护制度文件与操作指引',
  '统一下载导入模板和示例文件',
  '记录资料更新时间与适用范围',
]
</script>

<template>
  <div class="workspace-page">
    <header class="page-header">
      <div>
        <span class="page-kicker">业务模块</span>
        <h1 class="page-title">资料中心</h1>
        <p class="page-description">
          集中查看制度文件、导入模板和操作指引，避免线下分散传递造成版本不一致。
        </p>
      </div>

      <div class="page-actions">
        <el-button>新增目录</el-button>
        <el-button type="primary">上传资料</el-button>
      </div>
    </header>

    <section class="summary-grid">
      <article class="summary-card surface-panel">
        <span class="summary-card__label">当前状态</span>
        <strong class="summary-card__value">资料入口已接入</strong>
        <p class="summary-card__note">当前页面已纳入统一导航、登录守卫和工作台布局。</p>
      </article>
      <article class="summary-card surface-panel">
        <span class="summary-card__label">重点内容</span>
        <strong class="summary-card__value">模板与制度文件</strong>
        <p class="summary-card__note">优先沉淀导入模板、业务说明和制度文件。</p>
      </article>
      <article class="summary-card surface-panel">
        <span class="summary-card__label">使用目标</span>
        <strong class="summary-card__value">统一版本口径</strong>
        <p class="summary-card__note">让操作人员从同一入口查看最新版资料。</p>
      </article>
    </section>

    <section class="section-shell surface-panel">
      <header class="panel-header">
        <div>
          <h2 class="panel-title">建设重点</h2>
          <p class="panel-description">当前先明确资料中心承担的实际用途。</p>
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
