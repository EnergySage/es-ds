<script setup lang="ts">
const { $prism } = useNuxtApp();
const compCode = ref('');
const docCode = ref('');

onMounted(async () => {
    if ($prism) {
        const compSource = await import('@energysage/es-ds-components/app/components/es-verification-code.vue?raw');
        const docSource = await import('./verification-code.vue?raw');

        compCode.value = $prism.normalizeCode(compSource.default);
        docCode.value = $prism.normalizeCode(docSource.default);
        $prism.highlight();
    }
});

const propTableRows = [
    ['v-model', 'Array', 'n/a', 'Required. The digits entered so far, one per item.'],
    [
        'label',
        'String',
        'undefined',
        'Optional. Tells people what to enter. Without one, screen readers hear "Verification code".',
    ],
    ['charCount', 'Number', '5', 'Optional. How many digits the code has.'],
    ['id', 'String', 'generated', "Optional. The group's id."],
    ['disabled', 'Boolean', 'false', 'Optional. Prevents the code from being changed.'],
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
        'Optional. Specifies the validity of the code. Can be true (success), false (error), or null (default).',
    ],
];

// Name, Slot props, Description
const slotTableRows = [
    ['message', 'n/a', 'Helper text shown below the boxes.'],
    ['errorMessage', 'n/a', "Error message shown below the boxes when 'state' is false."],
];

const wrongCode = ref(['1', '2', '3', '4', '5']);
const code = ref<Array<string>>([]);
const isSubmitInProgress = ref(false);

const charCount: number = 5;

const isValid = () => {
    if (code.value && code.value.length === charCount) {
        return true;
    }
    return false;
};

const randomCode = () => {
    // Randomly generates an array of numbers 0-9
    const rand = Array.from({ length: charCount }, () => Math.floor(Math.random() * 10).toString());

    isSubmitInProgress.value = true;
    setTimeout(() => {
        isSubmitInProgress.value = false;
    }, 1000);
    return rand;
};
</script>

<template>
    <div>
        <h1>Verification code</h1>
        <p class="mb-500">Lets someone type or paste a code they were sent, with one box for each digit.</p>
        <h2>Basic example</h2>
        <es-verification-code
            v-model="code"
            label="Enter the code we texted you"
            :char-count="charCount"
            :disabled="isSubmitInProgress" />
        <es-row class="my-200 align-items-center">
            <es-col
                class="text-nowrap mb-100 mb-lg-0"
                cols="12"
                lg="6">
                <dl class="row">
                    <dd class="col-4 mr-50 mr-lg-0">Code:</dd>
                    <dt class="col-8">
                        {{ code }}
                    </dt>
                    <dd class="col-4 mr-50 mr-lg-0">Code(string):</dd>
                    <dt class="col-8">
                        {{ code.join('') }}
                    </dt>
                    <dd class="col-4 mr-50 mr-lg-0">Valid:</dd>
                    <dt class="col-8">
                        {{ isValid() }}
                    </dt>
                </dl>
            </es-col>
            <es-col
                class="text-nowrap mb-lg-0 mb-100"
                cols="12"
                lg="6">
                <es-button
                    class="mr-1"
                    :disabled="isSubmitInProgress"
                    @click="code = randomCode()">
                    random code
                </es-button>
                <es-button
                    outline
                    :disabled="isSubmitInProgress"
                    @click="code = []">
                    clear code
                </es-button>
            </es-col>
        </es-row>

        <div class="my-500">
            <h2>Error state</h2>
            <p>Check the code once all the digits are in. Here, every full code is wrong.</p>
            <es-verification-code
                v-model="wrongCode"
                label="Enter the code we texted you"
                required
                :char-count="charCount"
                :state="wrongCode.length === charCount ? false : null">
                <template #errorMessage> That code didn't match. Please check it and try again. </template>
            </es-verification-code>
        </div>

        <div class="mb-500">
            <h2>EsVerificationCode props</h2>
            <ds-prop-table :rows="propTableRows" />
        </div>

        <div class="mb-500">
            <h2>EsVerificationCode slots</h2>
            <ds-prop-table
                :columns="['Name', 'Slot props', 'Description']"
                :rows="slotTableRows"
                :widths="{ md: ['3', '3', '6'] }" />
        </div>

        <ds-doc-source
            :comp-code="compCode"
            comp-source="es-ds-components/src/lib-components/es-verification-code.vue"
            :doc-code="docCode"
            doc-source="es-ds-docs/pages/molecules/verification-code.vue" />
    </div>
</template>
