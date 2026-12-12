import type { Matrix3Tuple, Vector3Tuple } from 'three'
import { COPY_PRECISION } from '../const'

type Four = readonly [number, number, number, number]
export type QuaternionOrder = 'XYZW' | 'WXYZ'
export type ExportSettings = {
  format: 'array' | 'json' | 'numpy' | 'eigen'
  precision: number
  order: QuaternionOrder
}

export const defaultSettings: Readonly<ExportSettings> = {
  format: 'array',
  precision: COPY_PRECISION,
  order: 'XYZW',
}

export type Representation =
  | { kind: 'matrix'; values: Readonly<Matrix3Tuple> }
  | { kind: 'quaternion'; values: Four }
  | { kind: 'vector'; values: Readonly<Vector3Tuple> | Four }

export function orderedQuaternion([x, y, z, w]: Four, order: QuaternionOrder): Four {
  return order === 'WXYZ' ? [w, x, y, z] : [x, y, z, w]
}

function formatNumber(value: number, digits: number) {
  const rounded = value.toFixed(digits)
  return rounded.startsWith('-') && Number(rounded) === 0 ? rounded.slice(1) : rounded
}

export function formatArray(values: readonly number[]) {
  return '[' + values.map((value) => formatNumber(value, COPY_PRECISION)).join(', ') + ']'
}

export const MAX_PRECISION = 15

export function serialize(
  data: Representation,
  { format, precision, order }: ExportSettings = defaultSettings
) {
  const digits = Number.isFinite(precision)
    ? Math.min(MAX_PRECISION, Math.max(0, Math.trunc(precision)))
    : COPY_PRECISION
  const values =
    data.kind === 'quaternion'
      ? orderedQuaternion(data.values, format === 'eigen' ? 'WXYZ' : order)
      : data.values
  const entries = values.map((value) => formatNumber(value, digits))
  if (format === 'eigen') {
    const args = entries.join(', ')
    if (data.kind === 'matrix') return '(Eigen::Matrix3d() << ' + args + ').finished()'
    const type = data.kind === 'quaternion' ? 'Quaterniond' : 'Vector' + entries.length + 'd'
    return 'Eigen::' + type + '(' + args + ')'
  }
  const rows = data.kind === 'matrix' ? [0, 3, 6].map((i) => entries.slice(i, i + 3)) : null
  const array = rows
    ? '[\n  ' + rows.map((row) => '[' + row.join(', ') + ']').join(',\n  ') + '\n]'
    : '[' + entries.join(', ') + ']'
  if (format === 'numpy') return 'np.array(' + array + ')'
  if (format === 'json') return array.replace(/\s/g, '')
  return array
}
