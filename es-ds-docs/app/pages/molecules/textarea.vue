<script setup lang="ts">
const docTextarea = ref('');
const successValue = ref('My experience was great!');

const { $prism } = useNuxtApp();
const compCode = ref('');
const docCode = ref('');

onMounted(async () => {
    if ($prism) {
        const compSource = await import('@energysage/es-ds-components/app/components/es-form-textarea.vue?raw');

        const docSource = await import('./textarea.vue?raw');

        compCode.value = $prism.normalizeCode(compSource.default);
        docCode.value = $prism.normalizeCode(docSource.default);
        $prism.highlight();
    }
});

const propTableRows = [
    ['id', 'String', 'n/a', 'Required. The id of the input.'],
    ['v-model', 'String', 'n/a', 'Required. The v-model directive binds the input to a data property.'],
    ['disabled', 'Boolean', 'false', 'Specifies that the input should be disabled.'],
    ['required', 'Boolean', 'false', 'Specifies that the input is required.'],
    [
        'state',
        'Boolean',
        'null',
        'Specifies the validity of the input. Can be true (success), false (error), or null (default).',
    ],
];
</script>

<template>
    <div>
        <h1>Textarea</h1>
        <p>
            When using a form textarea, please ensure that the label style is
            <nuxt-link
                href="https://apastyle.apa.org/style-grammar-guidelines/capitalization/sentence-case"
                target="_blank">
                Sentence case.
            </nuxt-link>
        </p>

        <es-row class="my-500">
            <es-col
                cols="12"
                lg="6">
                <h2>Basic example</h2>
                <es-form-textarea
                    id="basic-example"
                    v-model="docTextarea">
                    <template #label> Notes </template>
                </es-form-textarea>
            </es-col>
        </es-row>

        <es-row class="my-500">
            <es-col
                cols="12"
                lg="6">
                <h2>Required</h2>
                <es-form-textarea
                    id="required-example"
                    v-model="docTextarea"
                    required>
                    <template #label> Notes </template>
                </es-form-textarea>
            </es-col>
        </es-row>

        <es-row class="my-500">
            <es-col
                cols="12"
                lg="6">
                <h2>Error state</h2>
                <es-form-textarea
                    id="error-example"
                    v-model="docTextarea"
                    required
                    :state="false">
                    <template #label> Notes </template>
                    <template #errorMessage> This field is required. </template>
                </es-form-textarea>
            </es-col>
        </es-row>

        <es-row class="my-500">
            <es-col
                cols="12"
                lg="6">
                <h2>Error state with message</h2>
                <es-form-textarea
                    id="error-message-example"
                    v-model="docTextarea"
                    required
                    :state="false">
                    <template #label> Notes </template>
                    <template #message> Installers will see these notes. </template>
                    <template #errorMessage> This field is required. </template>
                </es-form-textarea>
            </es-col>
        </es-row>

        <es-row class="my-500">
            <es-col
                cols="12"
                lg="6">
                <h2>Success state</h2>
                <es-form-textarea
                    id="success-example"
                    v-model="successValue"
                    required
                    :state="true">
                    <template #label> Notes </template>
                    <template #errorMessage> This field is required. </template>
                </es-form-textarea>
            </es-col>
        </es-row>

        <es-row class="my-500">
            <es-col
                cols="12"
                lg="6">
                <h2>Success state with message</h2>
                <es-form-textarea
                    id="success-message-example"
                    v-model="successValue"
                    required
                    :state="true">
                    <template #label> Notes </template>
                    <template #message> Please enter your notes. </template>
                    <template #errorMessage> This field is required. </template>
                    <template #successMessage> Your notes have been entered successfully. </template>
                </es-form-textarea>
            </es-col>
        </es-row>

        <es-row class="my-500">
            <es-col
                cols="12"
                lg="6">
                <h2>Disabled state</h2>
                <es-form-textarea
                    id="disabled-example"
                    v-model="docTextarea"
                    disabled>
                    <template #label> Notes </template>
                </es-form-textarea>
            </es-col>
        </es-row>

        <es-row class="my-500">
            <es-col
                cols="12"
                lg="6">
                <h2>Context message</h2>
                <es-form-textarea
                    id="context-message-example"
                    v-model="docTextarea"
                    required>
                    <template #label> Notes </template>
                    <template #message> Please enter your notes. </template>
                    <template #errorMessage> This field is required. </template>
                    <template #successMessage> Your notes have been entered successfully. </template>
                </es-form-textarea>
            </es-col>
        </es-row>

        <div class="my-500">
            <h2>Messages and screen readers</h2>
            <p>
                Whichever of the help, error and success messages are showing are read out by screen readers along with
                the field, after its label, in that order. The help message stays visible alongside an error or success
                message, so the hint is still there when it's most needed. Each message is linked to the textarea with
                <code>aria-describedby</code>, using an id built from the textarea's id: <code>[id]-message</code>,
                <code>[id]-error</code> and <code>[id]-success</code>.
            </p>
            <p>
                A required field is announced as required by screen readers through <code>aria-required</code> on the
                textarea, so the red asterisk is hidden from them. The browser's own required check is left off, so
                your form's validation decides when to show the error.
            </p>
            <p>
                There is no need to link these messages to the textarea yourself. If you pass your own
                <code>aria-describedby</code> to point at other text, it is kept and read first.
            </p>
        </div>

        <div class="mb-500">
            <h2>EsFormTextarea props</h2>
            <ds-prop-table :rows="propTableRows" />
        </div>

        <ds-doc-source
            :comp-code="compCode"
            comp-source="es-ds-components/components/es-form-textarea.vue"
            :doc-code="docCode"
            doc-source="es-ds-docs/pages/molecules/textarea.vue" />
    </div>
</template>
