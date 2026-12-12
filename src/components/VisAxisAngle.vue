<script setup lang="ts">
import { computed, ref } from 'vue'
import AngleSettings from './AngleSettings.vue'
import type { AngleUnit } from '@/utils/angles'
import { useRotation } from '@/composables/useRotation'
import {
  axisAngleInUnit,
  axisAngleToVector,
  parseAxisAngle,
  parseRotationVector,
  quaternionToAxisAngle,
} from '@/utils/axisAngle'
import RotationEditor from './RotationEditor.vue'
import VectorValues from './VectorValues.vue'

const { quat } = useRotation()
const axisAngle = computed(() => quaternionToAxisAngle(quat.value))
const unit = ref<AngleUnit>('radians')
const displayed = computed(() => axisAngleInUnit(axisAngle.value, unit.value))
const vector = computed(() => axisAngleToVector(axisAngle.value))
</script>

<template>
  <RotationEditor
    title="Axis-angle"
    :data="{ kind: 'vector', values: displayed }"
    :parse="(text) => parseAxisAngle(text, unit)"
  >
    <template #settings><AngleSettings v-model="unit" /></template>
    <VectorValues :values="displayed" :labels="['X', 'Y', 'Z', 'θ']" />
  </RotationEditor>
  <RotationEditor
    title="Rotation vector"
    :data="{ kind: 'vector', values: vector }"
    :parse="parseRotationVector"
  >
    <VectorValues :values="vector" :labels="['X (rad)', 'Y (rad)', 'Z (rad)']" />
  </RotationEditor>
</template>
