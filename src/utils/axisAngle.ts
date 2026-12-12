import { Quaternion, Vector3, type Vector3Tuple } from 'three'
import { fromRadians, toRadians, type AngleUnit } from './angles'
import { parseNumbers, unwrap, validationTolerance, type ParseResult } from './rotation'

type AxisAngle = [number, number, number, number]

export function quaternionToAxisAngle([x, y, z, w]: Readonly<AxisAngle>): AxisAngle {
  const length = Math.hypot(x, y, z)
  if (length === 0) return [1, 0, 0, 0]

  // At π, cos(π/2) is only approximately zero. Choose the first nonzero axis component positive.
  const halfTurn = Math.abs(w) <= Number.EPSILON
  const sign = Math.sign(halfTurn ? x || y || z : w)
  const angle = halfTurn ? Math.PI : 2 * Math.atan2(length, Math.abs(w))
  return [(sign * x) / length || 0, (sign * y) / length || 0, (sign * z) / length || 0, angle]
}

export function axisAngleToVector([x, y, z, angle]: AxisAngle): Vector3Tuple {
  return [x * angle, y * angle, z * angle]
}

export function axisAngleInUnit([x, y, z, angle]: AxisAngle, unit: AngleUnit): AxisAngle {
  return [x, y, z, fromRadians(angle, unit)]
}

export function parseAxisAngle(text: string, unit: AngleUnit = 'radians'): ParseResult {
  const values = parseNumbers(unwrap(text), 4)
  if (!values) return { error: 'Expected X, Y, Z and a finite angle' }
  const [x, y, z, angle] = values
  const length = Math.hypot(x, y, z)
  if (length === 0 && angle === 0) return { quaternion: new Quaternion() }
  if (Math.abs(length - 1) > validationTolerance) return { error: 'Axis must have unit length' }
  return {
    quaternion: new Quaternion().setFromAxisAngle(
      new Vector3(x, y, z).normalize(),
      toRadians(angle, unit)
    ),
  }
}

export function parseRotationVector(text: string): ParseResult {
  const values = parseNumbers(unwrap(text), 3)
  if (!values) return { error: 'Expected three finite rotation vector components' }
  const angle = Math.hypot(...values)
  if (!Number.isFinite(angle)) return { error: 'Rotation vector magnitude is too large' }
  if (angle === 0) return { quaternion: new Quaternion() }
  const [x, y, z] = values
  const axis = new Vector3(x / angle, y / angle, z / angle)
  return { quaternion: new Quaternion().setFromAxisAngle(axis, angle) }
}
