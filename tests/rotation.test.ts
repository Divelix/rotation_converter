import { expect, test } from 'bun:test'
import { Quaternion, Vector3 } from 'three'
import { COPY_PRECISION } from '../src/const'
import { parseMatrix, parseQuaternion, quaternionToRows } from '../src/utils/rotation'

function accepted(result: ReturnType<typeof parseMatrix>) {
    if ('error' in result) throw new Error(result.error)
    return result.quaternion
}

const quarterTurn = new Quaternion(0, 0, Math.SQRT1_2, Math.SQRT1_2)

test('positive Z quarter turn exports rows in display order', () => {
    const expected = [0, -1, 0, 1, 0, 0, 0, 0, 1]
    quaternionToRows(quarterTurn).forEach((value, i) => {
        expect(value).toBeCloseTo(expected[i], 12)
    })
})

test('pasting matrix rows rotates +X to +Y', () => {
    const q = accepted(parseMatrix('[[0,-1,0],[1,0,0],[0,0,1]]'))
    expect(Math.abs(q.dot(quarterTurn))).toBeCloseTo(1, 12)
    const rotated = new Vector3(1, 0, 0).applyQuaternion(q)
    expect(rotated.distanceTo(new Vector3(0, 1, 0))).toBeLessThan(1e-12)
})

test('default Z step survives applying the five-decimal draft', () => {
    const step = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 6)
    const draft = quaternionToRows(step).map(value => value.toFixed(COPY_PRECISION)).join(' ')
    const q = accepted(parseMatrix(draft))
    expect(q.length()).toBeCloseTo(1, 14)
    expect(q.angleTo(step)).toBeLessThan(1e-5)
})

test('accepts signs, decimals and exponents and normalizes rounded XYZW', () => {
    const q = accepted(parseQuaternion('[+0., -0\n.70711 7.0711E-1]'))
    expect(q.length()).toBeCloseTo(1, 14)
    expect(Math.abs(q.dot(quarterTurn))).toBeCloseTo(1, 12)
})

test('rejects reflections, scaling and non-orthogonal unit rows', () => {
    expect(parseMatrix('-1 0 0 0 1 0 0 0 1')).toMatchObject({ error: expect.stringMatching(/reflection/i) })
    expect(parseMatrix('2 0 0 0 1 0 0 0 1')).toHaveProperty('error')
    expect(parseMatrix('1 0 0 .001 .9999995 0 0 0 1')).toHaveProperty('error')
})

test('invalid inputs do not prevent an immediate valid retry', () => {
    for (const text of ['1,2', '1e999', '0 0 0 0', '0 0 0 2', '0 0 0 1e999', '0 0 0 1e',
        '0 0 0 1 extra', '0,,0,0,1', '0-0 0 1', '[0 0 0 1', '0 0 0.0.1']) {
        expect(parseQuaternion(text)).toHaveProperty('error')
    }
    expect(accepted(parseQuaternion('0,0,0,1')).w).toBe(1)

    for (const text of ['1,2', '1e999 0 0 0 1 0 0 0 1', '1 0 0 0 1 0 0 0 1foo',
        '[[1,0],[0,0,1,0],[0,0,1]]', '1 0 0 0 1 0 0 0 1 0']) {
        expect(parseMatrix(text)).toHaveProperty('error')
    }
    expect(accepted(parseMatrix('[1 0 0]\n[0 1 0]\n[0 0 1]')).w).toBe(1)
})
