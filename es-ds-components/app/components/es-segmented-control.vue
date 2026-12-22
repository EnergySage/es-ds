<script setup lang="ts">
import SelectButton from 'primevue/selectbutton';

interface SegmentedControlItem {
    label: string;
}

interface Props {
    disabled?: boolean;
    label: string;
    options: SegmentedControlItem[];
}

const props = withDefaults(defineProps<Props>(), {
    disabled: false,
});
const model = defineModel<number>();

// assume the provided label is unique and convert to an id
// by lowercasing and replacing all whitespace with dashes
const labelId = computed(() => {
    return props.label ? props.label.toLowerCase().replace(/\s/g, '-') : '';
});
</script>

<template>
    <div
        v-if="options?.length"
        :aria-hidden="props.disabled || undefined"
        class="es-segmented-control d-flex"
        :class="{ disabled: props.disabled }">
        <label
            :id="labelId"
            class="sr-only">
            {{ label }}
        </label>
        <select-button
            v-model="model"
            :allow-empty="false"
            :aria-labelledby="labelId"
            data-key="label"
            :disabled="props.disabled"
            :option-label="(option) => option.label"
            :option-value="(option) => props.options.findIndex((innerOption) => option.label === innerOption.label)"
            :options="props.options"
            :pt="{
                root: 'd-flex',
                button: 'es-segmented-control-button d-flex',
                label: 'es-segmented-control-label font-size-sm font-weight-bold',
            }"
            :unselectable="false" />
    </div>
</template>

<style lang="scss" scoped>
@use '@energysage/es-ds-styles/scss/mixins/focus-outline' as focus-outline;
@use '@energysage/es-ds-styles/scss/variables' as variables;

$transition-timing: 0.12s ease;

/* each individual option */
:deep(.es-segmented-control-button) {
    background-color: variables.$gray-200;
    color: variables.$body-color;
    cursor: pointer;
    /* leaves room around the label for its focus outline */
    padding: 0.25rem;
    /* prevent text from highlighting when you click a bunch of times */
    user-select: none;
    white-space: nowrap;

    &:first-child {
        border-bottom-left-radius: variables.$border-radius-sm;
        border-top-left-radius: variables.$border-radius-sm;
    }

    &:last-child {
        border-bottom-right-radius: variables.$border-radius-sm;
        border-top-right-radius: variables.$border-radius-sm;
    }

    /* the label inside has the focus outline */
    &:focus-visible {
        outline: none;
    }
}

:deep(.es-segmented-control-label) {
    border: 2px solid transparent;
    border-radius: variables.$border-radius-xs;
    line-height: 1.25rem;
    padding: 0.125rem 0.875rem;
    @include focus-outline.focus-outline-at-rest;

    @media not (prefers-reduced-motion) {
        transition:
            background-color $transition-timing,
            border-color $transition-timing,
            outline-color $transition-timing;
    }

    /* forced colors paint a transparent border, which would make every option look selected */
    @media (forced-colors: active) {
        border-color: Canvas;
    }
}

:deep(.es-segmented-control-button:focus-visible .es-segmented-control-label) {
    @include focus-outline.focus-outline;
}

/* the whole option is the hover and click target, but only the box that shows the selected state changes color */
:deep(.es-segmented-control-button:hover:not([data-p-highlight='true']) .es-segmented-control-label) {
    background-color: variables.$gray-300;
}

/* selected option */
:deep(.es-segmented-control-button[data-p-highlight='true']) {
    cursor: default;

    .es-segmented-control-label {
        background-color: variables.$white;
        border-color: variables.$warm-orange;
    }
}

/* disabled state */
.es-segmented-control.disabled {
    cursor: default;
    pointer-events: none;

    :deep(.es-segmented-control-button) {
        color: variables.$gray-500;
    }

    @media (forced-colors: active) {
        :deep(.es-segmented-control-button) {
            color: GrayText;
        }

        :deep(.es-segmented-control-button[data-p-highlight='true'] .es-segmented-control-label) {
            border-color: GrayText;
        }
    }
}
</style>
