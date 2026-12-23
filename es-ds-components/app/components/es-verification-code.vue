<script setup lang="ts">
import InputOtp from 'primevue/inputotp';

// The fieldset binds $attrs itself, so that a consumer's aria-describedby joins the group's own instead of replacing it.
defineOptions({
    inheritAttrs: false,
});

interface Props {
    charCount?: number;
    disabled?: boolean;
    id?: string;
    label?: string;
    required?: boolean;
    // false shows the error; null and true don't
    state?: boolean | null;
}
const props = withDefaults(defineProps<Props>(), {
    charCount: 5,
    disabled: false,
    id: undefined,
    label: undefined,
    required: false,
    state: null,
});

const emit = defineEmits(['blur', 'change', 'focus']);

// one digit per item
const model = defineModel<Array<string>>();

// What PrimeVue shows, one character per box.
const shownCode = ref('');
watch(
    model,
    (digits) => {
        shownCode.value = digits?.join('') ?? '';
    },
    { immediate: true },
);

const onlyDigits = (text: string) => text.replace(/\D/g, '').slice(0, props.charCount);

async function updateCode(typed: string) {
    const digits = onlyDigits(typed);

    // A phone's autofill puts the whole code in the first box. PrimeVue only spreads the digits over the boxes when its
    // value changes, so it gets what it reported first, and the cleaned-up code after that.
    if (digits !== typed) {
        shownCode.value = typed;
        await nextTick();
        shownCode.value = digits;
    }

    model.value = digits.split('');
}

// PrimeVue cancels every key it doesn't use, including Tab and Enter, which would trap keyboard users in the boxes. It
// only gets the keys it moves between boxes with, and onBeforeInput keeps everything but digits out.
const PRIMEVUE_KEYS = ['ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'Backspace'];

// PrimeVue's types say `events` is a function, but it is the listeners themselves.
function boxListeners(events: unknown) {
    const { blur, focus, input, keydown } = events as Record<string, (event: Event) => void>;
    return {
        blur,
        focus,
        input,
        keydown: (event: KeyboardEvent) => {
            if (PRIMEVUE_KEYS.includes(event.code)) {
                keydown?.(event);
            }
        },
    };
}

function onBeforeInput(event: Event) {
    const { data, target } = event as InputEvent;
    const box = target as HTMLInputElement;
    const isFull = shownCode.value.length >= props.charCount;
    const replacesDigit = box.selectionStart !== box.selectionEnd;

    if (data && (/\D/.test(data) || (isFull && !replacesDigit))) {
        event.preventDefault();
    }
}

// Codes are often copied with spaces or dashes in them.
function onPaste(event: ClipboardEvent) {
    event.preventDefault();
    const digits = onlyDigits(event.clipboardData?.getData('text') ?? '');
    if (digits) {
        updateCode(digits);
        emit('change', { originalEvent: event, value: digits });
    }
}

const attrs = useAttrs();
const slots = useSlots();

const generatedId = useId();
const baseId = computed(() => props.id || generatedId);

const hasError = () => !!slots.errorMessage;
const showsMessage = () => !!slots.message;
const showsError = () => props.state === false && (hasError() || props.required);

// The hint and error are read out with the group's name, after anything the consumer linked with its own
// aria-describedby.
const describedBy = () =>
    [attrs['aria-describedby'], showsMessage() && `${baseId.value}-message`, showsError() && `${baseId.value}-error`]
        .filter(Boolean)
        .join(' ') || undefined;
</script>

<template>
    <fieldset
        :id="id"
        :aria-label="label ? undefined : 'Verification code'"
        v-bind="$attrs"
        :aria-describedby="describedBy()"
        class="es-verification-code"
        :class="{ 'is-invalid': state === false }">
        <legend
            v-if="label"
            class="font-size-100">
            <!-- a plain group doesn't support aria-required, so its name says "required" in place of the asterisk. the
                 asterisk's non-breaking space keeps it on the same line as the label's last word -->
            {{ label
            }}<template v-if="required"
                ><span
                    aria-hidden="true"
                    class="text-danger"
                    >&nbsp;*</span
                ><span class="sr-only"> (required)</span></template
            >
        </legend>
        <input-otp
            :model-value="shownCode"
            class="custom-otp"
            :length="charCount"
            @blur="emit('blur', $event)"
            @change="emit('change', $event)"
            @focus="emit('focus', $event)"
            @update:model-value="(value: any) => updateCode(value)">
            <template #default="{ attrs: boxAttrs, events, index }">
                <!-- the first box has no maxlength, so that autofill can put the whole code in it -->
                <input
                    :id="`${baseId}-digit-${index}`"
                    :aria-label="`Digit ${index} of ${charCount}`"
                    :autocomplete="index === 1 ? 'one-time-code' : 'off'"
                    class="custom-otp-input form-control"
                    :disabled="disabled"
                    inputmode="numeric"
                    :maxlength="index === 1 ? undefined : 1"
                    type="text"
                    v-bind="boxAttrs"
                    @beforeinput="onBeforeInput"
                    @click="($event.target as HTMLInputElement).select()"
                    @paste="onPaste"
                    v-on="boxListeners(events)" />
            </template>
        </input-otp>
        <small
            v-if="showsMessage()"
            :id="`${baseId}-message`"
            class="d-block mt-50 text-muted">
            <slot name="message" />
        </small>
        <small
            v-if="showsError()"
            :id="`${baseId}-error`"
            class="d-block text-danger"
            :class="{ 'mt-50': !showsMessage() }">
            <!-- a plain group doesn't support aria-invalid, so the message itself says it's an error -->
            <span class="sr-only">Error: </span>
            <slot
                v-if="hasError()"
                name="errorMessage" />
            <template v-else> This field is required. </template>
        </small>
    </fieldset>
</template>

<style lang="scss" scoped>
@use '@energysage/es-ds-styles/scss/variables' as variables;
@use '@energysage/es-ds-styles/scss/mixins/breakpoints' as breakpoints;

.custom-otp {
    display: flex;
    gap: 10px;
}
.custom-otp-input {
    font-weight: 600 !important;
    font-size: 1.875rem !important;
    line-height: 2.25rem !important;
    text-align: center;
    height: 5rem;
    width: 5rem;
    appearance: textfield;
    border: variables.$verification-code-border;
    border-radius: variables.$verification-code-border-radius !important;
    box-shadow: variables.$verification-code-shadow;
    height: variables.$verification-code-dimension-lg;
    width: variables.$verification-code-dimension-lg;
    flex: 0 0 auto;

    &:focus {
        border-color: variables.$verification-code-focus-border-color;
    }

    @include breakpoints.media-breakpoint-down(md) {
        height: variables.$verification-code-dimension-xs;
        width: variables.$verification-code-dimension-xs;
    }

    &::-webkit-outer-spin-button,
    &::-webkit-inner-spin-button {
        appearance: none;
    }

    &:last-child {
        margin-right: 0 !important;
    }
}

.es-verification-code.is-invalid .custom-otp-input:not(:disabled) {
    border-color: variables.$danger;
}
</style>
