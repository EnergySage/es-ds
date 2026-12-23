<script setup lang="ts">
import Dropdown from 'primevue/dropdown';

interface Props {
    disabled?: boolean;
    label?: string;
    labelSrOnly?: boolean;
    modelValue?: any;
    noOptionsText?: string;
    options?: string[] | { label: string; value: string }[];
    placeholder?: string;
    required?: boolean;
    state?: boolean | null;
}
const props = withDefaults(defineProps<Props>(), {
    disabled: false,
    modelValue: undefined,
    noOptionsText: 'No available options',
    options: () => [],
    placeholder: '',
    label: '',
    labelSrOnly: false,
    required: false,
    state: null,
});

const slots = useSlots();
const hasError = () => !!slots.errorMessage;

// provide misconfiguration warnings in the console on local dev
if (import.meta.dev && !props.label) {
    console.warn(
        'EsDropdownSelect: `label` is required; without it, screen readers announce "Select an option". To hide it, ' +
            'pass `label-sr-only` as well.',
    );
}

const emit = defineEmits(['update:modelValue']);

const isOpen = ref(false);
const isFocused = ref(false);
const isInputClicked = ref(false);
const isLabelClicked = ref(false);
const isDisabled = computed(() => props.disabled || props.options.length === 0);

const isSelected = (option: any) => {
    const compareOption = typeof option === 'object' ? option.value : option;
    return compareOption === props.modelValue;
};

const id = useId();
const labelId = useId();
const messageId = useId();
const errorId = useId();

const showsError = computed(() => props.state === false && (hasError() || props.required));

// PrimeVue sets aria-invalid only on its editable input, so the combobox gets its state, and the text under the
// field (hint, then error), from here.
const comboboxAttrs = computed(() => ({
    'aria-describedby':
        [slots.message && messageId, showsError.value && errorId].filter(Boolean).join(' ') || undefined,
    'aria-invalid': props.state === false || undefined,
    'aria-required': props.required || undefined,
}));

const blur = () => {
    if (!isOpen.value && (isInputClicked.value || isLabelClicked.value)) {
        isInputClicked.value = false;
        isLabelClicked.value = false;
    }
    isFocused.value = false;
};

const hide = () => {
    isOpen.value = false;

    if (!isFocused.value) {
        isInputClicked.value = false;
        isLabelClicked.value = false;
    }
};
</script>

<template>
    <div
        class="input-wrapper justify-content-end"
        :class="$attrs.class">
        <label
            :id="labelId"
            :for="id"
            :class="{ 'sr-only': !label || labelSrOnly }"
            @click="isLabelClicked = true">
            {{ label || 'Select an option' }}
            <!-- decoration: the combobox has aria-required, so the asterisk would only be read out as "star" -->
            <span
                v-if="required && label !== ''"
                aria-hidden="true"
                class="text-danger">
                *
            </span>
        </label>
        <dropdown
            :input-id="id"
            :class="[
                'es-dropdown es-form-input form-control align-items-center d-flex justify-content-between position-relative',
                {
                    disabled: isDisabled,
                    focused: isFocused && !isInputClicked && !isOpen && !isLabelClicked,
                    'focused-on-click': isOpen || isLabelClicked || isInputClicked,
                    'is-invalid': state === false,
                },
            ]"
            append-to="self"
            :aria-labelledby="labelId"
            :disabled="isDisabled"
            :focus-on-hover="false"
            :input-props="comboboxAttrs"
            :model-value="modelValue"
            :option-label="options.length > 0 && typeof options[0] === 'object' ? 'label' : undefined"
            :option-value="options.length > 0 && typeof options[0] === 'object' ? 'value' : undefined"
            :options="options"
            :placeholder="options.length === 0 ? props.noOptionsText : placeholder"
            :pt="{
                panel: { class: 'es-dropdown-panel bg-white rounded-xs w-100' },
                wrapper: { class: 'es-dropdown-wrapper' },
                list: { class: 'list-unstyled m-0 p-0' },
                input: {
                    class: [
                        'es-dropdown-input h-100 text-truncate',
                        {
                            'es-dropdown-input--placeholder': modelValue === undefined && state !== false,
                        },
                    ],
                },
                item: {
                    class: [
                        'es-dropdown-item align-items-center d-flex justify-content-between p-100 pl-200 position-relative',
                        {
                            'input-focused position-relative': isFocused && !isInputClicked && !isLabelClicked,
                        },
                    ],
                },
                trigger: { class: 'h-100' },
            }"
            scroll-height="15.75rem"
            v-bind="$attrs"
            @update:model-value="emit('update:modelValue', $event)"
            @blur="blur"
            @focus="isFocused = true"
            @click="isInputClicked = true"
            @hide="hide"
            @show="isOpen = true">
            <template #dropdownicon>
                <icon-chevron-down
                    aria-hidden="true"
                    height="1.125rem"
                    :class="[
                        {
                            'text-gray-500': isDisabled,
                            'text-gray-900': !isDisabled && state !== false,
                        },
                    ]" />
            </template>
            <template #option="slotProps">
                <span class="option-label pr-200">{{
                    slotProps.option.label ? slotProps.option.label : slotProps.option
                }}</span>
                <icon-check
                    v-if="isSelected(slotProps.option)"
                    height="1.5rem"
                    class="icon-check position-absolute text-gray-700" />
            </template>
        </dropdown>
        <small
            v-if="$slots.message"
            :id="messageId"
            class="d-block text-muted">
            <slot name="message" />
        </small>
        <small
            v-if="showsError"
            :id="errorId"
            class="d-block text-danger">
            <slot
                v-if="hasError()"
                name="errorMessage" />
            <template v-else-if="required"> This field is required. </template>
        </small>
    </div>
