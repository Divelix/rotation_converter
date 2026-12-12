import { expect, test } from 'bun:test'
import { createRotation } from '../src/composables/useRotation'
import { parseMatrix, parseQuaternion } from '../src/utils/rotation'

test('local and global quarter turns multiply in opposite orders', () => {
    for (const local of [true, false]) {
        const model = createRotation()
        model.isLocal.value = local
        for (let i = 0; i < 4; i++) model.adjustSnap(1)
        model.rotate(1, 'x')
        model.rotate(1, 'y')
        const expected = [0.5, 0.5, local ? 0.5 : -0.5, 0.5]
        model.quat.value.forEach((value, i) => expect(value).toBeCloseTo(expected[i], 12))
    }
})

test('repeated steps, inverse and reset require no renderer', () => {
    const model = createRotation()
    model.selectAxis('z')
    for (let i = 0; i < 1000; i++) model.rotate(1)
    expect(Math.hypot(...model.quat.value)).toBeCloseTo(1, 14)
    for (let i = 0; i < 997; i++) model.rotate(-1)
    expect(model.rotMat.value[3]).toBeCloseTo(1, 12)
    model.reset()
    expect(model.quat.value).toEqual([0, 0, 0, 1])
})

test('snap denominator stays in range', () => {
    const model = createRotation()
    for (let i = 0; i < 120; i++) model.adjustSnap(-1)
    expect(model.snapDenom.value).toBe(100)
    for (let i = 0; i < 120; i++) model.adjustSnap(1)
    expect(model.snapDenom.value).toBe(1)
})

test('applied orientations are isolated from parser objects and other instances', () => {
    const model = createRotation()
    const other = createRotation()
    for (const result of [parseMatrix('-1 0 0 0 -1 0 0 0 1'), parseQuaternion('0 0 1 0')]) {
        if ('error' in result) throw new Error(result.error)
        model.applyRotation(result.quaternion)
        result.quaternion.identity()
        expect(model.quat.value).toEqual([0, 0, 1, 0])
        expect(model.rotMat.value[0]).toBe(-1)
        expect(other.rotMat.value[0]).toBe(1)
    }
})
