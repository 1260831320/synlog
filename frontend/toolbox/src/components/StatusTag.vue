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
  min-height: 28px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.status-pill--primary {
  border-color: rgba(47, 124, 247, 0.14);
  background: rgba(47, 124, 247, 0.1);
  color: #165dcb;
}

.status-pill--success {
  border-color: rgba(31, 157, 103, 0.14);
  background: rgba(31, 157, 103, 0.1);
  color: #1f9d67;
}

.status-pill--warning {
  border-color: rgba(217, 131, 36, 0.14);
  background: rgba(217, 131, 36, 0.1);
  color: #b76e1f;
}

.status-pill--danger {
  border-color: rgba(208, 76, 95, 0.14);
  background: rgba(208, 76, 95, 0.1);
  color: #c23a4e;
}

.status-pill--info {
  border-color: rgba(74, 100, 129, 0.14);
  background: rgba(74, 100, 129, 0.1);
  color: #4a6481;
}
</style>