</template>

<style lang="scss">
@use '@energysage/es-ds-styles/scss/mixins/focus-outline' as focus-outline;
@use '@energysage/es-ds-styles/scss/variables' as variables;

.es-dropdown {
    user-select: none;

    &:not(.is-invalid):hover,
    &:not(.is-invalid):active {
        border-color: variables.$blue-300;
    }

    /* the focus look every .form-control has, on click as well as keyboard focus.
     * while an option has the keyboard ring, the field hands the ring to it. */
    &.focused,
    &.focused-on-click:not(:has(.input-focused[data-p-focused='true'])) {
        box-shadow: variables.$input-focus-glow;
        @include focus-outline.focus-outline;

        /* an invalid field keeps its red border, as a focused .form-control does */
        &:not(.is-invalid) {
            border-color: variables.$input-focus-border-color;
        }
    }

    .es-dropdown-input {
        &:focus-visible {
            outline: 0;
        }

        &--placeholder {
            color: variables.$input-color-placeholder;
        }
    }

    &:disabled,
    &.disabled {
        background-color: variables.$gray-50;
        border-color: variables.$gray-500;
        cursor: not-allowed;
        .es-dropdown-input {
            color: variables.$gray-500;
        }
    }
}

.es-dropdown-panel {
    border: variables.$border-width solid variables.$gray-500;
    box-shadow: variables.$popover-box-shadow;
    /* the panel sits inside the field, so it would take an invalid field's red text */
    color: variables.$input-color;
    overflow: hidden;

    // matched animation to PrimeVue styled mode
    &.p-connected-overlay-enter-from {
        opacity: 0;
        transform: scaleY(0.8);
    }

    &.p-connected-overlay-enter-active {
        transition:
            transform 0.12s cubic-bezier(0, 0, 0.2, 1),
            opacity 0.12s cubic-bezier(0, 0, 0.2, 1);
    }

    &.p-connected-overlay-leave-active {
        transition: opacity 0.1s linear;
    }

    &.p-connected-overlay-leave-to {
        opacity: 0;
    }
}

.es-dropdown-wrapper {
    overflow-y: auto;
}

.es-dropdown-item {
    cursor: pointer;
    transition: background-color 0.15s ease-in-out;

    .icon-check {
        right: 1rem;
    }

    .option-label {
        overflow-wrap: anywhere;
    }

    &:hover,
    &:not(.input-focused)[data-p-focused='true'] {
        background-color: variables.$blue-50;
    }

    &.input-focused[data-p-focused='true']::after {
        border: 2px solid variables.$blue-600;
        border-radius: variables.$border-radius-xs;
        bottom: 2px;
        content: '';
        left: 2px;
        position: absolute;
        right: 2px;
        top: 2px;
    }

    &:active {
        background-color: variables.$blue-100;
    }
}
</style>
