import { expect, test } from 'bun:test'
import { createRotation } from '../src/composables/useRotation'
import { createShortcuts } from '../src/composables/useShortcuts'

test('custom steps use degrees or radians and keep the previous fraction', () => {
  const model = createRotation()
  model.adjustSnap(1)
  model.snapMode.value = 'custom'
  expect(model.setCustomStep(15, 'degrees')).toBe(true)
  expect(model.snapSize.value).toBeCloseTo(Math.PI / 12, 14)
  expect(model.adjustSnap(-1)).toBe(false)
  expect(model.snapDenom.value).toBe(5)
  model.snapMode.value = 'fraction'
  expect(model.snapSize.value).toBe(Math.PI / 5)
  model.snapMode.value = 'custom'
  expect(model.snapSize.value).toBeCloseTo(Math.PI / 12, 14)
  expect(model.quat.value).toEqual([0, 0, 0, 1])
  model.rotate(1, 'z')
  const shortcuts = createShortcuts(model, model.reset)
  const key = { code: 'KeyH', ctrlKey: false, metaKey: false, altKey: false, shiftKey: false }
  expect(shortcuts.keydown({ ...key, code: 'KeyK' })).toBe(false)
  expect(shortcuts.keydown(key)).toBe(true)
  expect(model.quat.value[2]).toBeCloseTo(Math.sin(Math.PI / 12), 14)
  model.setCustomStep(Math.PI / 6, 'radians')
  model.rotate(-1)
  expect(model.quat.value[2]).toBeCloseTo(0, 14)
})

test('custom steps accept up to one turn and reject invalid values without changing the step', () => {
  const model = createRotation()
  model.snapMode.value = 'custom'
  for (const unit of ['degrees', 'radians'] as const) {
    const limit = unit === 'degrees' ? 360 : 2 * Math.PI
    expect(model.setCustomStep(limit, unit)).toBe(true)
    for (const value of [0, -15, NaN, Infinity, -Infinity, limit + 0.01]) {
      expect(model.setCustomStep(value, unit)).toBe(false)
      expect(model.snapSize.value).toBe(2 * Math.PI)
    }
  }
})
