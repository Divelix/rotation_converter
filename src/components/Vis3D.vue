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
const { isLocal, quat, rotate, adjustSnap } = useRotation()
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
    <div class="controls">
      <fieldset aria-label="Rotation frame" :disabled="isEditing">
        <button :aria-pressed="!isLocal" @click="isLocal = false">Global</button>
        <button :aria-pressed="isLocal" @click="isLocal = true">Local</button>
      </fieldset>
      <div class="snap">
        <Snap :is-alt="isAlt" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.viewport {
  overflow: clip;
  background:
    radial-gradient(var(--dots) 0.9px, transparent 1px) center/18px 18px,
    var(--page);
  border-radius: 12px;
  cursor: grab;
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
  color: var(--ink);
  background: var(--panel);
}

.viewport:active {
  cursor: grabbing;
}
.controls,
.snap,
fieldset {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.controls {
  margin: 14px 0;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}
fieldset {
  background: var(--page);
  border-radius: 9px;
  gap: 0;
  padding: 2px;
}
button {
  padding: 0 10px;
  font-size: 13px;
}
button[aria-pressed='true'] {
  background: var(--panel);
  box-shadow: 0 1px 4px #0f172a24;
  color: var(--accent);
}
.snap {
  flex-wrap: wrap;
}
.fallback,
canvas {
  display: block;
  width: 100%;
  height: clamp(290px, 48vh, 440px);
}
.fallback {
  display: grid;
  place-items: center;
  text-align: center;
}
@media (max-width: 919px) {
  .fallback,
  canvas {
    height: clamp(220px, 32svh, 340px);
  }
  .controls {
    margin: 8px 0;
  }
}
@container (max-width:410px) {
  button {
    padding: 0 6px;
  }
  .controls {
    justify-content: space-between;
    gap: 4px;
  }
}
@container (max-width:319px) {
  .controls {
    justify-content: center;
  }
}
</style>
