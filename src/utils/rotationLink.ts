import { parseQuaternion, type ParseResult } from './rotation'

const prefix = '#v1='

// The model already supplies normalized XYZW, independent of clipboard settings.
export function rotationLink(href: string, quat: readonly [number, number, number, number]) {
  const url = new URL(href)
  url.hash = prefix + quat.join(',')
  return url.href
}

export function parseRotationHash(hash: string): ParseResult {
  if (!hash.startsWith(prefix)) return { error: 'Unknown rotation link version' }
  const value = hash.slice(prefix.length)
  if (value.split(',').length !== 4 || /[\s[\]]/.test(value)) {
    return { error: 'Expected four comma-separated XYZW values' }
  }
  return parseQuaternion(value, 'XYZW')
}
