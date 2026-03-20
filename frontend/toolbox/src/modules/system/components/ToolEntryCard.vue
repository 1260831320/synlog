<script setup lang="ts">
import { computed } from 'vue'

import type { ToolboxEntry } from '@/modules/system/toolbox'

const props = defineProps<{
  entry: ToolboxEntry
  compact?: boolean
}>()

const emit = defineEmits<{
  select: [entry: ToolboxEntry]
}>()

const accessLabel = computed(() => (props.entry.requiresAuth ? '登录后可用' : '公开访问'))
</script>

<template>
  <button type="button" class="tool-entry-card" :class="{ 'tool-entry-card--compact': compact }" @click="emit('select', entry)">
    <div class="tool-entry-card__head">
      <span class="tool-entry-card__mark">{{ entry.shortLabel }}</span>
      <span class="tool-entry-card__badge">{{ entry.badge }}</span>
    </div>

    <div class="tool-entry-card__body">
      <h3>{{ entry.title }}</h3>
      <p>{{ entry.description }}</p>
    </div>

    <div class="tool-entry-card__foot">
      <strong>{{ entry.hint }}</strong>
      <span>{{ accessLabel }}</span>
    </div>
  </button>
</template>

<style scoped>
.tool-entry-card {
  display: grid;
  gap: 20px;
  width: 100%;
  padding: 22px;
  border: 1px solid var(--line-soft);
  border-radius: 22px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.98), rgba(242, 248, 255, 0.94));
  color: var(--text-primary);
  text-align: left;
  cursor: pointer;
  transition:
    border-color var(--transition-base),
    box-shadow var(--transition-base),
    transform var(--transition-base);
}

.tool-entry-card:hover {
  transform: translateY(-2px);
  border-color: rgba(65, 125, 229, 0.24);
  box-shadow: 0 18px 34px rgba(26, 72, 140, 0.12);
}

.tool-entry-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.tool-entry-card__mark {
  display: grid;
  width: 44px;
  height: 44px;
  place-items: center;
  border-radius: 16px;
  background: linear-gradient(180deg, #2f7cf7, #165dcb);
  color: #ffffff;
  font-size: 18px;
  font-weight: 700;
}

.tool-entry-card__badge {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  background: #edf4ff;
  color: var(--primary-strong);
  font-size: 12px;
  font-weight: 600;
}

.tool-entry-card__body {
  display: grid;
  gap: 8px;
}

.tool-entry-card__body h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
}

.tool-entry-card__body p {
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.75;
}

.tool-entry-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: var(--text-tertiary);
  font-size: 13px;
}

.tool-entry-card__foot strong {
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 600;
}

.tool-entry-card--compact {
  gap: 16px;
  padding: 18px;
}

.tool-entry-card--compact .tool-entry-card__mark {
  width: 40px;
  height: 40px;
  border-radius: 14px;
  font-size: 16px;
}

@media (max-width: 720px) {
  .tool-entry-card__foot {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
