import { toRadians, type AngleUnit } from '../utils/angles'
import {
  computed,
  inject,
  readonly,
  ref,
  shallowReactive,
  shallowRef,
  type InjectionKey,
} from 'vue'
import { Quaternion, Vector3 } from 'three'
import { MAX_SNAP_DENOM, MIN_SNAP_DENOM } from '../const'
import type { Axis } from '../types'
import { quaternionToRows } from '../utils/rotation'

const axes = {
  x: new Vector3(1, 0, 0),
  y: new Vector3(0, 1, 0),
  z: new Vector3(0, 0, 1),
}

export const HISTORY_LIMIT = 100
type Snapshot = readonly [number, number, number, number]

// Match equivalent signs without losing tiny rotations to dot product rounding.
function sameOrientation(a: Snapshot, b: Snapshot) {
  const close = (sign: number) =>
    a.every((value, i) => Math.abs(value - sign * b[i]) <= 4 * Number.EPSILON)
  return close(1) || close(-1)
}

export function createRotation() {
  const orientation = shallowRef(new Quaternion())
  const quat = computed(() => {
    const { x, y, z, w } = orientation.value
    return Object.freeze([x, y, z, w] as const)
  })
  const rotMat = computed(() => Object.freeze(quaternionToRows(orientation.value)))
  const currAxis = ref<Axis>('x')
  const isLocal = ref(true)
  const snapDenom = ref(6)
  const snapMode = ref<'fraction' | 'custom'>('fraction')
  const customStep = ref(Math.PI / 6)
  const snapSize = computed(() =>
    snapMode.value === 'custom' ? customStep.value : Math.PI / snapDenom.value
  )

  function setCustomStep(value: number, unit: AngleUnit) {
    const radians = toRadians(value, unit)
    if (!Number.isFinite(radians) || radians <= 0 || radians > 2 * Math.PI) return false
    customStep.value = radians
    return true
  }

  function adjustSnap(direction: 1 | -1) {
    if (snapMode.value === 'custom') return false
    snapDenom.value = Math.max(
      MIN_SNAP_DENOM,
      Math.min(MAX_SNAP_DENOM, snapDenom.value - direction)
    )
    return true
  }

  function selectAxis(axis: Axis) {
    currAxis.value = axis
  }

  const past = shallowReactive<Snapshot[]>([])
  const future = shallowReactive<Snapshot[]>([])
  const canUndo = computed(() => past.length > 0)
  const canRedo = computed(() => future.length > 0)

  function initializeRotation(value: Quaternion) {
    past.length = future.length = 0
    orientation.value = value.clone().normalize()
  }

  function applyRotation(value: Quaternion) {
    const next = value.clone().normalize()
    if (!sameOrientation(quat.value, [next.x, next.y, next.z, next.w])) {
      past.push(quat.value)
      if (past.length > HISTORY_LIMIT) past.shift()
      future.length = 0
    }
    orientation.value = next
  }

  function restore(from: Snapshot[], to: Snapshot[]) {
    const snapshot = from.pop()
    if (!snapshot) return false
    to.push(quat.value)
    orientation.value = new Quaternion(...snapshot)
    return true
  }

  function rotate(direction: 1 | -1, axis = currAxis.value) {
    selectAxis(axis)
    const delta = new Quaternion().setFromAxisAngle(axes[axis], direction * snapSize.value)
    const current = orientation.value
    applyRotation(isLocal.value ? delta.premultiply(current) : delta.multiply(current))
  }

  function reset() {
    applyRotation(new Quaternion())
  }

  return {
    quat,
    rotMat,
    currAxis: readonly(currAxis),
    isLocal,
    snapDenom: readonly(snapDenom),
    snapMode,
    customStep: readonly(customStep),
    setCustomStep,
    snapSize,
    adjustSnap,
    selectAxis,
    rotate,
    reset,
    applyRotation,
    initializeRotation,
    canUndo,
    canRedo,
    undo: () => restore(past, future),
    redo: () => restore(future, past),
  }
}

export const rotationKey: InjectionKey<ReturnType<typeof createRotation>> = Symbol('rotation')

export function useRotation() {
  const rotation = inject(rotationKey)
  if (!rotation) throw new Error('Missing rotation provider')
  return rotation
}
