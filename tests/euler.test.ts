import { expect, test } from 'bun:test'
import { Quaternion, Vector3 } from 'three'
import { eulerOrders, parseEuler, quaternionToEuler } from '../src/utils/euler'
import { axisAngleInUnit, parseAxisAngle } from '../src/utils/axisAngle'
import type { ParseResult } from '../src/utils/rotation'

function valid(result: ParseResult) {
  if ('error' in result) throw new Error(result.error)
  return result.quaternion
}

for (const order of eulerOrders) {
  test(`${order} composes intrinsic rotations and preserves orientation across units`, () => {
    const expected = new Quaternion()
    for (const axis of order) {
      const i = 'XYZ'.indexOf(axis)
      const direction = new Vector3().setComponent(i, 1)
      expected.multiply(new Quaternion().setFromAxisAngle(direction, [0.2, -0.5, 0.7][i]))
    }
    const input = valid(parseEuler('[0.2,-0.5,0.7]', order, 'radians'))
    expect(Math.abs(input.dot(expected))).toBeCloseTo(1, 14)
    const degrees = quaternionToEuler(input.toArray(), order, 'degrees')
    expect(degrees[1]).toBeCloseTo(-90 / Math.PI, 12)
    const output = valid(parseEuler(degrees.join(' '), order, 'degrees'))
    expect(Math.abs(input.dot(output))).toBeCloseTo(1, 14)
  })

  test(`${order} round-trips equivalent triples at and near gimbal lock`, () => {
    for (const angle of [90, -90, 89.999, -89.999]) {
      const triple = [33, 47, -58]
      triple['XYZ'.indexOf(order[1])] = angle
      const input = valid(parseEuler(triple.join(','), order, 'degrees'))
      const angles = quaternionToEuler(input.toArray(), order, 'radians')
      const output = valid(parseEuler(angles.join(' '), order, 'radians'))
      expect(input.angleTo(output)).toBeLessThan(4e-5)
    }
  })
}
test('Euler rejects malformed or non-finite angles', () => {
  for (const text of ['1,2', '1e999,0,0', '1 foo 3']) {
    expect(parseEuler(text, 'XYZ', 'degrees')).toHaveProperty('error')
  }
})
test('axis-angle units change only the angle', () => {
  expect(axisAngleInUnit([0, 1, 0, Math.PI / 2], 'degrees')).toEqual([0, 1, 0, 90])
  const degrees = valid(parseAxisAngle('0 1 0 90', 'degrees'))
  const radians = valid(parseAxisAngle('0 1 0 ' + Math.PI / 2))
  expect(degrees.equals(radians)).toBe(true)
})
