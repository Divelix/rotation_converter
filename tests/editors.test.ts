import { expect, test } from 'bun:test'
import { createEditors } from '../src/composables/useEditors'
import { normalizationPreview, parseQuaternion } from '../src/utils/rotation'
import { formatArray } from '../src/utils/format'

test('normalization is opt-in and handles extreme finite components', () => {
    for (const draft of ['0 0 2 2', '0 0 1e308 1e308', '0 0 5e-324 5e-324']) {
        expect(parseQuaternion(draft)).toHaveProperty('error')
        const preview = normalizationPreview(draft)
        if (!preview) throw new Error('Expected normalization preview')
        expect(preview.z).toBeCloseTo(Math.SQRT1_2, 12)
        expect(parseQuaternion(formatArray(preview.toArray()))).toHaveProperty('quaternion')
    }
    for (const draft of ['0 0 0 0', '1e999 0 0 1', '0 0 0 1', '1,2']) {
        expect(normalizationPreview(draft)).toBeUndefined()
    }
})

test('clipboard feedback waits for writes and ignores late completions', async () => {
    const editors = createEditors()
    const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    let finish = () => {}
    const clipboard = { writeText: () => new Promise<void>(resolve => { finish = resolve }) }
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: clipboard })
    try {
        const pending = editors.copy('test', 'matrix')
        expect(editors.toast.value).toBeUndefined()
        editors.clear()
        finish()
        await pending
        expect(editors.toast.value).toBeUndefined()
        const success = editors.copy('test', 'matrix')
        finish()
        await success
        expect(editors.toast.value?.error).toBe(false)
        clipboard.writeText = () => Promise.reject(new Error('Denied'))
        await editors.copy('test', 'matrix')
        expect(editors.toast.value?.error).toBe(true)
    } finally {
        editors.clear()
        if (original) Object.defineProperty(navigator, 'clipboard', original)
        else Reflect.deleteProperty(navigator, 'clipboard')
    }
})
