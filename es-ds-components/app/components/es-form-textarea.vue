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

// The message is the field's hint, so it stays visible alongside an error or success message.
const showsMessage = () => hasMessage();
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
    <div class="input-wrapper justify-content-end">
        <!-- eslint-disable-next-line vuejs-accessibility/label-has-for -->
        <label
            :for="id"
            class="label justify-content-start">
            <slot name="label" />

            <!-- decoration: the textarea carries aria-required, so the asterisk would only be read out as "star" -->
            <span
                v-if="required"
                aria-hidden="true"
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
                :aria-invalid="state === false || undefined"
                :aria-required="required || undefined"
                class="es-form-textarea w-100 form-control"
                :class="{ 'is-invalid': state === false }"
                :disabled="disabled" />
            <small
                v-if="showsMessage()"
                :id="`${id}-message`"
                class="d-block text-muted">
                <slot name="message" />
            </small>
            <!-- the icon marks the text as an error without relying on its colour -->
            <small
                v-if="showsError()"
                :id="`${id}-error`"
                class="align-items-start d-flex text-danger">
                <icon-circle-alert
                    aria-hidden="true"
                    class="flex-shrink-0 mr-25"
                    width="1.25em" />
                <span>
                    <slot
                        v-if="hasError()"
                        name="errorMessage" />
                    <template v-else-if="required"> This field is required. </template>
                </span>
            </small>
            <small
                v-if="showsSuccess()"
                :id="`${id}-success`"
                class="d-block text-success">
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
