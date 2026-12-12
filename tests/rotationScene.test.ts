import { expect, test } from 'bun:test'
import { Line, Mesh, PerspectiveCamera, Vector3 } from 'three'
import { createFrames, createViewportResize } from '../src/composables/rotationScene'

test('fixed reference and rotating arms share the original camera-space convention', () => {
    const { fixed, rotating, dispose } = createFrames()
    const lines = fixed.children.filter(child => child instanceof Line)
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
    fixed.traverse(object => {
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
    const renderer = { setDrawingBufferSize: (...size: number[]) => { buffers.push(size) } }
    let renders = 0
    const resize = createViewportResize(renderer, camera, () => {
        expect(camera.aspect).toBe(1)
        expect(camera.projectionMatrix.elements[0]).toBe(camera.projectionMatrix.elements[5])
        renders++
    })
    resize(0, 0, 1)
    resize(296, 296, 2)
    resize(500, 500, 1)
    expect(buffers).toEqual([[296, 296, 2], [500, 500, 1]])
    expect(renders).toBe(2)
})
