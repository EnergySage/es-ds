<script setup lang="ts">
const props = defineProps({
    inline: {
        type: Boolean,
        default: false,
    },
    // on by default: the app's own validation shows and links errors, while the browser's would block the submit
    // with an unlinked tooltip before that validation runs
    novalidate: {
        type: Boolean,
        default: true,
    },
});
</script>

<template>
    <form
        :class="{ 'form-inline': props.inline }"
        :novalidate="props.novalidate"
        v-bind="$attrs">
        <slot />
    </form>
</template>
