<script setup lang="ts">
import Slider from 'primevue/slider';

const props = defineProps({
    /**
     * Aria label for slider handle
     */
    ariaLabel: {
        type: String,
        default: null,
    },
    /**
     * An id of the element whose contents describe this slider
     */
    ariaLabelledby: {
        type: String,
        default: null,
    },
    /**
     * Indicates whether or not the slider should be disabled
     */
    disabled: {
        type: Boolean,
        default: false,
    },
    /**
     * Function that modifies label value
     */
    labelFormatter: {
        type: Function,

        default: (val: any) => val,
    },
    /**
     * Maximum value of slider
     */
    max: {
        type: Number,
        required: true,
        default: 100,
    },
    /**
     * Minimum value of slider
     */
    min: {
        type: Number,
        required: true,
        default: 1,
    },
    /**
     * Starting value of slider thumb
     */
    startingValue: {
        type: Number,
        default: null,
    },
    /**
     * Step increment
     */
    step: {
        type: Number,
        default: 1,
    },
    /**
     * Function that modifies tooltip value
     */
    tooltipFormatter: {
        type: Function,

        default: (val: any) => val,
    },
});

// allow use of v-model on this component
// and only use props.startingValue if it's provided, otherwise use the value from the v-model
const model = defineModel<number | number[]>();
model.value = props.startingValue !== null ? props.startingValue : model.value;

// PrimeVue focuses the handle from script when a drag starts, which browsers can treat as keyboard focus,
// so this keeps the focus halo from staying on after a drag. Only pressing the handle sets it, because a click on the
// bar or labels focuses nothing, and would hide the halo from someone who then tabs to the handle.
const isPointerFocus = ref(false);
</script>

<template>
    <div
        class="es-slider"
        :class="{ 'es-slider--disabled': props.disabled, 'es-slider--pointer-focus': isPointerFocus }"
        @focusout="isPointerFocus = false"
        @keydown="isPointerFocus = false">
        <slider
            v-model="model"
            v-bind="$attrs"
            :aria-disabled="disabled"
            :disabled="disabled"
            :min="min"
            :max="max"
            :step="step"
            :aria-labelledby="ariaLabelledby"
            :aria-label="ariaLabel"
            :pt="{
                root: {
                    class: 'es-slider-root',
                },
                range: {
                    class: 'es-slider-range',
                },
                handle: {
                    class: 'es-slider-handle',
                    onPointerdown: () => (isPointerFocus = true),
                },
            }" />
        <!--
            this is aria-hidden because the slider already uses the aria-valuemin and aria-value-max
            attributes to indicate the minimum and maximum value, so these labels are just for visual users
        -->
        <div
            aria-hidden
            class="es-slider-labels d-flex flex-row font-weight-bold justify-content-between text-gray-700">
            <span>{{ labelFormatter(min) }}</span>
            <span>{{ labelFormatter(max) }}</span>
        </div>
    </div>
</template>

<style lang="scss" scoped>
@use '@energysage/es-ds-styles/scss/variables' as variables;

$slide-animation-duration: 0.05s;

:deep(.es-slider-root) {
    background-color: variables.$gray-200;
    border-radius: 15px;
    /* clicking the bar moves the handle there */
    cursor: pointer;
    height: 10px;
    margin-bottom: 1rem;
    position: relative;

    /* forced colors drop backgrounds, so an outline shows the bar's full length */
    @media (forced-colors: active) {
        outline: 1px solid CanvasText;
        outline-offset: -1px;
    }
}

:deep(.es-slider-range) {
    background: linear-gradient(90deg, variables.$blue-500, variables.$dark-blue);
    border-radius: 15px;
    height: 10px;

    @media not (prefers-reduced-motion) {
        transition: width $slide-animation-duration ease-in-out;
    }

    @media (forced-colors: active) {
        background: Highlight;
    }
}

:deep(.es-slider-handle) {
    background-color: variables.$white;
    border: 8px solid variables.$blue-700;
    border-radius: 50%;
    box-shadow: variables.$custom-control-indicator-rest-box-shadow;
    cursor: pointer;
    height: 28px;
    outline: none;
    /* important to prevent sliding from attempting to horizontally scroll on mobile */
    touch-action: none;
    transform: translate(-54%, -32%);
    width: 28px;

    @media not (prefers-reduced-motion) {
        transition:
            variables.$custom-control-indicator-transition,
            left $slide-animation-duration ease-in-out;
    }

    &:hover {
        box-shadow: variables.$custom-control-indicator-hover-box-shadow;
    }

    &:active {
        box-shadow: variables.$custom-control-indicator-focus-box-shadow;
    }
}

/* browsers drop :active once the handle moves, so PrimeVue's own attribute covers the rest of the drag */
:deep(.es-slider-root[data-p-sliding='true'] .es-slider-handle) {
    box-shadow: variables.$custom-control-indicator-focus-box-shadow;
}

.es-slider:not(.es-slider--pointer-focus) {
    :deep(.es-slider-handle:focus-visible) {
        box-shadow: variables.$custom-control-indicator-focus-box-shadow;
        /* forced colors drop the halo and paint this outline in its place */
        outline: variables.$input-focus-outline-width solid transparent;
    }
}

// "tooltip"
:deep(.es-slider-handle::before) {
    align-items: center;
    background-color: variables.$blue-600;
    border-radius: 100px;
    bottom: 32px;
    box-shadow: 0 1px 6px 0 rgba(34, 38, 51, 0.25);
    color: variables.$white;
    content: v-bind("`'${tooltipFormatter(model)}'`");
    display: flex;
    font-weight: variables.$font-weight-bold;
    height: 52px;
    justify-content: center;
    left: 50%;
    min-width: 52px;
    padding: 0 8px;
    position: absolute;
    transform: translateX(-50%);
    white-space: nowrap;
}

.es-slider--disabled {
    /* at least prevents click/tap from giving it focus, if not keyboard */
    pointer-events: none;

    :deep(.es-slider-range) {
        /* use background instead of background-color here to clear out the linear-gradient */
        background: variables.$gray-400;
    }

    :deep(.es-slider-handle) {
        border-color: variables.$gray-400;
        box-shadow: none;

        &::before {
            background-color: variables.$gray-300;
            color: variables.$gray-500;
        }
    }

    @media (forced-colors: active) {
        :deep(.es-slider-root) {
            outline-color: GrayText;
        }

        :deep(.es-slider-range) {
            background: GrayText;
        }

        :deep(.es-slider-handle) {
            border-color: GrayText;

            &::before {
                color: GrayText;
            }
        }
    }

    .es-slider-labels {
        /* use important to override the utility class */
        color: variables.$gray-500 !important;

        @media (forced-colors: active) {
            color: GrayText !important;
        }
    }
}
</style>
