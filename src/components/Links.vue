<script setup lang="ts">
import IconGithub from './icons/IconGithub.vue';
</script>

<template>
    <div class="links">
        <a aria-label="View project on GitHub" href="https://github.com/Divelix/rotation_converter" target="_blank">
            <IconGithub />
        </a>
    </div>
</template>

<style scoped>
.links {
    display: flex;
}

a {
    display: inline-block;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    cursor: pointer;
}

svg {
    fill: var(--c-svg);
    transition: fill 0.3s;
}

svg:hover {
    fill: var(--c-svg-hover);
}
</style>