import { expect, test } from 'bun:test'
import { Line, Mesh, PerspectiveCamera, Vector3 } from 'three'
import { createFrames, createViewportResize } from '../src/composables/rotationScene'

test('fixed reference and rotating arms share the original camera-space convention', () => {
  const { fixed, rotating, dispose } = createFrames()
  const lines = fixed.children.filter((child) => child instanceof Line)
  const expected = [new Vector3(0, 0, 1), new Vector3(1, 0, 0), new Vector3(0, 1, 0)]
  for (const [i, arm] of rotating.children.entries()) {
    const tip = arm.localToWorld(new Vector3(0, 0.5, 0))
    expect(tip.distanceTo(expected[i])).toBeLessThan(1e-12)
  }
  rotating.rotation.z = Math.PI / 2
  const rotatedX = rotating.children[0].localToWorld(new Vector3(0, 0.5, 0))
  expect(rotatedX.distanceTo(expected[1])).toBeLessThan(1e-12)
  expect(lines).toHaveLength(3)
  for (const [i, line] of lines.entries()) {
    const tip = new Vector3().fromBufferAttribute(line.geometry.getAttribute('position'), 1)
    expect(line.localToWorld(tip).distanceTo(expected[i].multiplyScalar(2))).toBeLessThan(1e-12)
  }
  dispose()
})

test('frame teardown disposes each geometry and material', () => {
  const { fixed, dispose } = createFrames()
  let released = 0
  fixed.traverse((object) => {
    if (object instanceof Mesh || object instanceof Line) {
      object.geometry.addEventListener('dispose', () => released++)
      object.material.addEventListener('dispose', () => released++)
    }
  })
  dispose()
  expect(released).toBe(12)
})

test('viewport resizing synchronizes the drawing buffer and projection before rendering', () => {
  const camera = new PerspectiveCamera(45, 2)
  const buffers: number[][] = []
  const renderer = {
    setDrawingBufferSize: (...size: number[]) => {
      buffers.push(size)
    },
  }
  let renders = 0
  const resize = createViewportResize(renderer, camera, () => {
    expect(camera.aspect).toBe(1)
    expect(camera.projectionMatrix.elements[0]).toBe(camera.projectionMatrix.elements[5])
    renders++
  })
  resize(0, 0, 1)
  resize(296, 296, 2)
  resize(500, 500, 1)
  expect(buffers).toEqual([
    [296, 296, 2],
    [500, 500, 1],
  ])
  expect(renders).toBe(2)
})

test('fixed labels stay on visible rays through frame rotations, orbit and resizing', () => {
  const { projectLabels, rotating, dispose } = createFrames()
  const camera = new PerspectiveCamera(45, 1)
  camera.position.set(2, 2, 2)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  const labels = projectLabels(camera, 500, 500)
  expect(labels.map((label) => label.name)).toEqual(['X', 'Y', 'Z'])
  expect(labels[0].left).toBeLessThan(250)
  expect(labels[1].left).toBeGreaterThan(250)
  expect(labels[2].top).toBeCloseTo(18)
  rotating.rotation.set(1, 2, 3)
  expect(projectLabels(camera, 500, 500)).toEqual(labels)

  // Two reference axes now project to the same ray.
  camera.position.set(2, 0, -2)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  const [x, y, z] = projectLabels(camera, 296, 296)
  expect(x.top).toBeCloseTo(148)
  expect(y.top).toBeCloseTo(148)
  expect(Math.abs(x.left - y.left)).toBeGreaterThanOrEqual(26)
  for (const label of [x, y, z]) {
    expect(label.left).toBeWithin(13, 283)
    expect(label.top).toBeWithin(13, 283)
  }
  dispose()
})

test('end-on axes stay finite even when the viewport shrinks', () => {
  const { projectLabels, dispose } = createFrames()
  const camera = new PerspectiveCamera(45, 1)
  camera.position.set(0, 0, 3)
  camera.updateMatrixWorld()
  expect(projectLabels(camera, 36, 36)).toEqual([])
  for (const { left, top } of projectLabels(camera, 48, 48)) {
    expect(Number.isFinite(left) && Number.isFinite(top)).toBe(true)
  }
  dispose()
})
