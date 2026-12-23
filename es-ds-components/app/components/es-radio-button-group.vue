<script setup lang="ts">
// The fieldset binds $attrs itself, so that a consumer's aria-describedby joins the group's own instead of replacing it.
// Its role is radiogroup because a fieldset's own group role doesn't support aria-required or aria-invalid.
defineOptions({
    inheritAttrs: false,
});

interface IOptions {
    id?: string;
    text: string;

    value: any;
    disabled?: boolean;
}

interface IProps {
    // For jump links to the group; its legend gets `${id}-legend`, a focusable target for those links.
    id?: string;
    label: string;
    name?: string;
    options?: IOptions[];
    inline?: boolean;
    required?: boolean;
    // false shows the error; null and true don't
    state?: boolean | null;

    modelValue?: any;
}
const props = withDefaults(defineProps<IProps>(), {
    id: undefined,
    inline: false,
    name: '',
    options: undefined,
    required: false,
    state: null,
    modelValue: undefined,
});

defineEmits(['update:model-value']);

const attrs = useAttrs();
const slots = useSlots();

const generatedId = useId();
const baseId = computed(() => props.id || generatedId);

const hasError = () => !!slots.errorMessage;
const showsMessage = () => !!slots.message;
const showsError = () => props.state === false && (hasError() || props.required);

provide(ES_RADIO_GROUP_ERROR_ID_KEY, () => (showsError() ? `${baseId.value}-error` : undefined));

// The hint is read out with the group's name, after anything the consumer linked with its own aria-describedby.
const describedBy = () =>
    [attrs['aria-describedby'], showsMessage() && `${baseId.value}-message`].filter(Boolean).join(' ') || undefined;
</script>

<template>
    <fieldset
        :id="id"
        v-bind="$attrs"
        :aria-describedby="describedBy()"
        :aria-invalid="state === false || undefined"
        :aria-labelledby="`${baseId}-legend`"
        :aria-required="required || undefined"
        class="es-radio-button-group form-group"
        :class="{ 'is-invalid': state === false }"
        role="radiogroup">
        <legend
            :id="`${baseId}-legend`"
            class="font-size-100"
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
        <slot :options="options">
            <es-radio-button
                v-for="option in options"
                :id="option.id"
                :key="option.value"
                :disabled="option?.disabled || false"
                :name="props.name"
                :value="option.value"
                :model-value="props.modelValue"
                :inline="props.inline || false"
                :display-name="option.text"
                @update:model-value="$emit('update:model-value', option.value)" />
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
            <slot
                v-if="hasError()"
                name="errorMessage" />
            <template v-else> This field is required. </template>
        </small>
    </fieldset>
</template>

<style lang="scss" scoped>
@use '@energysage/es-ds-styles/scss/variables' as variables;

.es-radio-button-group.is-invalid :deep(.custom-control-input:not(:disabled) ~ .custom-control-label)::before {
    border-color: variables.$danger;
}
</style>
