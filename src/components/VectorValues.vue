<script setup lang="ts">
import RotationNumber from './RotationNumber.vue'

defineProps<{ values: readonly number[]; labels: readonly string[] }>()
</script>

<template>
  <div class="values">
    <div v-for="(label, i) in labels" :key="label">
      <div :class="label[0].toLowerCase()">{{ label }}</div>
      <RotationNumber :value="values[i]" />
    </div>
  </div>
</template>
<style scoped>
.values {
  display: flex;
  justify-content: space-around;
  text-align: center;
  padding: 6px 0;
  background: var(--page);
  border-radius: 10px;
}
.values > div {
  flex: 1;
}
.values > div > div {
  font-size: 12px;
  font-weight: 650;
  margin-bottom: 3px;
  color: var(--muted);
}
.values > div > .x {
  color: var(--c-x);
}
.values > div > .y {
  color: var(--c-y);
}
.values > div > .z {
  color: var(--c-z);
}
</style>
