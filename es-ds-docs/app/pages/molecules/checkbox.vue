<script setup lang="ts">
import { ref } from 'vue';

const fruits = [
    { key: 'apple', name: 'Apple' },
    { key: 'banana', name: 'Banana' },
    { key: 'cherry', name: 'Cherry' },
];
const selectedFruits = ref(['banana']);

const allFruitsSelected = computed({
    get: () => selectedFruits.value.length === fruits.length,
    set: (isChecked) => {
        selectedFruits.value = isChecked ? fruits.map((fruit) => fruit.key) : [];
    },
});
const someFruitsSelected = computed(() => selectedFruits.value.length > 0 && !allFruitsSelected.value);

const upgrades = [
    { text: 'Solar panels', value: 'solar' },
    { text: 'Home battery', value: 'battery' },
    { text: 'Heat pump', value: 'heat-pump' },
    { text: 'EV charger', value: 'ev-charger' },
];
const selectedUpgrades = ref<string[]>([]);
const requiredUpgrades = ref<string[]>([]);

const wantsTextUpdates = ref(false);
const wantsNewsletter = ref(false);
const agreedToTerms = ref(false);

// Name, Type, Default, Description
const checkboxGroupPropTableRows = [
    ['label', 'String', 'n/a', 'Required. The question or title for the group.'],
    [
        'options',
        'Array',
        'undefined',
        'Optional. Must provide if not using the default slot. Each option has a text and a value, and can have an id and disabled.',
    ],
    [
        'v-model',
        'Array',
        '[]',
        'Optional. The values of the checked options. Used with the options prop; checkboxes in the default slot use their own v-model.',
    ],
    ['name', 'String', 'undefined', 'Optional. The name for each checkbox. Used with the options prop.'],
    ['id', 'String', 'generated', "Optional. The group's id."],
    [
        'required',
        'Boolean',
        'false',
        'Optional. Shows a red asterisk next to the label and makes a default error message available.',
    ],
    [
        'state',
        'Boolean | null',
        'null',
        'Optional. Specifies the validity of the group. Can be true (success), false (error), or null (default).',
    ],
];

// Name, Slot props, Description
const checkboxGroupSlotTableRows = [
    ['default', 'options', 'The checkboxes to show. Use this instead of the options prop.'],
    ['message', 'n/a', 'Helper text shown below the options.'],
    ['errorMessage', 'n/a', "Error message shown below the options when 'state' is false."],
];

// Name, Type, Default, Description
const checkboxPropTableRows = [
    ['id', 'String', 'n/a', 'Required. Links the label to the checkbox.'],
    [
        'v-model',
        'Boolean | Array',
        'false',
        'Optional. Whether the checkbox is checked. Checkboxes in a group can share one array instead, which holds the values of the checked ones.',
    ],
    [
        'value',
        'String | Number',
        'n/a',
        'Optional. What the checkbox adds to the array when checked. Required when the v-model is an array.',
    ],
    ['disabled', 'Boolean', 'false', 'Optional. Prevents the checkbox from being changed.'],
    ['indeterminate', 'Boolean', 'false', 'Optional. Shows a dash, for when only some of a set are checked.'],
    [
        'required',
        'Boolean',
        'false',
        'Optional. Shows a red asterisk after the label and makes a default error message available. For a set of checkboxes, use the required prop on the group instead.',
    ],
    [
        'state',
        'Boolean | null',
        'null',
        'Optional. Specifies the validity of the checkbox. Can be true (success), false (error), or null (default).',
    ],
];

// Name, Slot props, Description
const checkboxSlotTableRows = [
    ['default', 'n/a', 'The label.'],
    ['message', 'n/a', 'Helper text shown below the label.'],
    ['errorMessage', 'n/a', "Error message shown below the label when 'state' is false."],
];

const { $prism } = useNuxtApp();
const compCode = ref('');
const groupCompCode = ref('');
const docCode = ref('');
onMounted(async () => {
    if ($prism) {
        const compSource = await import('@energysage/es-ds-components/app/components/es-form-checkbox.vue?raw');

        const groupCompSource =
            await import('@energysage/es-ds-components/app/components/es-form-checkbox-group.vue?raw');
        const docSource = await import('./checkbox.vue?raw');

        compCode.value = $prism.normalizeCode(compSource.default);
        groupCompCode.value = $prism.normalizeCode(groupCompSource.default);
        docCode.value = $prism.normalizeCode(docSource.default);
        $prism.highlight();
    }
});
</script>

