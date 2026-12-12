import { ref } from 'vue'
import { useEventListener } from '@vueuse/core'
import type { Axis } from '../types'
import { useRotation } from './useRotation'
import { useEditors } from './useEditors'

type Key = Pick<KeyboardEvent, 'code' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey'>
const temporary: Partial<Record<string, Axis>> = {
  ShiftLeft: 'y',
  ShiftRight: 'y',
  ControlLeft: 'z',
  ControlRight: 'z',
}

export function createShortcuts(rotation: ReturnType<typeof useRotation>, reset: () => void) {
  const { currAxis, selectAxis, adjustSnap, rotate, isLocal } = rotation
  const alt = ref(false)
  const held = new Map<string, Axis>()
  let previous: Axis

  function keydown(event: Key) {
    const { code } = event
    const axis = temporary[code]
    if (axis) {
      if (!held.size) previous = currAxis.value
      held.set(code, axis)
      selectAxis(axis)
      return false
    }
    if (code === 'AltLeft' || code === 'AltRight') alt.value = true
    if (event.altKey) return false
    if (event.ctrlKey || event.metaKey) {
      if (code === 'KeyZ') return event.shiftKey ? rotation.redo() : rotation.undo()
      if (event.ctrlKey && !event.shiftKey && code === 'KeyY') return rotation.redo()
      return false
    }
    switch (code) {
      case 'KeyC':
      case 'KeyR':
      case 'Space':
        reset()
        break
      case 'KeyX':
      case 'KeyS':
      case 'Digit1':
        selectAxis('x')
        break
      case 'KeyY':
      case 'KeyD':
      case 'Digit2':
        selectAxis('y')
        break
      case 'KeyZ':
      case 'KeyF':
      case 'Digit3':
        selectAxis('z')
        break
      case 'ArrowUp':
      case 'KeyK':
        return adjustSnap(1)
      case 'ArrowDown':
      case 'KeyJ':
        return adjustSnap(-1)
      case 'ArrowLeft':
      case 'KeyH':
        rotate(1)
        break
      case 'ArrowRight':
      case 'KeyL':
        rotate(-1)
        break
      case 'KeyA':
      case 'KeyG':
        isLocal.value = !isLocal.value
        break
      default:
        return false
    }
    return true
  }

  function keyup({ code }: Key) {
    if (code === 'AltLeft' || code === 'AltRight') alt.value = false
    if (held.delete(code)) selectAxis(Array.from(held.values()).pop() ?? previous)
  }

  function blur() {
    alt.value = false
    if (held.size) selectAxis(previous)
    held.clear()
  }

  return { keydown, keyup, blur, alt }
}

export function useShortcuts(reset: () => void) {
  const { isEditing } = useEditors()
  const { keydown, keyup, blur, alt } = createShortcuts(useRotation(), reset)
  useEventListener(window, 'keydown', (event) => {
    if (
      document.querySelector('dialog[open]') ||
      event.defaultPrevented ||
      isEditing.value ||
      event.isComposing
    )
      return
    const target = event.target
    if (target instanceof HTMLElement) {
      if (
        target.isContentEditable ||
        target.matches('textarea, select, input:not([type=checkbox])')
      )
        return
      if (event.code === 'Space' && target.closest('button, input, a, summary')) return
    }
    if (keydown(event)) event.preventDefault()
  })
  useEventListener(window, 'keyup', keyup)
  useEventListener(window, 'blur', blur)
  return alt
}
