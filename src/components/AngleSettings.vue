<script setup lang="ts">
import type { EulerOrder } from 'three'
import { useEditors } from '@/composables/useEditors'
import type { AngleUnit } from '@/utils/angles'
import { eulerOrders } from '@/utils/euler'

const unit = defineModel<AngleUnit>({ required: true })
const order = defineModel<EulerOrder>('order')
const { isEditing } = useEditors()
</script>

<template>
  <div class="settings">
    <label v-if="order">
      Order
      <select v-model="order" :disabled="isEditing" aria-label="Euler order">
        <option v-for="name in eulerOrders" :key="name">{{ name }}</option>
      </select>
    </label>
    <label>
      Units
      <select
        v-model="unit"
        :disabled="isEditing"
        :aria-label="order ? 'Euler units' : 'Axis-angle units'"
      >
        <option value="radians">Radians</option>
        <option value="degrees">Degrees</option>
      </select>
    </label>
  </div>
</template>

<style scoped>
.settings {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75em;
  justify-content: center;
}
select {
  color: var(--c-text-accent);
  background: var(--c-btn-bg);
  border: 1px solid var(--c-btn-border);
  border-radius: 6px;
  padding: 0.3em;
  font: inherit;
}
</style>
