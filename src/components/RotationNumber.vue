<script setup lang="ts">
import { computed } from 'vue'
import { DISPLAY_PRECISION } from '@/const'

const props = defineProps<{ value: number }>()
const rounded = computed(() => Number(props.value.toFixed(DISPLAY_PRECISION)))
</script>

<template>
  <span>{{ rounded.toFixed(DISPLAY_PRECISION) }}</span>
</template>
<style scoped>
span {
  display: inline-block;
  font:
    500 clamp(13px, 4cqw, 18px)/1.6 ui-monospace,
    'SFMono-Regular',
    Consolas,
    monospace;
  font-variant-numeric: tabular-nums;
}
</style>
