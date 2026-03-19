<script setup lang="ts">
import { computed } from 'vue'

type TagType = 'danger' | 'info' | 'primary' | 'success' | 'warning'

interface StatusOption {
  value: string
  label: string
  type: TagType
}

const props = defineProps<{
  value: string
  options: StatusOption[]
}>()

const currentOption = computed(() => {
  return props.options.find((option) => option.value === props.value)
})

const tone = computed(() => currentOption.value?.type ?? 'info')
</script>

<template>
  <span class="status-pill" :class="`status-pill--${tone}`">
    {{ currentOption?.label ?? value }}
  </span>
</template>

<style scoped>
.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 30px;
  padding: 0 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.status-pill::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: currentColor;
  opacity: 0.9;
}

.status-pill--primary {
  border-color: rgba(141, 192, 255, 0.18);
  background: rgba(141, 192, 255, 0.12);
  color: #d4e7ff;
}

.status-pill--success {
  border-color: rgba(137, 224, 196, 0.18);
  background: rgba(137, 224, 196, 0.12);
  color: #c8f7e8;
}

.status-pill--warning {
  border-color: rgba(242, 190, 125, 0.18);
  background: rgba(242, 190, 125, 0.12);
  color: #ffe0b2;
}

.status-pill--danger {
  border-color: rgba(255, 156, 171, 0.18);
  background: rgba(255, 156, 171, 0.12);
  color: #ffd3db;
}

.status-pill--info {
  border-color: rgba(184, 196, 219, 0.14);
  background: rgba(184, 196, 219, 0.08);
  color: #e4ecff;
}
</style>
