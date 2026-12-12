<script setup lang="ts">
import { useDevicePixelRatio, useResizeObserver } from '@vueuse/core'
import { useRotation } from '@/composables/useRotation'
import { createRotationScene, type AxisLabel } from '@/composables/rotationScene'
import { useTheme } from '@/composables/useTheme'
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import Snap from './Snap.vue'

import { useShortcuts } from '@/composables/useShortcuts'
import { useEditors } from '@/composables/useEditors'

const { isEditing } = useEditors()
const { quat, rotate, adjustSnap } = useRotation()
const emit = defineEmits<{ reset: [] }>()
const isAlt = useShortcuts(() => emit('reset'))
defineExpose({ resetCamera })
const isDark = useTheme()
const canvas = ref<HTMLCanvasElement | null>(null)
const labels = ref<AxisLabel[]>([])
const unavailable = ref(false)
let scene: ReturnType<typeof createRotationScene> = null

const { pixelRatio } = useDevicePixelRatio()
function resize() {
  const element = canvas.value
  if (element) scene?.resize(element.clientWidth, element.clientHeight, pixelRatio.value)
}

// Both VueUse observers are scoped to this component.
useResizeObserver(canvas, resize)
watch(pixelRatio, resize)
watch(isDark, (dark) => scene?.setTheme(dark))
watch(quat, (value) => scene?.setOrientation(value))

function resetCamera() {
  scene?.resetCamera()
}

function handleScroll(event: WheelEvent) {
  if (isEditing.value || !event.deltaY) return
  event.preventDefault()
  const direction = event.deltaY > 0 ? -1 : 1
  if (isAlt.value || event.altKey) adjustSnap(direction)
  else rotate(direction)
}

onMounted(() => {
  if (!canvas.value) return
  scene = createRotationScene(canvas.value, (positions) => {
    labels.value = positions
  })
  if (!scene) {
    unavailable.value = true
    return
  }
  scene.setTheme(isDark.value)
  scene.setOrientation(quat.value)
  resize()
})

onBeforeUnmount(() => {
  scene?.dispose()
  scene = null
})
</script>

<template>
  <div class="container">
    <p v-if="unavailable" class="fallback" role="status">
      WebGL is unavailable. You can still edit and convert rotations.
    </p>
    <div v-else class="viewport">
      <canvas
        aria-label="Rotation preview"
        width="500"
        height="500"
        ref="canvas"
        @wheel="handleScroll"
      ></canvas>
      <span
        v-for="label in labels"
        :key="label.name"
        class="axis-label"
        :style="{
          left: label.left + 'px',
          top: label.top + 'px',
          borderColor: 'var(--c-' + label.name.toLowerCase() + ')',
        }"
        >{{ label.name }}</span
      >
    </div>
    <div class="snap">
      <Snap :is-alt="isAlt" />
    </div>
  </div>
</template>

<style scoped>
.viewport {
  overflow: clip;
  position: relative;
}

.axis-label {
  position: absolute;
  transform: translate(-50%, -50%);
  pointer-events: none;
  user-select: none;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: 2px solid;
  border-radius: 50%;
  font-size: 15px;
  font-weight: bold;
  color: var(--c-text-accent);
  background: var(--c-bg-tooltip);
}

.snap {
  flex-wrap: wrap;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5em;
  margin-top: 10px;
}

canvas {
  display: block;
}

.fallback {
  display: grid;
  place-items: center;
  text-align: center;
  padding: 2rem;
  background-color: var(--c-bg-accent);
}

.fallback,
canvas {
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  border-radius: var(--cont-border-radius);
}
</style>
