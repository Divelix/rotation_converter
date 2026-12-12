<script setup lang="ts">
import { useRotation } from '@/composables/useRotation'
import { parseQuaternion, normalizationPreview } from '@/utils/rotation'
import { computed } from 'vue'
import { useEditors } from '@/composables/useEditors'
import { formatArray, orderedQuaternion } from '@/utils/format'
import RotationEditor from './RotationEditor.vue'
import VectorValues from './VectorValues.vue'

const { quat } = useRotation()
const { settings, isEditing } = useEditors()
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
      <div class="order">
        <select v-model="settings.order" aria-label="Quaternion order" :disabled="isEditing">
          <option>XYZW</option>
          <option>WXYZ</option>
        </select>
        <small v-if="settings.format === 'eigen'">Eigen copies WXYZ</small>
      </div>
    </template>
    <VectorValues :labels="settings.order.split('')" :values="values" />
  </RotationEditor>
</template>
<style scoped>
.order {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--muted);
}
</style>
