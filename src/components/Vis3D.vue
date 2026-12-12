<script setup lang="ts">
import { useRotation } from '@/composables/useRotation'
import { createRotationScene } from '@/composables/rotationScene'
import { onMounted, onBeforeUnmount, ref, inject, watch, type WritableComputedRef } from 'vue'
import Snap from './Snap.vue'

import { useShortcuts } from '@/composables/useShortcuts'
import { useEditors } from '@/composables/useEditors'

const { isEditing } = useEditors()
const { quat, rotate, adjustSnap } = useRotation()
const emit = defineEmits<{ reset: [] }>()
const isAlt = useShortcuts(() => emit('reset'))
defineExpose({ resetCamera })
const isDark: WritableComputedRef<boolean> = inject("isDark")!
const canvas = ref<HTMLCanvasElement | null>(null)
const unavailable = ref(false)
let scene: ReturnType<typeof createRotationScene> = null

watch(isDark, dark => scene?.setTheme(dark))
watch(quat, value => scene?.setOrientation(value))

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
  scene = createRotationScene(canvas.value)
  if (!scene) {
    unavailable.value = true
    return
  }
  scene.setTheme(isDark.value)
  scene.setOrientation(quat.value)
  scene.resize(canvas.value.clientWidth, canvas.value.clientHeight)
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
    <canvas aria-label="Rotation preview" v-else width="500" height="500" ref="canvas" @wheel="handleScroll"></canvas>
    <div class="snap">
      <Snap :is-alt="isAlt" />
    </div>
  </div>
</template>

<style scoped>
.container {
  position: relative;
}

.snap {
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  place-content: center;
  align-items: center;
  gap: 0.5em;
}

span {
  font-size: 20pt;
}

.coord {
  font-size: 30pt;
  width: 50px;
  height: 50px;
  margin: 10px;
}

.sign {
  font-size: 20pt;
  width: 30px;
  height: 30px;
  margin: 10px;
}

.x {
  color: var(--c-x)
}

.y {
  color: var(--c-y)
}

.z {
  color: var(--c-z)
}

.fallback {
  display: grid;
  place-items: center;
  text-align: center;
  padding: 2rem;
  background-color: var(--c-bg-accent);
}

.fallback, canvas {
  width: 500px;
  height: 500px;
  border-radius: var(--cont-border-radius);
}
</style>
