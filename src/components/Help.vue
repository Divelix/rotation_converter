<script setup lang="ts">
import { shallowRef } from 'vue';
import IconQuestion from './icons/IconQuestion.vue';

const active = shallowRef(false)
</script>

<template>
    <div class="help btn">
        <button aria-label="Help" :aria-expanded="active" @click="active = !active">
            <IconQuestion />
        </button>
    </div>
    <div class="help content" v-if="active">
        <div class="hotkeys">
            <h2>Hotkeys</h2>
            <table>
                <tr class="header-row">
                    <td>Action</td>
                    <td>Key</td>
                </tr>
                <tr>
                    <td>Hold to adjust snap via wheel</td>
                    <td>Alt</td>
                </tr>
                <tr>
                    <td>Hold for Y</td>
                    <td>Shift</td>
                </tr>
                <tr>
                    <td>Hold for Z</td>
                    <td>Ctrl</td>
                </tr>
                <tr>
                    <td>Focus X axis</td>
                    <td>X / S / 1</td>
                </tr>
                <tr>
                    <td>Focus Y axis</td>
                    <td>Y / D / 2</td>
                </tr>
                <tr>
                    <td>Focus Z axis</td>
                    <td>Z / F / 3</td>
                </tr>
                <tr>
                    <td>Snap size increase</td>
                    <td>Up / K</td>
                </tr>
                <tr>
                    <td>Snap size decrease</td>
                    <td>Down / J</td>
                </tr>
                <tr>
                    <td>Rotate plus</td>
                    <td>Left / H</td>
                </tr>
                <tr>
                    <td>Rotate minus</td>
                    <td>Right / L</td>
                </tr>
                <tr>
                    <td>Switch local rotation</td>
                    <td>A / G</td>
                </tr>
                <tr>
                    <td>Reset</td>
                    <td>Space / R / C</td>
                </tr>
            </table>
        </div>
        <div>
            <p>Use the wheel over the preview to rotate the selected axis.</p>
        </div>
    </div>
</template>

<style scoped>
button {
    width: 50px;
    height: 50px;
    padding: 0 15px 0 15px;
    border: 1px solid var(--c-btn-border);
    background-color: var(--c-btn-bg);
    border-radius: 50%;
    cursor: pointer;
    z-index: 2;
}

button:hover {
    background-color: var(--c-btn-bg-hover);
}

button:active {
    background-color: var(--c-btn-bg-active);
}

.content {
    position: absolute;
    z-index: 2;
    top: 100%;
    right: 0;
    width: min(100%, 420px);
    max-height: 70dvh;
    overflow: auto;
    color: var(--c-text-help);
    border-radius: var(--cont-border-radius);
    border: 1px solid var(--c-table-border);
    background-color: var(--c-table-bg);
    padding: 12px;
    display: flex;
    flex-direction: column;
}

table {
    width: 100%;
    border-collapse: collapse;
    line-height: 1;
    color: var(--c-text-help)
}

.header-row {
    color: var(--c-text-accent);
    background-color: var(--c-table-header);
}

td {
    border: 1px solid var(--c-table-border);
    padding: 10px;
}
</style>