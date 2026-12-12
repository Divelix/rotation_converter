<script setup lang="ts">
import { computed } from 'vue'
import { useRotation } from '@/composables/useRotation'
import { parseMatrix } from '@/utils/rotation'
import { formatArray } from '@/utils/format'
import RotationEditor from './RotationEditor.vue'
import RotationNumber from './RotationNumber.vue'

const { rotMat } = useRotation()
const rows = computed(() => [0, 3, 6].map(i => rotMat.value.slice(i, i + 3)))
const text = computed(() => '[\n  ' + rows.value.map(formatArray).join(',\n  ') + '\n]')
</script>

<template>
    <RotationEditor title="Rotation Matrix" :text="text" :parse="parseMatrix">
        <table>
            <tbody>
                <tr v-for="(row, i) in rows" :key="i">
                    <td v-for="(value, j) in row" :key="j">
                        <RotationNumber :value="value" />
                    </td>
                </tr>
            </tbody>
        </table>
    </RotationEditor>
</template>

<style scoped>
table {
    user-select: none;
    border-collapse: collapse;
}

td {
    padding: 8px;
    font-size: clamp(18px, 6vw, 26px);
}
</style>
