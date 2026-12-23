<script setup lang="ts">
interface IProps {
    name: string;
    value: any;
    // Links the label to the input; generated when not given.
    id?: string;
    disabled?: boolean;
    inline?: boolean;
    displayName?: string;
}

const props = withDefaults(defineProps<IProps>(), {
    id: undefined,
    disabled: false,
    inline: false,
    displayName: '',
});

const generatedId = useId();
const inputId = computed(() => props.id || generatedId);

// Similar to the API of https://bootstrap-vue.org/docs/components/form-radio#changing-the-option-field-names
// the value can be a string, number, or simple object. Avoid using complex types in values.

const model = defineModel<any>();
const isChecked = computed(() => props.value === model.value);

const errorId = inject(ES_RADIO_GROUP_ERROR_ID_KEY, () => undefined);
</script>

<template>
    <div
        class="custom-control custom-radio"
        :class="{ 'custom-control-inline': props.inline }">
        <!-- A click on the label, or an arrow key, changes the input, which updates the v-model once -->
        <input
            :id="inputId"
            :aria-describedby="errorId()"
            :checked="isChecked"
            class="custom-control-input"
            :disabled="props.disabled"
            :name="props.name"
            type="radio"
            :value="props.value"
            @change="model = props.value" />
        <label
            class="custom-control-label"
            :for="inputId">
            <slot>
                {{ displayName }}
            </slot>
        </label>
    </div>
</template>
