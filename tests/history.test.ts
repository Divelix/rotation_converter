import { expect, test } from 'bun:test'
import { Quaternion } from 'three'
import { createRotation, HISTORY_LIMIT } from '../src/composables/useRotation'

test('undo and redo mixed local and global steps, edits and reset without changing settings', () => {
  const model = createRotation()
  const states = [model.quat.value]
  model.rotate(1, 'x')
  states.push(model.quat.value)
  model.isLocal.value = false
  model.rotate(-1, 'y')
  states.push(model.quat.value)
  const edit = new Quaternion(0, 0, 1, 0)
  model.applyRotation(edit)
  states.push(model.quat.value)
  edit.identity()
  model.reset()
  states.push(model.quat.value)
  model.adjustSnap(1)
  model.selectAxis('z')
  for (const snapshot of states.slice(0, -1).reverse()) {
    expect(model.undo()).toBe(true)
    expect(model.quat.value).toEqual(snapshot)
    expect(Object.isFrozen(snapshot)).toBe(true)
  }
  expect(model.undo()).toBe(false)
  expect(model.isLocal.value).toBe(false)
  expect(model.currAxis.value).toBe('z')
  expect(model.snapDenom.value).toBe(5)
  for (const snapshot of states.slice(1)) {
    expect(model.redo()).toBe(true)
    expect(model.quat.value).toEqual(snapshot)
  }
  expect(model.redo()).toBe(false)
})

test('equivalent signs and repeated resets preserve redo, new commands branch', () => {
  const model = createRotation()
  model.rotate(1, 'y')
  model.undo()
  model.applyRotation(new Quaternion(0, 0, 0, -1))
  model.reset()
  expect(model.canUndo.value).toBe(false)
  expect(model.canRedo.value).toBe(true)
  model.applyRotation(new Quaternion(1e-12, 0, 0, 1))
  expect(model.canUndo.value).toBe(true)
  expect(model.canRedo.value).toBe(false)
})

test('history retains only the most recent commands and uses the initial link as baseline', () => {
  const model = createRotation()
  model.initializeRotation(new Quaternion(0, 1, 0, 0))
  expect(model.canUndo.value).toBe(false)
  model.rotate(1)
  const earliest = model.quat.value
  for (let i = 0; i < HISTORY_LIMIT; i++) model.rotate(1)
  for (let i = 0; i < HISTORY_LIMIT; i++) expect(model.undo()).toBe(true)
  expect(model.quat.value).toEqual(earliest)
  expect(model.canUndo.value).toBe(false)
})
