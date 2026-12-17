<script setup lang="ts">
const props = defineProps({
    inline: {
        type: Boolean,
        default: false,
    },
});
</script>

<template>
    <!-- novalidate: the app's own validation shows and links errors; the browser's would block the submit with an
         unlinked tooltip before that validation runs. A consumer can still pass :novalidate="false". -->
    <form
        :class="{ 'form-inline': props.inline }"
        novalidate
        v-bind="$attrs">
        <slot />
    </form>
</template>
