import { expect, test } from 'bun:test'
import { createRotation } from '../src/composables/useRotation'
import { createShortcuts } from '../src/composables/useShortcuts'

const key = (code: string) => ({
  code,
  ctrlKey: false,
  altKey: false,
  metaKey: false,
  shiftKey: false,
})

test('pass through browser shortcuts and unbound keys', () => {
  const rotation = createRotation()
  const shortcuts = createShortcuts(rotation, rotation.reset)
  rotation.rotate(1)
  const before = rotation.quat.value
  for (const code of ['KeyV', 'Tab', 'Enter']) expect(shortcuts.keydown(key(code))).toBe(false)
  for (const modifier of ['ctrlKey', 'metaKey', 'altKey']) {
    expect(shortcuts.keydown({ ...key('KeyC'), [modifier]: true })).toBe(false)
  }
  expect(rotation.quat.value).toBe(before)
  expect(shortcuts.keydown(key('KeyC'))).toBe(true)
  expect(rotation.quat.value).toEqual([0, 0, 0, 1])
})

test('temporary axes restore the previous selection across overlapping keys and blur', () => {
  const rotation = createRotation()
  const { keydown, keyup, blur, alt } = createShortcuts(rotation, rotation.reset)
  rotation.selectAxis('z')
  keydown(key('ShiftLeft'))
  expect(rotation.currAxis.value).toBe('y')
  keydown(key('ControlRight'))
  expect(rotation.currAxis.value).toBe('z')
  keyup(key('ControlRight'))
  expect(rotation.currAxis.value).toBe('y')
  keyup(key('ShiftLeft'))
  expect(rotation.currAxis.value).toBe('z')
  keydown(key('ShiftRight'))
  keydown(key('AltLeft'))
  expect(alt.value).toBe(true)
  blur()
  expect(alt.value).toBe(false)
  expect(rotation.currAxis.value).toBe('z')
})

test('history shortcuts handle undo and redo only when available', () => {
  const model = createRotation()
  const { keydown } = createShortcuts(model, model.reset)
  const undo = { ...key('KeyZ'), ctrlKey: true }
  expect(keydown(undo)).toBe(false)
  model.rotate(1)
  expect(keydown(undo)).toBe(true)
  expect(keydown({ ...key('KeyY'), ctrlKey: true })).toBe(true)
  expect(keydown({ ...key('KeyZ'), metaKey: true })).toBe(true)
  expect(keydown({ ...key('KeyZ'), metaKey: true, shiftKey: true })).toBe(true)
  expect(keydown({ ...undo, shiftKey: true })).toBe(false)
  expect(keydown({ ...undo, altKey: true })).toBe(false)
})
