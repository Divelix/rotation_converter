import type { QuaternionOrder } from './format'
import { Matrix3, Matrix4, Quaternion, type Matrix3Tuple, type Vector3Tuple } from 'three'

// Allow for rounding each component to five decimal places.
export const validationTolerance = 1e-4
const numericToken = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/

export function parseNumbers(text: string, count: 3): Vector3Tuple | null
export function parseNumbers(text: string, count: 4): [number, number, number, number] | null
export function parseNumbers(text: string, count: 9): Matrix3Tuple | null
export function parseNumbers(text: string, count: number): number[] | null {
  const tokens = text.trim().split(/\s*,\s*|\s+/)
  if (tokens.length !== count || !tokens.every((token) => numericToken.test(token))) return null
  const values = tokens.map(Number)
  return values.every(Number.isFinite) ? values : null
}

export function unwrap(text: string): string {
  const trimmed = text.trim()
  return trimmed.startsWith('[') && trimmed.endsWith(']') ? trimmed.slice(1, -1).trim() : trimmed
}

function parseRows(text: string): Matrix3Tuple | null {
  const body = unwrap(text)
  // Accept a flat list or three bracketed rows, with optional outer brackets.
  const groups = body.split(/\](?:\s*,\s*|\s+)\[/)
  if (groups.length === 1) return parseNumbers(body, 9)
  if (groups.length !== 3) return null
  if (body.startsWith('[') && body.endsWith(']')) {
    groups[0] = groups[0].slice(1)
    groups[2] = groups[2].slice(0, -1)
  }
  const [a, b, c] = groups.map((group) => parseNumbers(group, 3))
  return a && b && c ? [...a, ...b, ...c] : null
}

export function quaternionToRows(quaternion: Quaternion): Matrix3Tuple {
  const rotation = new Matrix4().makeRotationFromQuaternion(quaternion)
  const [a, b, c, d, e, f, g, h, i] = new Matrix3().setFromMatrix4(rotation).transpose().elements
  return [a, b, c, d, e, f, g, h, i]
}

export type ParseResult = { quaternion: Quaternion } | { error: string }

export function parseMatrix(text: string): ParseResult {
  const rows = parseRows(text)
  if (!rows) return { error: 'Expected nine finite matrix entries' }

  const matrix = new Matrix3().set(...rows)
  const product = matrix.clone().multiply(matrix.clone().transpose())
  const identity = new Matrix3()
  if (
    !product.elements.every(
      (entry, i) => Math.abs(entry - identity.elements[i]) <= validationTolerance
    )
  ) {
    return { error: 'Matrix must be orthonormal' }
  }
  if (Math.abs(matrix.determinant() - 1) > validationTolerance) {
    return { error: 'Rotation requires determinant +1. Reflections are invalid.' }
  }

  const rotation = new Matrix4().setFromMatrix3(matrix)
  return { quaternion: new Quaternion().setFromRotationMatrix(rotation).normalize() }
}

function quaternionEntries(text: string, order: QuaternionOrder) {
  const values = parseNumbers(unwrap(text), 4)
  if (!values || order === 'XYZW') return values
  const [w, x, y, z] = values
  return [x, y, z, w] as const
}

export function parseQuaternion(text: string, order: QuaternionOrder = 'XYZW'): ParseResult {
  const values = quaternionEntries(text, order)
  if (!values) return { error: 'Expected four finite quaternion entries' }

  const quaternion = new Quaternion(...values)
  if (Math.abs(quaternion.length() - 1) > validationTolerance) {
    return { error: 'Quaternion must have unit length' }
  }
  return { quaternion: quaternion.normalize() }
}

// Scale first so even very large and subnormal finite inputs have a safe norm.
export function normalizationPreview(text: string, order: QuaternionOrder = 'XYZW') {
  const values = quaternionEntries(text, order)
  if (!values || Math.abs(Math.hypot(...values) - 1) <= validationTolerance) return
  const scale = Math.max(...values.map(Math.abs))
  if (scale === 0) return
  return new Quaternion().fromArray(values.map((value) => value / scale)).normalize()
}
