<script setup lang="ts">
import { computed } from 'vue'
import { DISPLAY_PRECISION } from '@/const'

const props = defineProps<{ value: number }>()
const rounded = computed(() => Number(props.value.toFixed(DISPLAY_PRECISION)))
</script>

<template>
    <span :class="{ one: Math.abs(rounded) === 1 }">{{ rounded.toFixed(DISPLAY_PRECISION) }}</span>
</template>

<style scoped>
span {
    display: inline-block;
    min-width: 6ch;
    text-align: right;
    font-variant-numeric: tabular-nums;
}

.one {
    color: var(--c-text-accent);
}
</style>
