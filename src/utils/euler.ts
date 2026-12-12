import { Euler, Quaternion, type EulerOrder, type Vector3Tuple } from 'three'
import { fromRadians, toRadians, type AngleUnit } from './angles'
import { parseNumbers, unwrap, type ParseResult } from './rotation'

export const eulerOrders: readonly EulerOrder[] = ['XYZ', 'XZY', 'YXZ', 'YZX', 'ZXY', 'ZYX']

// Components always refer to X, Y, Z. The order only specifies how those turns compose.
export function quaternionToEuler(
  quat: readonly [number, number, number, number],
  order: EulerOrder,
  unit: AngleUnit
): Vector3Tuple {
  const { x, y, z } = new Euler().setFromQuaternion(new Quaternion(...quat), order)
  return [fromRadians(x, unit), fromRadians(y, unit), fromRadians(z, unit)]
}

export function parseEuler(text: string, order: EulerOrder, unit: AngleUnit): ParseResult {
  const values = parseNumbers(unwrap(text), 3)
  if (!values) return { error: 'Expected three finite Euler angles [X, Y, Z]' }

  const [x, y, z] = values.map((value) => toRadians(value, unit))
  return { quaternion: new Quaternion().setFromEuler(new Euler(x, y, z, order)) }
}
