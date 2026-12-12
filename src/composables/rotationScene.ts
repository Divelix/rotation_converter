import {
  BufferGeometry,
  CylinderGeometry,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export type AxisLabel = { name: string; left: number; top: number }

export function createFrames() {
  const fixed = new Group()
  const rotating = new Group()
  fixed.rotation.set(-Math.PI / 2, 0, -Math.PI / 2)
  fixed.add(rotating)

  const axes = [
    { name: 'X', direction: new Vector3(1, 0, 0), color: 0xef4444 },
    { name: 'Y', direction: new Vector3(0, 1, 0), color: 0x16a34a },
    { name: 'Z', direction: new Vector3(0, 0, 1), color: 0x3b82f6 },
  ]
  const up = new Vector3(0, 1, 0)
  for (const { direction, color } of axes) {
    const points = [new Vector3(), direction.clone().multiplyScalar(2)]
    fixed.add(
      new Line(new BufferGeometry().setFromPoints(points), new LineBasicMaterial({ color }))
    )

    const arm = new Mesh(new CylinderGeometry(0.05, 0.05, 1, 10), new MeshBasicMaterial({ color }))
    arm.position.copy(direction).multiplyScalar(0.5)
    arm.quaternion.setFromUnitVectors(up, direction)
    rotating.add(arm)
  }

  function dispose() {
    fixed.traverse((object) => {
      if (object instanceof Mesh || object instanceof Line) {
        object.geometry.dispose()
        object.material.dispose()
      }
    })
  }

  function projectLabels(camera: PerspectiveCamera, width: number, height: number) {
    const labels: AxisLabel[] = []
    if (width <= 36 || height <= 36) return labels
    const cx = width / 2
    const cy = height / 2
    for (const { name, direction } of axes) {
      const tip = fixed.localToWorld(direction.clone().multiplyScalar(2)).project(camera)
      const dx = tip.x * cx
      const dy = -tip.y * cy
      // The camera targets the origin. Clip along each axis so its label stays on the line.
      const scale = 1 / Math.max(1, Math.abs(dx) / (cx - 18), Math.abs(dy) / (cy - 18))
      const label = { name, left: cx + dx * scale, top: cy + dy * scale }
      // When two axes project onto the same ray, move the second label toward the origin.
      const neighbor = labels.find(
        ({ left, top }) => Math.hypot(left - label.left, top - label.top) < 30
      )
      if (neighbor && (dx || dy)) {
        const radius = Math.max(0, Math.hypot(neighbor.left - cx, neighbor.top - cy) - 30)
        const shift = scale - radius / Math.hypot(dx, dy)
        label.left -= dx * shift
        label.top -= dy * shift
      }
      labels.push(label)
    }
    return labels
  }

  return { fixed, rotating, dispose, projectLabels }
}

export function createViewportResize(
  renderer: Pick<WebGLRenderer, 'setDrawingBufferSize'>,
  camera: PerspectiveCamera,
  requestRender: () => void
) {
  return (width: number, height: number, pixelRatio: number) => {
    if (width <= 0 || height <= 0) return
    renderer.setDrawingBufferSize(width, height, pixelRatio)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    requestRender()
  }
}

export function createRotationScene(
  canvas: HTMLCanvasElement,
  setLabels: (labels: AxisLabel[]) => void
) {
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  } catch {
    return null
  }

  const scene = new Scene()
  const frames = createFrames()
  scene.add(frames.fixed)
  const camera = new PerspectiveCamera(45, 1, 0.1, 1000)
  camera.position.set(2, 2, 2)
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.enableZoom = false

  let pending: number | undefined
  function requestRender() {
    if (pending !== undefined) return
    pending = requestAnimationFrame(() => {
      pending = undefined
      renderer.render(scene, camera)
      setLabels(frames.projectLabels(camera, canvas.clientWidth, canvas.clientHeight))
    })
  }

  const resize = createViewportResize(renderer, camera, requestRender)
  controls.addEventListener('change', requestRender)
  requestRender()

  function setOrientation(quat: readonly [number, number, number, number]) {
    frames.rotating.quaternion.set(...quat)
    requestRender()
  }

  function setTheme(dark: boolean) {
    renderer.setClearColor(dark ? 0x0f1117 : 0xf5f7fa, 0)
    requestRender()
  }

  function dispose() {
    controls.removeEventListener('change', requestRender)
    controls.dispose()
    if (pending !== undefined) cancelAnimationFrame(pending)
    frames.dispose()
    renderer.dispose()
  }

  return { setOrientation, setTheme, resize, resetCamera: () => controls.reset(), dispose }
}
