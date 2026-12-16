<script setup lang="ts">
// Prevents attributes from being applied to first <div>
// v-bind="$attr" is on the input instead
defineOptions({
    inheritAttrs: false,
});

const props = defineProps({
    /**
     * Required
     */
    required: {
        type: Boolean,
        default: false,
    },
    /**
     * Disabled
     */
    disabled: {
        type: Boolean,
        default: false,
    },
    /**
     * ID
     * required
     */
    id: {
        type: String,
        required: true,
    },
    /**
     * state
     */
    state: {
        type: [Boolean, null],
        default: null,
    },
});
const model = defineModel<string>();

const attrs = useAttrs();
const slots = useSlots();

const hasSuccess = () => !!slots.successMessage;
const hasMessage = () => !!slots.message;
const hasError = () => !!slots.errorMessage;

const showsMessage = () => hasMessage() && ((!hasSuccess() && props.state) || props.state == null);
const showsError = () => props.state === false && (hasError() || props.required);
const showsSuccess = () => !!props.state && hasSuccess();

// The text under the field is read out with it: each piece shown is linked to the textarea, after anything the
// consumer already linked with its own aria-describedby.
const describedBy = () =>
    [
        attrs['aria-describedby'],
        showsMessage() && `${props.id}-message`,
        showsError() && `${props.id}-error`,
        showsSuccess() && `${props.id}-success`,
    ]
        .filter(Boolean)
        .join(' ') || undefined;
</script>

<template>
    <div
        class="input-wrapper justify-content-end"
        :required="required">
        <!-- eslint-disable-next-line vuejs-accessibility/label-has-for -->
        <label
            :for="id"
            class="label justify-content-start">
            <slot name="label" />

            <span
                v-if="required"
                class="text-danger">
                *
            </span>
        </label>

        <div class="input-holder">
            <textarea
                :id="id"
                v-model="model"
                v-bind="$attrs"
                :aria-describedby="describedBy()"
                class="es-form-textarea w-100 form-control"
                :class="{ 'is-invalid': state === false }"
                :disabled="disabled"
                :invalid="state === false" />
            <small
                v-if="showsMessage()"
                :id="`${id}-message`"
                class="text-muted">
                <slot name="message" />
            </small>
            <small
                v-if="showsError()"
                :id="`${id}-error`"
                class="text-danger">
                <slot
                    v-if="hasError()"
                    name="errorMessage" />
                <template v-else-if="required"> This field is required. </template>
            </small>
            <small
                v-if="showsSuccess()"
                :id="`${id}-success`"
                class="text-success">
                <slot name="successMessage" />
            </small>
        </div>
    </div>
</template>

<style lang="scss" scoped>
@use '@energysage/es-ds-styles/scss/variables' as variables;

.es-form-textarea {
    min-height: 8.125rem;
}

.es-form-textarea:disabled,
.es-form-textarea[readonly] {
    border: 0;
}

.is-invalid {
    color: variables.$danger;
}

.form-inline .input-wrapper {
    display: flex;
    flex: 0 0 100%;

    label {
        flex: 0 0 30%;
    }

    .input-holder {
        flex: 0 0 70%;
    }
}
</style>
