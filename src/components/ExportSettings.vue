<script setup lang="ts">
import { useEditors } from '@/composables/useEditors'
import { MAX_PRECISION } from '@/utils/format'

const { settings, isEditing } = useEditors()
</script>

<template>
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
</template>

<style scoped>
fieldset {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  justify-content: center;
  padding: 0;
  border: none;
}
label {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--c-text-accent);
}
select {
  font: inherit;
  border: 1px solid var(--c-btn-border);
  border-radius: 8px;
  padding: 5px;
  background-color: var(--c-btn-bg);
  color: var(--c-text-accent);
}
</style>
