import { COPY_PRECISION } from '../const'

export function formatArray(values: readonly number[]) {
  return '[' + values.map((value) => value.toFixed(COPY_PRECISION)).join(', ') + ']'
}
