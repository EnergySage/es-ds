<script setup lang="ts">
import InputText from 'primevue/inputtext';
import { vMaska } from 'maska/vue';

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
     * Type
     */
    type: {
        type: String,
        default: 'text',
        validator: (val: string) => ['text', 'email', 'number', 'password', 'tel', 'maskedTel'].includes(val),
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
    labelSrOnly: {
        type: Boolean,
        default: false,
    },
    phoneMaskValue: {
        type: String,
        default: '(###) ###-####',
        required: false,
    },
});

const attrs = useAttrs();
const slots = useSlots();

// Autofill and pasted numbers can start with the country code, which would push the last digit out of a 10-digit mask.
// Only an 11th digit shows that a leading 1 is one, because what is left of a half-deleted number can start with 1 too.
const dropUsCountryCode = (value: string) => {
    const digits = value.replace(/\D/g, '');
    return digits.length > 10 && digits.startsWith('1') ? digits.slice(1) : value;
};

const phoneMask = () => ({
    mask: props.phoneMaskValue,
    preProcess: props.phoneMaskValue === '(###) ###-####' ? dropUsCountryCode : undefined,
});

const hasSuccess = () => !!slots.successMessage;
const hasMessage = () => !!slots.message;
const hasError = () => !!slots.errorMessage;
const hasExtraContext = () => !!slots.extraContext;

// The message is the field's hint, so it stays visible alongside an error or success message.
const showsMessage = () => hasMessage();
const showsError = () => props.state === false && (hasError() || props.required);
const showsSuccess = () => !!props.state && hasSuccess();

// The text around the field is read out with it: each piece shown is linked to the input, after anything the
// consumer already linked with its own aria-describedby.
const describedBy = () =>
    [
        attrs['aria-describedby'],
        hasExtraContext() && `${props.id}-context`,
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
        :class="$attrs.class">
        <!-- eslint-disable-next-line vuejs-accessibility/label-has-for -->
        <label
            :for="id"
            class="label justify-content-start"
            :class="{ 'sr-only': labelSrOnly }">
            <slot name="label" />
            <!-- decoration: the input has aria-required, so the asterisk would only be read out as "star" -->
            <span
                v-if="required"
                aria-hidden="true"
                class="text-danger">
                *
            </span>
        </label>
        <p
            v-if="hasExtraContext()"
            :id="`${id}-context`"
            class="mb-25 font-size-75">
            <slot name="extraContext" />
        </p>
        <div class="input-holder position-relative">
            <!-- prefix icons are decorative only so are aria-hidden -->
            <span
                v-if="$slots.prefixIcon"
                aria-hidden="true"
                class="prefix-icon position-absolute">
                <slot name="prefixIcon" />
            </span>
            <input-text
                :id="id"
                v-bind="{ ...$attrs, class: undefined }"
                v-maska="type === 'maskedTel' ? phoneMask() : ''"
                :aria-describedby="describedBy()"
                :aria-required="required || undefined"
                class="es-form-input form-control w-100"
                :class="{
                    'has-prefix-icon': $slots.prefixIcon,
                    'is-invalid': state === false,
                }"
                :disabled="disabled"
                :invalid="state === false"
                :type="type === 'maskedTel' ? 'tel' : type" />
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
                <template v-else-if="required"> This field is required. </template>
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
