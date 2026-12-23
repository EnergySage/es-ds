<script setup lang="ts">
// The fieldset binds $attrs itself, so that a consumer's aria-describedby joins the group's own instead of replacing it.
defineOptions({
    inheritAttrs: false,
});

type OptionValue = string | number;

interface Option {
    disabled?: boolean;
    id?: string;
    text: string;
    value: OptionValue;
}

interface Props {
    id?: string;
    label: string;
    name?: string;
    options?: Option[];
    required?: boolean;
    // false shows the error; null and true don't
    state?: boolean | null;
}
const props = withDefaults(defineProps<Props>(), {
    id: undefined,
    name: undefined,
    options: undefined,
    required: false,
    state: null,
});

// The values of the checked options, in the order they were checked. Checkboxes in the default slot use
// their own v-model instead, which can be one list they share.
const model = defineModel<OptionValue[]>({ default: () => [] });

function setChecked(value: OptionValue, isChecked: boolean) {
    const others = model.value.filter((selected) => selected !== value);
    model.value = isChecked ? [...others, value] : others;
}

const attrs = useAttrs();
const slots = useSlots();

const generatedId = useId();
const baseId = computed(() => props.id || generatedId);

const hasError = () => !!slots.errorMessage;
const showsMessage = () => !!slots.message;
const showsError = () => props.state === false && (hasError() || props.required);

provide(ES_CHECKBOX_GROUP_ERROR_ID_KEY, () => (showsError() ? `${baseId.value}-error` : undefined));

// The hint is read out with the group's name, after anything the consumer linked with its own aria-describedby.
const describedBy = () =>
    [attrs['aria-describedby'], showsMessage() && `${baseId.value}-message`].filter(Boolean).join(' ') || undefined;
</script>

<template>
    <fieldset
        :id="id"
        v-bind="$attrs"
        :aria-describedby="describedBy()"
        class="es-form-checkbox-group form-group"
        :class="{ 'is-invalid': state === false }">
        <legend class="font-size-100">
            <!-- a group of checkboxes doesn't support aria-required, so its name says "required" in place of the
                 asterisk. the asterisk's non-breaking space keeps it on the same line as the label's last word -->
            {{ label
            }}<template v-if="required"
                ><span
                    aria-hidden="true"
                    class="text-danger"
                    >&nbsp;*</span
                ><span class="sr-only"> (required)</span></template
            >
        </legend>
        <slot :options="options">
            <es-form-checkbox
                v-for="(option, index) in options"
                :id="option.id || `${baseId}-option-${index}`"
                :key="option.value"
                :disabled="option.disabled"
                :model-value="model.includes(option.value)"
                :name="name"
                :value="option.value"
                @update:model-value="setChecked(option.value, $event)">
                {{ option.text }}
            </es-form-checkbox>
        </slot>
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
            <!-- a group of checkboxes doesn't support aria-invalid, so the message itself says it's an error -->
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

.es-form-checkbox-group.is-invalid :deep(.custom-control-input:not(:disabled) ~ .custom-control-label)::before {
    border-color: variables.$danger;
}
</style>
