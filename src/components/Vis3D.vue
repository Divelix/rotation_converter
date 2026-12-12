<script setup lang="ts">
import { useRotation } from '@/composables/useRotation'
import { BufferGeometry, CylinderGeometry, Group, Line, LineBasicMaterial, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three'
import { onMounted, ref, inject, watch, type ShallowRef, computed, type WritableComputedRef } from 'vue'
import { OrbitControls } from 'three/examples/jsm/Addons.js';
import Snap from './Snap.vue'

// Constants
const [W, H] = [500, 500]
const CAM_POS = new Vector3(2, 2, 2)
const CAM_LOOKAT = new Vector3(0, 0, 0)
const AXIS_LEN = 2
const CYL_RADIUS = 0.05
const CYL_LENGTH = 1
const CYL_RESOLUTION = 10
const DARK_COLOR = 0x222222
const LIGHT_COLOR = 0xd8d8d8

// Reactive stuff
const isEdit: ShallowRef<Boolean> = inject("isEdit")!
const isAlt: ShallowRef<Boolean> = inject("isAlt")!
const { isLocal, quat, rotate, selectAxis, adjustSnap } = useRotation()
const emit = defineEmits<{ reset: [] }>()
defineExpose({ resetCamera })
const isDark: WritableComputedRef<Boolean> = inject("isDark")!
const canvasBgColor = computed(() => isDark.value ? DARK_COLOR : LIGHT_COLOR)
const canvas = ref<HTMLCanvasElement | null>(null)

// Variables
let controls: OrbitControls
let renderer: WebGLRenderer

// Watchers
watch(isDark, () => {
  renderer.setClearColor(canvasBgColor.value)
})

function resetCamera() {
  camera.position.x = CAM_POS.x
  camera.position.y = CAM_POS.y
  camera.position.z = CAM_POS.z
  camera.lookAt(CAM_LOOKAT)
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
      renderer.setSize(300, 300)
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

// Setup scene
const scene = new Scene()
const staticFrame = new Group() // static frame
const rotFrame = new Group() // rotational frame
staticFrame.rotation.x = -Math.PI / 2
staticFrame.rotation.z = -Math.PI / 2
staticFrame.add(rotFrame)

watch(quat, value => {
  rotFrame.quaternion.fromArray(value)
}, { immediate: true })

const camera = new PerspectiveCamera(
  45,
  W / H,
  0.1,
  1000
)
resetCamera()
scene.add(camera)

// Axes
const xLine = new Line(
  new BufferGeometry().setFromPoints([
    new Vector3(0, 0, 0),
    new Vector3(AXIS_LEN, 0, 0),
  ]),
  new LineBasicMaterial({ color: 0xff0000 })
)

const yLine = new Line(
  new BufferGeometry().setFromPoints([
    new Vector3(0, 0, 0),
    new Vector3(0, 2, 0),
  ]),
  new LineBasicMaterial({ color: 0x00ff00 })
)

const zLine = new Line(
  new BufferGeometry().setFromPoints([
    new Vector3(0, 0, 0),
    new Vector3(0, 0, 2),
  ]),
  new LineBasicMaterial({ color: 0x0000ff })
)
staticFrame.add(xLine, yLine, zLine)
scene.add(staticFrame)

// Frame
const xCyl = new Mesh(
  new CylinderGeometry(CYL_RADIUS, CYL_RADIUS, CYL_LENGTH, CYL_RESOLUTION),
  new MeshBasicMaterial({ color: 0xff0000 })
)
xCyl.rotation.z = Math.PI / 2
xCyl.position.x = CYL_LENGTH / 2

const yCyl = new Mesh(
  new CylinderGeometry(CYL_RADIUS, CYL_RADIUS, CYL_LENGTH, CYL_RESOLUTION),
  new MeshBasicMaterial({ color: 0x00ff00 })
)
yCyl.rotation.x = 0
yCyl.position.y = CYL_LENGTH / 2

const zCyl = new Mesh(
  new CylinderGeometry(CYL_RADIUS, CYL_RADIUS, CYL_LENGTH, CYL_RESOLUTION),
  new MeshBasicMaterial({ color: 0x0000ff })
)
zCyl.rotation.x = Math.PI / 2
zCyl.position.z = CYL_LENGTH / 2
rotFrame.add(xCyl, yCyl, zCyl)

const loop = () => {
  renderer.render(scene, camera)
  requestAnimationFrame(loop)
}

onMounted(() => {
  renderer = new WebGLRenderer({
    canvas: canvas.value as unknown as HTMLCanvasElement,
    antialias: true,
  })
  renderer.setClearColor(canvasBgColor.value)
  // renderer.setSize(W, H)
  renderer.render(scene, camera)
  controls = new OrbitControls(camera, renderer.domElement)
  controls.enablePan = false
  controls.enableZoom = false
  canvas.value?.addEventListener('wheel', handleScroll)
  window.addEventListener("keydown", onKeydown)
  window.addEventListener("keyup", onKeyup)
  window.addEventListener("blur", handleBlur)
  loop()
})
</script>

<template>
  <div class="container">
    <canvas width="500" height="500" ref="canvas"></canvas>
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

canvas {
  width: 500px;
  height: 500px;
  border-radius: var(--cont-border-radius);
}
</style>
