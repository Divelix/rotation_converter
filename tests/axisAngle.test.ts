import { expect, test } from 'bun:test'
import { Quaternion, Vector3 } from 'three'
import {
  axisAngleToVector,
  parseAxisAngle,
  parseRotationVector,
  quaternionToAxisAngle,
} from '../src/utils/axisAngle'
import { formatArray } from '../src/utils/format'
import type { ParseResult } from '../src/utils/rotation'

function read(result: ParseResult) {
  if ('error' in result) throw new Error(result.error)
  return result.quaternion
}

test('identity uses +X, including zero vectors and zero axis at zero angle', () => {
  for (const q of [
    read(parseAxisAngle('0 0 0 0')),
    read(parseRotationVector('[0,0,0]')),
    new Quaternion(0, 0, 0, -1),
  ]) {
    const values = quaternionToAxisAngle(q.toArray())
    expect(values).toEqual([1, 0, 0, 0])
    expect(axisAngleToVector(values)).toEqual([0, 0, 0])
  }
})

test('tiny rotations retain their direction and magnitude when w rounds to 1', () => {
  const q = read(parseRotationVector('0 -1e-12 0'))
  expect(q.w).toBe(1)
  expect(quaternionToAxisAngle(q.toArray())).toEqual([0, -1, 0, 1e-12])
})

test('quarter turns about Z rotate X to signed Y', () => {
  for (const sign of [-1, 1]) {
    const angle = (sign * Math.PI) / 2
    for (const result of [parseAxisAngle('0 0 1 ' + angle), parseRotationVector('0 0 ' + angle)]) {
      const q = read(result)
      expect(new Vector3(1, 0, 0).applyQuaternion(q).y).toBeCloseTo(sign, 14)
      expect(quaternionToAxisAngle(q.toArray())).toEqual([0, 0, sign, Math.PI / 2])
    }
  }
})

test('half turns choose a positive first nonzero axis component', () => {
  expect(quaternionToAxisAngle([0, -1, 0, 0])).toEqual([0, 1, 0, Math.PI])
  expect(quaternionToAxisAngle([0, 1, 0, -0])).toEqual([0, 1, 0, Math.PI])
  const q = read(parseRotationVector('0 0 -' + Math.PI))
  expect(quaternionToAxisAngle(q.toArray())).toEqual([0, 0, 1, Math.PI])
})

test('mixed-axis rotations preserve orientation after copying either representation', () => {
  for (const angle of [0.1, Math.PI, 4, 6]) {
    const q = new Quaternion().setFromAxisAngle(new Vector3(1, -2, 3).normalize(), angle)
    const axisAngle = quaternionToAxisAngle(q.toArray())
    expect(quaternionToAxisAngle([-q.x, -q.y, -q.z, -q.w])).toEqual(axisAngle)
    const vector = axisAngleToVector(axisAngle)
    for (const result of [
      parseAxisAngle(formatArray(axisAngle)),
      parseRotationVector(formatArray(vector)),
    ]) {
      expect(read(result).angleTo(q)).toBeLessThan(3e-5)
    }
  }
})

test('reject invalid axes, malformed drafts and overflowing vector lengths', () => {
  for (const draft of ['0 0 0 1', '2 0 0 1', '1 0 0 NaN', '1 0 0'])
    expect(parseAxisAngle(draft)).toHaveProperty('error')
  for (const draft of ['0 1e999 0', '0 0', '1.7e308 1.7e308 0'])
    expect(parseRotationVector(draft)).toHaveProperty('error')
})
