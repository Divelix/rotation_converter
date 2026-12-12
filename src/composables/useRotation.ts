import { computed, inject, readonly, ref, shallowRef, type InjectionKey } from 'vue'
import { Quaternion, Vector3 } from 'three'
import { MAX_SNAP_DENOM, MIN_SNAP_DENOM } from '../const'
import type { Axis } from '../types'
import { quaternionToRows } from '../utils/rotation'

const axes = {
    x: new Vector3(1, 0, 0),
    y: new Vector3(0, 1, 0),
    z: new Vector3(0, 0, 1),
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
    const snapSize = computed(() => Math.PI / snapDenom.value)

    function adjustSnap(direction: 1 | -1) {
        snapDenom.value = Math.max(MIN_SNAP_DENOM, Math.min(MAX_SNAP_DENOM, snapDenom.value - direction))
    }

    function selectAxis(axis: Axis) {
        currAxis.value = axis
    }

    // Both parsers return a validated quaternion. Keep our own normalized copy.
    function applyRotation(value: Quaternion) {
        orientation.value = value.clone().normalize()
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
        quat, rotMat, currAxis: readonly(currAxis), isLocal, snapDenom: readonly(snapDenom),
        snapSize, adjustSnap, selectAxis, rotate, reset, applyRotation,
    }
}

export const rotationKey: InjectionKey<ReturnType<typeof createRotation>> = Symbol('rotation')

export function useRotation() {
    const rotation = inject(rotationKey)
    if (!rotation) throw new Error('Missing rotation provider')
    return rotation
}
