<script setup lang="ts">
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

// One item per box, empty for an empty box. The v-model only has the digits, so a gap in the middle is kept here.
const boxes = ref<Array<string | undefined>>([]);

const toDigits = (text: string) => text.replace(/\D/g, '').slice(0, props.charCount).split('');

watch(
    // spread, because an app may reset its code to an empty string
    () => [...(model.value ?? [])].join(''),
    (code) => {
        if (code !== boxes.value.join('')) {
            boxes.value = code.split('');
        }
    },
    { immediate: true },
);

function updateBoxes(event: Event, newBoxes: Array<string | undefined>) {
    boxes.value = newBoxes;
    const digits = newBoxes.filter((digit) => !!digit) as string[];
    model.value = digits;
    emit('change', { originalEvent: event, value: digits.join('') });
}

const updateBox = (event: Event, position: number, digit: string) =>
    updateBoxes(
        event,
        Array.from({ length: props.charCount }, (_, index) => (index === position ? digit : boxes.value[index])),
    );

// Focusing a box selects its digit, so that typing replaces it.
const focusBox = (box: Element | null) => (box as HTMLInputElement | null)?.focus();

function onFocus(event: FocusEvent) {
    (event.target as HTMLInputElement).select();
    emit('focus', event);
}

function onBeforeInput(event: Event) {
    const { data, target } = event as InputEvent;
    const box = target as HTMLInputElement;
    const replacesDigit = box.selectionStart !== box.selectionEnd;

    if (data && (/\D/.test(data) || (box.value && !replacesDigit))) {
        event.preventDefault();
    }
}

function onInput(event: Event, position: number) {
    const box = event.target as HTMLInputElement;
    const digits = toDigits(box.value);

    // a phone's autofill puts the whole code in the first box
    if (digits.length > 1) {
        updateBoxes(event, digits);
    } else {
        updateBox(event, position, digits[0] ?? '');
    }

    // Vue leaves the box alone when its digit is the same as before
    box.value = boxes.value[position] ?? '';

    if (digits.length === 1) {
        focusBox(box.nextElementSibling);
    }
}

function onKeydown(event: KeyboardEvent, position: number) {
    if (event.ctrlKey || event.metaKey) {
        return;
    }

    const box = event.target as HTMLInputElement;

    if (event.key === 'ArrowLeft') {
        event.preventDefault();
        focusBox(box.previousElementSibling);
    } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        focusBox(box.nextElementSibling);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        // these would only unselect the digit
        event.preventDefault();
    } else if (event.key === 'Backspace' && !box.value && position > 0) {
        event.preventDefault();
        updateBox(event, position - 1, '');
        focusBox(box.previousElementSibling);
    }
}

// Codes are often copied with spaces or dashes in them.
function onPaste(event: ClipboardEvent) {
    event.preventDefault();
    const digits = toDigits(event.clipboardData?.getData('text') ?? '');
    if (digits.length) {
        updateBoxes(event, digits);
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

// VoiceOver cuts off anything announced while it reads out the digit just typed, so the error is shown right away but
// announced after a pause.
const ANNOUNCEMENT_DELAY_MS = 1000;
const errorElement = ref<HTMLElement | null>(null);
const announcement = ref('');
let announcementTimer: ReturnType<typeof setTimeout> | undefined;
watch(
    () => props.state,
    () => {
        clearTimeout(announcementTimer);
        announcement.value = '';
        announcementTimer = setTimeout(() => {
            announcement.value = errorElement.value?.textContent ?? '';
        }, ANNOUNCEMENT_DELAY_MS);
    },
);
onBeforeUnmount(() => clearTimeout(announcementTimer));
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
        <div class="custom-otp">
            <!-- the first box has no maxlength, so that autofill can put the whole code in it -->
            <input
                v-for="index in charCount"
                :id="`${baseId}-digit-${index}`"
                :key="index"
                :aria-label="`Digit ${index} of ${charCount}`"
                :autocomplete="index === 1 ? 'one-time-code' : 'off'"
                class="custom-otp-input form-control"
                :disabled="disabled"
                inputmode="numeric"
                :maxlength="index === 1 ? undefined : 1"
                type="text"
                :value="boxes[index - 1] ?? ''"
                @beforeinput="onBeforeInput"
                @blur="emit('blur', $event)"
                @click="($event.target as HTMLInputElement).select()"
                @focus="onFocus"
                @input="onInput($event, index - 1)"
                @keydown="onKeydown($event, index - 1)"
                @paste="onPaste" />
        </div>
        <small
            v-if="showsMessage()"
            :id="`${baseId}-message`"
            class="d-block mt-50 text-muted">
            <slot name="message" />
        </small>
        <small
            v-if="showsError()"
            :id="`${baseId}-error`"
            ref="errorElement"
            class="d-block text-danger"
            :class="{ 'mt-50': !showsMessage() }">
            <!-- a plain group doesn't support aria-invalid, so the message itself says it's an error -->
            <span class="sr-only">Error: </span>
            <slot
                v-if="hasError()"
                name="errorMessage" />
            <template v-else> This field is required. </template>
        </small>
        <!-- always rendered, because screen readers only announce changes inside a live region that is already there -->
        <div
            aria-live="polite"
            class="sr-only">
            {{ announcement }}
        </div>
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
