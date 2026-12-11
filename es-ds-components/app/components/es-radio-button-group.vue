<script setup lang="ts">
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

    modelValue?: any;
}
const props = withDefaults(defineProps<IProps>(), {
    id: undefined,
    inline: false,
    name: '',
    options: undefined,
    modelValue: undefined,
});

defineEmits(['update:model-value']);

const generatedLegendId = useId();
const legendId = computed(() => (props.id ? `${props.id}-legend` : generatedLegendId));
</script>

<template>
    <fieldset
        :id="id"
        class="form-group">
        <legend
            :id="legendId"
            class="font-size-100"
            tabindex="-1">
            {{ props.label }}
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
    </fieldset>
</template>
