<script setup lang="ts">
import { useRotation } from '@/composables/useRotation'
import { createRotationScene } from '@/composables/rotationScene'
import { onMounted, onBeforeUnmount, ref, inject, watch, type ShallowRef, type WritableComputedRef } from 'vue'
import Snap from './Snap.vue'

const isEdit: ShallowRef<Boolean> = inject("isEdit")!
const isAlt: ShallowRef<Boolean> = inject("isAlt")!
const { isLocal, quat, rotate, selectAxis, adjustSnap } = useRotation()
const emit = defineEmits<{ reset: [] }>()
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
  if (isEdit.value) return
  event.preventDefault()
  const direction = event.deltaY > 0 ? -1 : 1
  if (isAlt.value) adjustSnap(direction)
  else rotate(direction)
}

function handleBlur() {
  isAlt.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (isEdit.value) {
    return
  }
  event.preventDefault()
  switch (event.code) {
    case "AltLeft":
      isAlt.value = true
      break
    case "KeyC":
    case "KeyR":
    case "Space":
      emit('reset')
      break
    case "KeyX":
    case "KeyS":
    case "Digit1":
      selectAxis('x')
      break
    case "KeyY":
    case "KeyD":
    case "Digit2":
      selectAxis('y')
      break
    case "KeyZ":
    case "KeyF":
    case "Digit3":
      selectAxis('z')
      break
    case "ArrowUp":
    case "KeyK":
      adjustSnap(1)
      break
    case "ArrowDown":
    case "KeyJ":
      adjustSnap(-1)
      break
    case "ArrowLeft":
    case "KeyH":
      rotate(1)
      break
    case "ArrowRight":
    case "KeyL":
      rotate(-1)
      break
    case "KeyA":
    case "KeyG":
      isLocal.value = !isLocal.value
      break
    case "ShiftLeft":
      selectAxis('y')
      break
    case "ControlLeft":
      selectAxis('z')
      break
    case "KeyV":
      scene?.resize(300, 300)
      break
  }
}

function onKeyup(event: KeyboardEvent) {
  event.preventDefault()
  switch (event.code) {
    case "AltLeft":
      isAlt.value = false
      break
    case "ShiftLeft":
      selectAxis('x')
      break
    case "ControlLeft":
      selectAxis('x')
      break
  }
}

onMounted(() => {
  window.addEventListener("keydown", onKeydown)
  window.addEventListener("keyup", onKeyup)
  window.addEventListener("blur", handleBlur)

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
  window.removeEventListener("keydown", onKeydown)
  window.removeEventListener("keyup", onKeyup)
  window.removeEventListener("blur", handleBlur)
  scene?.dispose()
  scene = null
})
</script>

<template>
  <div class="container">
    <p v-if="unavailable" class="fallback" role="status">
      WebGL is unavailable. You can still edit and convert rotations.
    </p>
    <canvas v-else width="500" height="500" ref="canvas" @wheel="handleScroll"></canvas>
    <div class="snap">
      <Snap />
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
