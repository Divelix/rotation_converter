<script setup lang="ts">
import RotationNumber from './RotationNumber.vue'

defineProps<{ values: readonly number[]; labels: readonly string[] }>()
</script>

<template>
  <div class="values">
    <div v-for="(label, i) in labels" :key="label">
      <RotationNumber :value="values[i]" />
      <div>{{ label }}</div>
    </div>
  </div>
</template>

<style scoped>
.values {
  display: flex;
  gap: 0.4em;
  font-size: clamp(16px, 5vw, 24px);
  text-align: center;
}

.values > div > div {
  color: var(--c-text-accent);
  font-size: 1rem;
}
</style>
