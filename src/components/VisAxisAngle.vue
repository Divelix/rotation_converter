<script setup lang="ts">
import { computed } from 'vue'
import { useRotation } from '@/composables/useRotation'
import {
  axisAngleToVector,
  parseAxisAngle,
  parseRotationVector,
  quaternionToAxisAngle,
} from '@/utils/axisAngle'
import { formatArray } from '@/utils/format'
import RotationEditor from './RotationEditor.vue'
import VectorValues from './VectorValues.vue'

const { quat } = useRotation()
const axisAngle = computed(() => quaternionToAxisAngle(quat.value))
const vector = computed(() => axisAngleToVector(axisAngle.value))
</script>

<template>
  <RotationEditor title="Axis-angle" :text="formatArray(axisAngle)" :parse="parseAxisAngle">
    <VectorValues :values="axisAngle" :labels="['X', 'Y', 'Z', 'θ (rad)']" />
  </RotationEditor>
  <RotationEditor title="Rotation vector" :text="formatArray(vector)" :parse="parseRotationVector">
    <VectorValues :values="vector" :labels="['X (rad)', 'Y (rad)', 'Z (rad)']" />
  </RotationEditor>
</template>
