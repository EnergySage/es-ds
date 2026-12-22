<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from 'reka-ui';
// Prevents attributes from being applied to first <div>
defineOptions({
    inheritAttrs: false,
});

const switchId = useId();
const model = defineModel<boolean>({
    default: false,
});

interface Props {
    disabled?: boolean;
}

withDefaults(defineProps<Props>(), {
    disabled: false,
});
</script>

<template>
    <div
        class="d-flex flex-row"
        :class="{
            'has-label': $slots.label,
        }"
        v-bind="$attrs">
        <switch-root
            :id="switchId"
            v-model="model"
            :disabled="disabled"
            class="es-toggle">
            <switch-thumb class="es-toggle-thumb" />
        </switch-root>
        <label
            v-if="$slots.label"
            :for="switchId"
            class="es-toggle-label">
            <slot name="label" />
        </label>
    </div>
</template>

<style lang="scss">
@use '@energysage/es-ds-styles/scss/variables' as variables;

.has-label {
    gap: 16px;
    align-items: center;

    .es-toggle[data-disabled] ~ .es-toggle-label {
        color: variables.$custom-control-label-disabled-color;

        @media (forced-colors: active) {
            color: GrayText;
        }
    }
}

.es-toggle-label {
    margin-top: 8px;
    user-select: none;
}

.es-toggle {
    position: relative;
    /* a long label would squash the track */
    flex: none;
    width: 40px;
    height: 20px;
    border-radius: 68px;
    background-color: variables.$gray-300;
    border: 2px solid variables.$gray-300;

    @media not (prefers-reduced-motion) {
        transition: variables.$custom-control-indicator-transition;
    }

    // forced colors drop the halo and paint this outline in its place
    &:focus-visible {
        outline: variables.$input-focus-outline-width solid transparent;
    }

    // Active checked state
    &[data-state='checked']:not([data-disabled]) {
        background-color: variables.$blue-900;
        border-color: variables.$blue-900;
    }

    // Disabled states
    &[data-disabled] {
        &:not([data-state='checked']) {
            background: variables.$gray-300;
            border-color: variables.$gray-300;
        }

        &[data-state='checked'] {
            background-color: variables.$gray-500;
            border-color: variables.$gray-500;
        }
    }
}

.es-toggle-thumb {
    position: absolute;
    width: 20px;
    height: 20px;
    border-radius: 100%;
    top: -2px;
    left: -2px;
    border: 2px solid variables.$blue-900;
    background-color: variables.$white;
    box-shadow: variables.$custom-control-indicator-rest-box-shadow;
    cursor: pointer;

    @media not (prefers-reduced-motion) {
        transition:
            transform 0.12s ease,
            variables.$custom-control-indicator-transition;
    }

    // Checked state
    .es-toggle[data-state='checked'] & {
        transform: translateX(20px);
    }

    // Disabled states
    .es-toggle[data-disabled] & {
        cursor: default;

        &:not([data-state='checked']) {
            border-color: variables.$gray-300;
            background-color: variables.$gray-500;
        }

        &[data-state='checked'] {
            border-color: variables.$gray-500;
            background-color: variables.$gray-300;
        }
    }

    // Hover and active (clicked) state
    .es-toggle:hover:not([data-disabled]) &,
    .es-toggle:active:not([data-disabled]) & {
        box-shadow: variables.$custom-control-indicator-hover-box-shadow;
    }

    // Focus state
    .es-toggle:focus-visible:not([data-disabled]) & {
        box-shadow: variables.$custom-control-indicator-focus-box-shadow;
    }

    // forced colors drop the track's fill, so a filled thumb shows that the toggle is on
    @media (forced-colors: active) {
        .es-toggle[data-state='checked'] & {
            background-color: ButtonText;
        }

        .es-toggle[data-disabled] &[data-state='checked'] {
            background-color: GrayText;
        }
    }
}
</style>
