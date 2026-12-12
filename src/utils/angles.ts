import { MathUtils } from 'three'

export type AngleUnit = 'radians' | 'degrees'

export function toRadians(angle: number, unit: AngleUnit) {
  return unit === 'degrees' ? MathUtils.degToRad(angle) : angle
}

export function fromRadians(angle: number, unit: AngleUnit) {
  return unit === 'degrees' ? MathUtils.radToDeg(angle) : angle
}
