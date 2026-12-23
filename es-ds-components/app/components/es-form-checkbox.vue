<script setup lang="ts" generic="T extends boolean | (string | number)[] = boolean">
import type { InputHTMLAttributes, PropType } from 'vue';

// A boolean for a checkbox on its own, or a list that several checkboxes share, each adding its `value` when checked.
// The type is generic so that a boolean v-model's update handler receives a boolean, not either type.
const model = defineModel<T>({
    type: [Boolean, Array] as PropType<T>,
    default: false as never,
});
defineOptions({
    inheritAttrs: false,
});
const props = defineProps({
    id: {
        type: String,
        required: true,
    },
    disabled: {
        type: Boolean,
        default: false,
    },
    indeterminate: {
        type: Boolean,
        default: false,
    },
    required: {
        type: Boolean,
        default: false,
    },
    // false shows the error; null and true don't
    state: {
        type: [Boolean, null],
        default: null,
    },
});

const attrs: InputHTMLAttributes = useAttrs();
const slots = useSlots();

const hasError = () => !!slots.errorMessage;
const showsMessage = () => !!slots.message;
const showsError = () => props.state === false && (hasError() || props.required);

// A consumer can set these itself, in place of `state` and `required`
const ariaInvalid = () => attrs['aria-invalid'];
const ariaRequired = () => attrs['aria-required'];

const groupErrorId = inject(ES_CHECKBOX_GROUP_ERROR_ID_KEY, () => undefined);

// The hint and error are read out with the checkbox, after anything the consumer linked with its own aria-describedby.
// The error of the group it is in comes last.
const describedBy = () =>
    [
        attrs['aria-describedby'],
        showsMessage() && `${props.id}-message`,
        showsError() && `${props.id}-error`,
        groupErrorId(),
    ]
        .filter(Boolean)
        .join(' ') || undefined;
</script>

<template>
    <div
        class="custom-control custom-checkbox"
        :class="{ 'is-invalid': state === false }">
        <input
            v-bind="$attrs"
            :id="id"
            v-model="model"
            type="checkbox"
            :aria-describedby="describedBy()"
            :aria-invalid="state === false || ariaInvalid()"
            :aria-required="required || ariaRequired()"
            class="custom-control-input"
            :indeterminate="indeterminate"
            :disabled="disabled" />
        <label
            :for="id"
            class="custom-control-label">
            <slot />
            <!-- decoration: the checkbox has aria-required, so the asterisk would only be read out as "star" -->
            <span
                v-if="required"
                aria-hidden="true"
                class="text-danger">
                *
            </span>
        </label>
        <div
            v-if="showsMessage() || showsError()"
            class="es-form-checkbox-text">
            <small
                v-if="showsMessage()"
                :id="`${id}-message`"
                class="d-block text-muted">
                <slot name="message" />
            </small>
            <small
                v-if="showsError()"
                :id="`${id}-error`"
                class="d-block text-danger">
                <slot
                    v-if="hasError()"
                    name="errorMessage" />
                <template v-else> This field is required. </template>
            </small>
        </div>
    </div>
</template>

<style lang="scss" scoped>
@use '@energysage/es-ds-styles/scss/variables' as variables;

/* is-invalid is on the wrapper because on the input it would also turn the label red and dim the focus halo */
.custom-checkbox.is-invalid > .custom-control-input:not(:disabled) ~ .custom-control-label::before {
    border-color: variables.$danger;
}

/* lines the text up with the label, past the box, and keeps it nearer to its own label than to the next checkbox */
.es-form-checkbox-text {
    margin-top: variables.$custom-control-gutter * -0.25;
    padding-bottom: variables.$custom-control-gutter * 0.5;
    padding-left: variables.$custom-control-gutter + variables.$custom-control-indicator-size;
}
</style>
