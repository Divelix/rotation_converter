<script setup lang="ts">
import { computed, ref } from 'vue'
import type { EulerOrder } from 'three'
import { useRotation } from '@/composables/useRotation'
import type { AngleUnit } from '@/utils/angles'
import { parseEuler, quaternionToEuler } from '@/utils/euler'
import { formatArray } from '@/utils/format'
import AngleSettings from './AngleSettings.vue'
import RotationEditor from './RotationEditor.vue'
import VectorValues from './VectorValues.vue'

const { quat } = useRotation()
const order = ref<EulerOrder>('XYZ')
const unit = ref<AngleUnit>('radians')
const angles = computed(() => quaternionToEuler(quat.value, order.value, unit.value))
</script>

<template>
  <RotationEditor
    title="Euler angles"
    :text="formatArray(angles)"
    :parse="(text) => parseEuler(text, order, unit)"
  >
    <template #settings><AngleSettings v-model="unit" v-model:order="order" /></template>
    <VectorValues :values="angles" :labels="['X', 'Y', 'Z']" />
  </RotationEditor>
</template>
