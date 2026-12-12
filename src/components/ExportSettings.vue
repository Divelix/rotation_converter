<script setup lang="ts">
import { SlidersHorizontal, ChevronDown } from 'lucide-vue-next'
import { useEditors } from '@/composables/useEditors'
import { MAX_PRECISION } from '@/utils/format'

const { settings, isEditing } = useEditors()
</script>

<template>
  <details class="panel">
    <summary>
      <SlidersHorizontal />Copy settings<span>{{ settings.precision }} decimals</span
      ><ChevronDown />
    </summary>
    <fieldset :disabled="isEditing" aria-label="Export settings">
      <label
        >Copy format
        <select v-model="settings.format">
          <option value="array">Plain array</option>
          <option value="json">JSON</option>
          <option value="numpy">NumPy</option>
          <option value="eigen">C++ Eigen</option>
        </select>
      </label>
      <label
        >Decimals
        <select v-model="settings.precision">
          <option v-for="i in MAX_PRECISION + 1" :key="i" :value="i - 1">{{ i - 1 }}</option>
        </select>
      </label>
      <label
        >Quaternion order
        <select v-model="settings.order">
          <option>XYZW</option>
          <option>WXYZ</option>
        </select>
      </label>
    </fieldset>
  </details>
</template>

<style scoped>
summary {
  width: 100%;
  padding: 0 16px;
  min-height: 50px;
  color: var(--ink);
  border-radius: 16px;
}
summary span {
  margin-left: auto;
  color: var(--muted);
  font-size: 12px;
  font-weight: 400;
}
details[open] svg:last-child {
  transform: rotate(180deg);
}
fieldset {
  padding: 10px 16px 16px;
  display: grid;
  gap: 8px;
}
label {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
select {
  width: 44%;
}
</style>
