import { test, expect } from 'bun:test'
import { defaultSettings, formatArray, orderedQuaternion, serialize } from '../src/utils/format'
import {
  parseMatrix,
  parseQuaternion,
  normalizationPreview,
  quaternionToRows,
} from '../src/utils/rotation'

const matrix = { kind: 'matrix', values: [0, -1, 0, 1, 0, 0, 0, 0, 1] } as const
const quat = { kind: 'quaternion', values: [0.1, 0.2, 0.3, Math.sqrt(0.86)] } as const

test('plain and JSON preserve rows and round-trip both quaternion orders', () => {
  expect(serialize(quat)).toBe('[0.10000, 0.20000, 0.30000, 0.92736]')
  for (const format of ['array', 'json'] as const) {
    for (const order of ['XYZW', 'WXYZ'] as const) {
      const options = { ...defaultSettings, format, order }
      const rows = serialize(matrix, options)
      expect(JSON.parse(rows)).toEqual([
        [0, -1, 0],
        [1, 0, 0],
        [0, 0, 1],
      ])
      expect(parseMatrix(rows)).toHaveProperty('quaternion')
      const text = serialize(quat, options)
      const result = parseQuaternion(text, order)
      if ('error' in result) throw new Error(result.error)
      result.quaternion
        .toArray()
        .forEach((value, i) => expect(value).toBeCloseTo(quat.values[i], 5))
    }
  }
})

test('NumPy preserves the selected order and Eigen enforces scalar first', () => {
  const options = { ...defaultSettings, precision: 2, format: 'numpy', order: 'WXYZ' } as const
  expect(serialize(quat, options)).toBe('np.array([0.93, 0.10, 0.20, 0.30])')
  expect(serialize(matrix, options)).toBe(
    'np.array([\n  [0.00, -1.00, 0.00],\n  [1.00, 0.00, 0.00],\n  [0.00, 0.00, 1.00]\n])'
  )
  const eigen = { ...defaultSettings, precision: 2, format: 'eigen' } as const
  expect(serialize(matrix, eigen)).toBe(
    '(Eigen::Matrix3d() << 0.00, -1.00, 0.00, 1.00, 0.00, 0.00, 0.00, 0.00, 1.00).finished()'
  )
  expect(serialize(quat, eigen)).toBe('Eigen::Quaterniond(0.93, 0.10, 0.20, 0.30)')
  expect(serialize(quat, { ...eigen, order: 'WXYZ' })).toBe(serialize(quat, eigen))
  expect(serialize({ kind: 'vector', values: [1, 2, 3, 4] }, eigen)).toBe(
    'Eigen::Vector4d(1.00, 2.00, 3.00, 4.00)'
  )
})

test('WXYZ normalization previews use the same order as the draft', () => {
  const preview = normalizationPreview('4 1 2 3', 'WXYZ')
  if (!preview) throw new Error('Missing preview')
  const normalized = orderedQuaternion(preview.toArray(), 'WXYZ')
  normalized.forEach((value, i) => expect(value).toBeCloseTo([4, 1, 2, 3][i] / Math.sqrt(30), 14))
})

test('precision is bounded without modifying source values', () => {
  const before = serialize(quat)
  expect(serialize(quat, { ...defaultSettings, precision: -100 })).toBe('[0, 0, 0, 1]')
  expect(serialize(quat, { ...defaultSettings, precision: 150 })).toStartWith('[0.100000000000000,')
  expect(serialize(quat)).toBe(before)
})

test('rounded zero is unsigned across formats and preview without losing small negative values', () => {
  const preview = normalizationPreview('0 0 2 2')
  if (!preview) throw new Error('Missing preview')
  const rows = quaternionToRows(preview.normalize())
  expect(serialize({ kind: 'matrix', values: rows })).toBe(serialize(matrix))
  expect(formatArray([-0.000004, -0.000006])).toBe('[0.00000, -0.00001]')

  for (const format of ['array', 'json', 'numpy', 'eigen'] as const) {
    for (const precision of [0, 5, 15]) {
      const options = { ...defaultSettings, format, precision }
      const step = 10 ** -precision
      const vector = serialize({ kind: 'vector', values: [-step / 4, -step, 0] }, options)
      expect(vector).toBe(serialize({ kind: 'vector', values: [0, -step, 0] }, options))
      expect(vector).toContain((-step).toFixed(precision))
    }
  }
})
