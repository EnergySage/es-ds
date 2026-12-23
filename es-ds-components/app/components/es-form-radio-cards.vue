<script setup lang="ts">
interface Option {
    disabled?: boolean;
    id: string;
    inline?: boolean;
    text: string;
    value: any;
}

interface Props {
    hasIcon?: boolean;
    id: string;
    label: string;
    labelClass?: string;
    labelSrOnly?: boolean;
    modelValue?: any;
    name?: string;
    options?: Option[];
    inline?: boolean;
    required?: boolean;
    // false shows the error; null and true don't
    state?: boolean | null;
}
const props = withDefaults(defineProps<Props>(), {
    hasIcon: false,
    inline: false,
    labelClass: 'font-size-h3',
    labelSrOnly: false,
    modelValue: undefined,
    name: '',
    options: undefined,
    required: false,
    state: null,
});

const emit = defineEmits(['update:model-value']);

function handleUpdate(value: any) {
    emit('update:model-value', value);
}

const slots = useSlots();

const hasError = () => !!slots.errorMessage;
const showsError = () => props.state === false && (hasError() || props.required);

provide(ES_RADIO_GROUP_ERROR_ID_KEY, () => (showsError() ? `${props.id}-error` : undefined));
</script>

<template>
    <fieldset
        :id="`${props.id}-fieldset`"
        :aria-invalid="state === false || undefined"
        :aria-labelledby="`${props.id}-legend`"
        :aria-required="required || undefined"
        class="mb-100"
        role="radiogroup">
        <!-- the role is radiogroup because a fieldset's own group role doesn't support aria-required or aria-invalid -->
        <legend
            :id="`${props.id}-legend`"
            class="font-size-h1 font-weight-bolder mb-200 pb-0 text-dark"
            :class="{ 'sr-only': props.labelSrOnly }"
            tabindex="-1">
            <!-- the asterisk is decoration: the group has aria-required, so it would only be read out as "star". its
                 non-breaking space keeps it on the same line as the label's last word -->
            {{ props.label
            }}<span
                v-if="required"
                aria-hidden="true"
                class="text-danger"
                >&nbsp;*</span
            >
        </legend>
        <div>
            <div
                class="es-form-radio-cards align-items-stretch d-flex flex-column justify-content-center position-relative"
                :class="{ 'has-icon': props.hasIcon, 'is-invalid': state === false }">
                <slot :options="options">
                    <es-form-radio-card
                        v-for="option in options"
                        :id="option.id"
                        :key="option.value"
                        :disabled="option?.disabled || false"
                        :name="props.name"
                        :value="option.value"
                        :model-value="props.modelValue"
                        :inline="props.inline || false"
                        @update:model-value="handleUpdate">
                        <span :class="props.labelClass">
                            {{ option.text }}
                        </span>
                    </es-form-radio-card>
                </slot>
            </div>
        </div>
        <div
            v-if="showsError()"
            :id="`${props.id}-error`"
            class="font-size-100 text-danger">
            <slot
                v-if="hasError()"
                name="errorMessage" />
            <template v-else> This field is required. </template>
        </div>
    </fieldset>
</template>
