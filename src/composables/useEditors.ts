import { computed, inject, reactive, shallowRef, type InjectionKey } from 'vue'

import { defaultSettings } from '../utils/format'

export function createEditors() {
  const settings = reactive({ ...defaultSettings })
  const active = shallowRef<symbol>()
  const isEditing = computed(() => active.value !== undefined)
  const toast = shallowRef<{ id: number; message: string; error: boolean; copied?: string }>()
  let timer: ReturnType<typeof setTimeout> | undefined
  let revision = 0

  function clear() {
    revision++
    clearTimeout(timer)
    toast.value = undefined
  }

  function notify(message: string, error = false, copied?: string) {
    clear()
    toast.value = { id: revision, message, error, copied }
    timer = setTimeout(clear, 2500)
  }

  async function copy(text: string, label: string) {
    clear()
    const request = revision
    try {
      await navigator.clipboard.writeText(text)
      if (request === revision) notify(`Copied ${label} to clipboard`, false, label)
    } catch {
      if (request === revision) notify('Could not copy. Check clipboard access.', true)
    }
  }

  return { settings, active, isEditing, toast, notify, clear, copy }
}

export const editorsKey: InjectionKey<ReturnType<typeof createEditors>> = Symbol('editors')

export function useEditors() {
  const editors = inject(editorsKey)
  if (!editors) throw new Error('Missing editor provider')
  return editors
}
