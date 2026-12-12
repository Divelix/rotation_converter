import { expect, test } from 'bun:test'
import { createRotation } from '../src/composables/useRotation'
import { parseRotationHash, rotationLink } from '../src/utils/rotationLink'

test('rotation links keep the deployment path, query and full XYZW precision', () => {
  const model = createRotation()
  model.rotate(1, 'x')
  model.rotate(-1, 'y')
  const quat = model.quat.value
  const base = 'https://example.com/rotation_converter/?test=1'
  const link = rotationLink(base + '#old', quat)
  expect(link).toBe(base + '#v1=' + quat.join(','))
  const result = parseRotationHash(new URL(link).hash)
  if ('error' in result) throw new Error(result.error)
  result.quaternion.toArray().forEach((value, i) => expect(value).toBeCloseTo(quat[i], 14))
})

test('links use XYZW even for tiny components in scientific notation', () => {
  const result = parseRotationHash('#v1=0,-1e-12,0,1')
  if ('error' in result) throw new Error(result.error)
  expect(result.quaternion.toArray()).toEqual([0, -1e-12, 0, 1])
})

test('unsupported versions and malformed rotation links are rejected', () => {
  for (const hash of [
    '#v2=0,0,0,1',
    '#v1=',
    '#v1=0,0,1',
    '#v1=0,0,0,1,1',
    '#v1=0,0,0,0',
    '#v1=0,0,0,2',
    '#v1=0,0,0,1e999',
    '#v1=0,0,0,NaN',
    '#v1=0,0,0,1&extra',
    '#v1=[0,0,0,1]',
    '#v1=0,0,0,%ZZ',
    '#v1=0,,0,1',
  ]) {
    expect(parseRotationHash(hash)).toHaveProperty('error')
  }
})