<template>
    <div>
        <h1>Checkbox</h1>

        <div class="my-500">
            <h2>Basic example</h2>
            <es-form-checkbox-group label="Which fruits would you like in your welcome box?">
                <es-form-checkbox
                    v-for="fruit in fruits"
                    :id="`basic-${fruit.key}`"
                    :key="fruit.key"
                    v-model="selectedFruits"
                    name="basic"
                    :value="fruit.key">
                    {{ fruit.name }}
                </es-form-checkbox>
            </es-form-checkbox-group>
        </div>

        <div class="my-500">
            <h2>Context message</h2>
            <es-form-checkbox-group label="Which fruits would you like in your welcome box?">
                <es-form-checkbox
                    v-for="fruit in fruits"
                    :id="`context-message-${fruit.key}`"
                    :key="fruit.key"
                    v-model="selectedFruits"
                    name="context-message"
                    :value="fruit.key">
                    {{ fruit.name }}
                </es-form-checkbox>
                <template #message> We'll pack one of each fruit you choose. </template>
            </es-form-checkbox-group>
        </div>

        <div class="my-500">
            <h2>Explaining each option</h2>
            <es-form-checkbox-group label="How should we keep in touch?">
                <es-form-checkbox
                    id="text-updates"
                    v-model="wantsTextUpdates">
                    Text messages
                    <template #message> Only when an installer replies to you. </template>
                </es-form-checkbox>
                <es-form-checkbox
                    id="newsletter"
                    v-model="wantsNewsletter">
                    Newsletter
                    <template #message> Solar news and savings tips, once a month. </template>
                </es-form-checkbox>
            </es-form-checkbox-group>
        </div>

        <div class="my-500">
            <h2>Disabled</h2>
            <es-form-checkbox-group label="Which fruits would you like in your welcome box?">
                <es-form-checkbox
                    v-for="fruit in fruits"
                    :id="`disabled-${fruit.key}`"
                    :key="fruit.key"
                    v-model="selectedFruits"
                    name="disabled"
                    :value="fruit.key"
                    disabled>
                    {{ fruit.name }}
                </es-form-checkbox>
            </es-form-checkbox-group>
        </div>

        <div class="my-500">
            <h2>Indeterminate</h2>
            <es-form-checkbox-group label="Which fruits would you like in your welcome box?">
                <es-form-checkbox
                    id="select-all"
                    v-model="allFruitsSelected"
                    :indeterminate="someFruitsSelected">
                    Select all
                </es-form-checkbox>
                <div class="ml-100">
                    <es-form-checkbox
                        v-for="fruit in fruits"
                        :id="`indeterminate-${fruit.key}`"
                        :key="fruit.key"
                        v-model="selectedFruits"
                        name="indeterminate"
                        :value="fruit.key">
                        {{ fruit.name }}
                    </es-form-checkbox>
                </div>
            </es-form-checkbox-group>
        </div>

        <div class="my-500">
            <h2>Using options prop</h2>
            <es-form-checkbox-group
                v-model="selectedUpgrades"
                label="Which upgrades are you interested in?"
                name="upgrades"
                :options="upgrades" />
            <div>selected: {{ selectedUpgrades }}</div>
        </div>

        <div class="my-500">
            <h2>Error state</h2>
            <es-form-checkbox-group
                v-model="requiredUpgrades"
                label="Which upgrades would you like quotes for?"
                name="requiredUpgrades"
                :options="upgrades"
                required
                :state="requiredUpgrades.length > 0">
                <template #errorMessage> Please choose at least one upgrade. </template>
            </es-form-checkbox-group>
        </div>

        <div class="my-500">
            <h2>Error state for a single checkbox</h2>
            <es-form-checkbox
                id="agreed-to-terms"
                v-model="agreedToTerms"
                required
                :state="agreedToTerms">
                I have read and agree to the Terms of Use
                <template #errorMessage> Please agree to the Terms of Use to continue. </template>
            </es-form-checkbox>
        </div>

        <div class="mb-500">
            <h2>EsFormCheckboxGroup props</h2>
            <ds-prop-table :rows="checkboxGroupPropTableRows" />
        </div>

        <div class="mb-500">
            <h2>EsFormCheckboxGroup slots</h2>
            <ds-prop-table
                :columns="['Name', 'Slot props', 'Description']"
                :rows="checkboxGroupSlotTableRows"
                :widths="{ md: ['3', '3', '6'] }" />
        </div>

        <div class="mb-500">
            <h2>EsFormCheckbox props</h2>
            <ds-prop-table :rows="checkboxPropTableRows" />
        </div>

        <div class="mb-500">
            <h2>EsFormCheckbox slots</h2>
            <ds-prop-table
                :columns="['Name', 'Slot props', 'Description']"
                :rows="checkboxSlotTableRows"
                :widths="{ md: ['3', '3', '6'] }" />
        </div>

        <ds-doc-source
            comp-title="Checkbox group component"
            :comp-code="groupCompCode"
            comp-source="es-ds-components/components/es-form-checkbox-group.vue" />

        <ds-doc-source
            comp-title="Checkbox component"
            :comp-code="compCode"
            comp-source="es-ds-components/components/es-form-checkbox.vue"
            :doc-code="docCode"
            doc-source="es-ds-docs/pages/molecules/checkbox.vue" />
    </div>
</template>
