<script setup lang="ts">
import { useRotation } from '@/composables/useRotation'
import { parseQuaternion, normalizationPreview } from '@/utils/rotation'
import { computed } from 'vue'
import { useEditors } from '@/composables/useEditors'
import { formatArray, orderedQuaternion } from '@/utils/format'
import RotationEditor from './RotationEditor.vue'
import RotationNumber from './RotationNumber.vue'

const { quat } = useRotation()
const { settings } = useEditors()
const values = computed(() => orderedQuaternion(quat.value, settings.order))
function normalize(text: string) {
  const preview = normalizationPreview(text, settings.order)
  return (
    preview &&
    formatArray(orderedQuaternion([preview.x, preview.y, preview.z, preview.w], settings.order))
  )
}
</script>

<template>
  <RotationEditor
    title="Quaternion"
    :data="{ kind: 'quaternion', values: quat }"
    :parse="(text) => parseQuaternion(text, settings.order)"
    :normalize="normalize"
  >
    <template #settings>
      <span
        >Input {{ settings.order }} · Copy
        {{ settings.format === 'eigen' ? 'WXYZ (Eigen)' : settings.order }}</span
      >
    </template>
    <div class="quat-grid">
      <div v-for="(axis, i) in settings.order.toLowerCase()" :key="axis" :class="axis">
        <div class="axis-value"><RotationNumber :value="values[i]" /></div>
        <div class="axis-label">{{ axis.toUpperCase() }}</div>
      </div>
    </div>
  </RotationEditor>
</template>

<style scoped>
.quat-grid {
  display: flex;
  user-select: none;
}

.axis-value {
  padding: 8px min(1vw, 8px);
  font-size: clamp(16px, 5vw, 26px);
}

.axis-label {
  border-radius: 0 0 50px 50px;
  text-align: center;
  padding: 10px;
  font-size: 14pt;
}

.x .axis-label {
  background-color: var(--c-bg-quat-x);
}

.y .axis-label {
  background-color: var(--c-bg-quat-y);
}

.z .axis-label {
  background-color: var(--c-bg-quat-z);
}

.w .axis-label {
  background-color: var(--c-bg-quat-w);
}
</style>
