import { expect, test } from 'bun:test'
import { Quaternion, Vector3 } from 'three'
import { COPY_PRECISION } from '../src/const'
import { parseMatrix, parseQuaternion, quaternionToRows } from '../src/utils/rotation'

function accepted(result: ReturnType<typeof parseMatrix>) {
    if ('error' in result) throw new Error(result.error)
    return result.quaternion
}

const exactDotTolerance = 1e-14
const roundedDotTolerance = 1e-10

function expectOrientation(actual: Quaternion, expected: Quaternion, tolerance: number) {
    expect(actual.length()).toBeCloseTo(1, 14)
    const dot = actual.clone().normalize().dot(expected.clone().normalize())
    expect(Math.abs(1 - Math.abs(dot))).toBeLessThan(tolerance)
}

const s = Math.SQRT1_2
const quarterTurn = new Quaternion(0, 0, s, s)
const fixtures = [
    { name: 'identity', q: new Quaternion(), rows: [1, 0, 0, 0, 1, 0, 0, 0, 1] },
    { name: '+90° X', q: new Quaternion(s, 0, 0, s), rows: [1, 0, 0, 0, 0, -1, 0, 1, 0] },
    { name: '-90° X', q: new Quaternion(-s, 0, 0, s), rows: [1, 0, 0, 0, 0, 1, 0, -1, 0] },
    { name: '+90° Y', q: new Quaternion(0, s, 0, s), rows: [0, 0, 1, 0, 1, 0, -1, 0, 0] },
    { name: '-90° Y', q: new Quaternion(0, -s, 0, s), rows: [0, 0, -1, 0, 1, 0, 1, 0, 0] },
    { name: '+90° Z', q: quarterTurn, rows: [0, -1, 0, 1, 0, 0, 0, 0, 1] },
    { name: '-90° Z', q: new Quaternion(0, 0, -s, s), rows: [0, 1, 0, -1, 0, 0, 0, 0, 1] },
    { name: '180° Y', q: new Quaternion(0, 1, 0, 0), rows: [-1, 0, 0, 0, 1, 0, 0, 0, -1] },
    {
        name: 'mixed axis (1, 2, 3)',
        q: new Quaternion(1, 2, 3, 4).normalize(),
        rows: [4, -20, 22, 28, 10, 4, -10, 20, 20].map(value => value / 30),
    },
]

for (const { name, q, rows } of fixtures) {
    test(`${name} converts in both directions for either quaternion sign`, () => {
        expectOrientation(accepted(parseMatrix(rows.join(' '))), q, exactDotTolerance)
        for (const sign of [1, -1]) {
            const xyzw = q.toArray().map(value => sign * value)
            const parsed = accepted(parseQuaternion(xyzw.join(' ')))
            expectOrientation(parsed, q, exactDotTolerance)
            const matrix = quaternionToRows(parsed)
            expect(matrix).toHaveLength(9)
            matrix.forEach((value, i) => expect(value).toBeCloseTo(rows[i], 12))
        }
    })
}

test('quaternion length allows deviations up to 1e-4 on either side', () => {
    for (const length of [0.9999, 1.0001]) {
        expectOrientation(accepted(parseQuaternion(`0 0 0 ${length}`)), new Quaternion(), exactDotTolerance)
    }
    for (const length of [0.999899, 1.000101]) {
        expect(parseQuaternion(`0 0 0 ${length}`)).toHaveProperty('error')
    }
})

test('row dot products allow absolute errors up to 1e-4', () => {
    for (const sign of [1, -1]) {
        accepted(parseMatrix(`1 0 0 ${sign * 0.0001} 1 0 0 0 1`))
        expect(parseMatrix(`1 0 0 ${sign * 0.000101} 1 0 0 0 1`)).toHaveProperty('error')
    }
})

test('determinant must be within 1e-4 of one even when row checks pass', () => {
    // Uniform scaling gives squared row lengths k² and determinant k³.
    const scaled = (k: number) => parseMatrix(`${k} 0 0 0 ${k} 0 0 0 ${k}`)
    for (const sign of [1, -1]) {
        accepted(scaled(1 + sign * 0.000033))
        expect(scaled(1 + sign * 0.000034)).toHaveProperty('error')
    }
})

for (const axis of [new Vector3(3, -1, 2), new Vector3(1, 4, -2), new Vector3(-2, 3, 5)]) {
    test(`five-decimal matrix and XYZW copies round-trip around (${axis.toArray()})`, () => {
        expect(COPY_PRECISION).toBe(5)
        const fixed = (value: number) => value.toFixed(COPY_PRECISION)
        const unit = axis.clone().normalize()
        for (let step = 0; step < 72; step++) {
            const q = new Quaternion().setFromAxisAngle(unit, step * Math.PI / 36)
            const entries = quaternionToRows(q).map(fixed)
            const rows = [0, 3, 6].map(i => `  [${entries.slice(i, i + 3).join(', ')}]`)
            const matrix = `[\n${rows.join(',\n')}\n]`
            const xyzw = `[\n  ${q.toArray().map(fixed).join(',\n  ')}\n]`
            expectOrientation(accepted(parseMatrix(matrix)), q, roundedDotTolerance)
            expectOrientation(accepted(parseQuaternion(xyzw)), q, roundedDotTolerance)
        }
    })
}

test('pasting matrix rows rotates +X to +Y', () => {
    const q = accepted(parseMatrix('[[0,-1,0],[1,0,0],[0,0,1]]'))
    expectOrientation(q, quarterTurn, exactDotTolerance)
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
    expectOrientation(q, quarterTurn, exactDotTolerance)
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
