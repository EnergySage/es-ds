<script setup lang="ts">
const columnWidths = {
    md: ['3', '2', '7'],
};

const propTableRows = [
    [
        'uploadUrls',
        'Object',
        'n/a',
        'An array of objects with name, uploadUrl, and additionalFields (optional) as fields.',
    ],
    [
        'fileTypes',
        'Array',
        '[]',
        'The MIME types to accept. Can include image/jpeg, image/png, image/gif and application/pdf. An empty array ' +
            'accepts all four.',
    ],
    [
        'maxFileSizeMb',
        'Number',
        '25',
        'Max file size in MB. This is per file. Any file that exceeds this size will not be uploaded.',
    ],
    [
        'compact',
        'Boolean',
        'false',
        'Puts the icon, title and button in one row on desktop, which makes the box shorter.',
    ],
    [
        'multiple',
        'Boolean',
        'true',
        'When true, allows multiple file selection. When false, restricts to single file selection.',
    ],
    ['label', 'String', 'undefined', 'What to upload. Shown above the box. Needed when the file is required.'],
    [
        'required',
        'Boolean',
        'false',
        'Shows a red asterisk next to the label, so it needs one, and makes a default error message available.',
    ],
    [
        'state',
        'Boolean | null',
        'undefined',
        'Specifies the validity of the input. Can be true (success), false (error), or null (not checked yet).',
    ],
];

// Name, Slot props, Description
const slotTableRows = [
    [
        'cta',
        'n/a',
        "Title shown with the button. Says 'Upload your files' if you leave it out, or 'Upload your file' when only " +
            'one is allowed. Also read out as the name of the box when there is no label.',
    ],
    ['buttonText', 'n/a', 'The text of the button.'],
    ['helpText', 'n/a', 'Helper text shown below the button, such as the file types you accept.'],
    [
        'privacyText',
        'n/a',
        'A short note about who will see the file. Shown with a lock at the bottom of the box, and read out with the button.',
    ],
    ['errorMessage', 'n/a', "Error message shown below the box when 'state' is false."],
];

// error state example
const receiptError = ref('Please add your receipt.');
const onReceiptTooBig = (fileName: string) => {
    receiptError.value = `${fileName} is too big. Please choose a file up to 1 MB.`;
};
const onReceiptWrongType = (fileName: string) => {
    receiptError.value = `${fileName} isn't a PDF or PNG. Please choose another file.`;
};

const fileUploadEventListeners = [
    {
        name: '@fileSizeError',
        payload: 'String',
        description:
            'If a file picked exceeds the max file size defined as a prop, this event is ' +
            'emitted. The payload is the name of the file.',
    },
    {
        name: '@fileIsAFolderError',
        payload: 'String',
        description: 'If the user tries to upload a folder.',
    },
    {
        name: '@fileTypeError',
        payload: 'String',
        description:
            'If the file type of a file picked is not in the fileTypes array defined as a ' +
            'prop, this event is emitted. The payload is the name of the file that was not accepted.',
    },
    {
        name: '@readyToUpload',
        payload: 'Array',
        description:
            'If the files picked do not exceed the max file size defined as a prop, this ' +
            'event is emitted. The payload is an array of file objects ready to be uploaded.',
    },
    {
        name: '@uploadSuccess',
        payload: 'String',
        description:
            'If the upload for a given file is successful, this event is emitted. The payload is the ' +
            'name of the file that was successfully uploaded.',
    },
    {
        name: '@uploadFailure',
        payload: 'Object',
        description:
            'If the upload for a given file fails, this event is emitted. The payload is an object ' +
            'with the fields name and message.',
    },
    {
        name: '@fileDataRead',
        payload: 'Object',
        description:
            'Used for a file thumbnail preview. This is the callback for the FileReader onload ' +
            'event (a file has finished being read locally into the browser as an encoded string). The payload ' +
            'is an object with the fields name, size, type, and data.',
    },
];

const exposedMethods = [
    ['clear', 'none', 'Clears the value of the file input.'],
    ['openFilePicker', 'none', 'Opens the system file picker dialog.'],
];

const { $prism } = useNuxtApp();
const compCode = ref('');
const docCode = ref('');

onMounted(async () => {
    if ($prism) {
        const compSource = await import('@energysage/es-ds-components/app/components/es-file-input.vue?raw');

        const docSource = await import('./file-input.vue?raw');

        compCode.value = $prism.normalizeCode(compSource.default);
        docCode.value = $prism.normalizeCode(docSource.default);
        $prism.highlight();
    }
});

const url = ref('');
let fileObjects: File[] = [];
const uploadUrls: Ref<{ name: string; uploadUrl: string }[]> = ref([]);
const events: Ref<{ msg: string; variant: string; show: boolean }[]> = ref([]);

const onSubmit = () => {
    uploadUrls.value = fileObjects.map(({ name }) => ({
        name,
        uploadUrl: url.value,
    }));
};

const fileTypeError = (fileName: string) => {
    events.value.push({ msg: `fileTypeError for file: ${fileName}`, variant: 'danger', show: true });
};

const fileIsAFolderError = () => {
    events.value.push({ msg: 'fileIsAFolderError', variant: 'danger', show: true });
};

const readyToUpload = (fileUploads: File[]) => {
    fileObjects = fileUploads;
    events.value.push({ msg: `readyToUpload for ${fileUploads.length} file(s)`, variant: 'success', show: true });
};

const uploadSuccess = (fileName: string) => {
    events.value.push({ msg: `uploadSuccess for file: ${fileName}`, variant: 'success', show: true });
};

const uploadFailure = (fileNameAndMessage: { name: string; message: string }) => {
    events.value.push({
        msg: `uploadFailure for file: ${fileNameAndMessage.name}. Message: ${fileNameAndMessage.message}`,
        variant: 'danger',
        show: true,
    });
};

const fileDataRead = (file: File) => {
    events.value.push({
        msg: `fileDataRead for file: ${file.name} type: ${file.type} size: ${file.size}`,
        variant: 'success',
        show: true,
    });
};
const fileSizeError = (fileName: string) => {
    events.value.push({
        msg: `fileSizeError: exceeded max file size for file ${fileName}`,
        variant: 'danger',
        show: true,
    });
};

// hidden file input example
const hiddenInputFile: Ref<File | undefined> = ref(undefined);
const hiddenInputRef = useTemplateRef('hiddenInput');

const handleHiddenInputReadyToUpload = (fileUploads: File[]) => {
    if (fileUploads?.length) {
        hiddenInputFile.value = fileUploads[0];
    }
};

const handleHiddenInputFileClear = () => {
    if (hiddenInputRef.value) {
        hiddenInputRef.value.clear();
        hiddenInputFile.value = undefined;
    }
};

const handleClickHiddenInputButton = () => {
    if (hiddenInputRef.value) {
        hiddenInputRef.value.openFilePicker();
    }
};
</script>

<template>
    <div>
        <h1>File input</h1>

        <div class="my-500">
            <h2 class="mb-50">Basic example</h2>
            <p>By default, file input allows uploading multiple files.</p>
            <es-file-input
                :upload-urls="uploadUrls"
                :max-file-size-mb="10"
                :file-types="['image/png', 'application/pdf']"
                @file-size-error="fileSizeError"
                @file-type-error="fileTypeError"
                @file-is-a-folder-error="fileIsAFolderError"
                @ready-to-upload="readyToUpload"
                @upload-success="uploadSuccess"
                @upload-failure="uploadFailure"
                @file-data-read="fileDataRead">
                <template #helpText>
                    <p class="mb-0 mt-100">PDF or PNG, up to 10 MB each</p>
                </template>
            </es-file-input>
        </div>
        <div class="mb-500">
            <h2 class="mb-50">Compact</h2>
            <p class="mb-150">
                This layout has the title and button share a row on medium screens and up. The privacy message is read
                out with the button, so keep it to one short sentence without links. This also demonstrates how to only
                allow one file to be selected.
            </p>
            <es-file-input
                compact
                :file-types="['image/png', 'application/pdf']"
                :max-file-size-mb="10"
                :multiple="false"
                @file-size-error="fileSizeError"
                @file-type-error="fileTypeError"
                @file-is-a-folder-error="fileIsAFolderError"
                @ready-to-upload="readyToUpload">
                <template #cta>
                    <p class="font-size-400 font-weight-bold mb-0">Upload a file</p>
                </template>
                <template #helpText>
                    <p class="mb-0 mt-100">PDF or PNG, up to 10 MB</p>
                </template>
                <template #privacyText>Your file is shared only with your installers and EnergySage</template>
            </es-file-input>
        </div>
        <div class="mb-500">
            <h2 class="mb-50">Accepted file types</h2>
            <p class="mb-150">
                The file types allowed by the file input can be customized, and the help text can be updated to
                describe what the input can take.
            </p>
            <es-file-input
                :file-types="['image/jpeg', 'image/png']"
                :max-file-size-mb="10"
                @file-size-error="fileSizeError"
                @file-type-error="fileTypeError"
                @file-is-a-folder-error="fileIsAFolderError"
                @ready-to-upload="readyToUpload">
                <template #helpText>
                    <p class="mb-0 mt-100">JPEG or PNG, up to 10 MB each</p>
                </template>
            </es-file-input>
        </div>
        <div class="mb-500">
            <h2 class="mb-50">Error state</h2>
            <p class="mb-150">
                Say what went wrong and how to fix it. Try choosing a file over 1 MB, or dragging in one that isn't a
                PDF or PNG. Add a label when the file is required or is one of several fields in a form, and otherwise
                let the title in the box say what to upload.
            </p>
            <es-file-input
                label="Your receipt"
                :file-types="['image/png', 'application/pdf']"
                :max-file-size-mb="1"
                :multiple="false"
                required
                :state="!receiptError"
                @file-size-error="onReceiptTooBig"
                @file-type-error="onReceiptWrongType"
                @ready-to-upload="receiptError = ''">
                <template #helpText>
                    <p class="mb-0 mt-100">PDF or PNG, up to 1 MB</p>
                </template>
                <template #errorMessage>
                    {{ receiptError }}
                </template>
            </es-file-input>
        </div>
        <div class="mb-500">
            <h2 class="mb-50">Hidden input opened via link button</h2>
            <p class="mb-150">
                In space-constrained areas, you can allow file upload with just an inline link button by making use of
                the <code>openFilePicker</code> exposed by the file input. If you put a template ref on the file
                picker, you'll be able to call <code>openFilePicker</code> from any button's click handler.
            </p>
            <p>
                Have a file handy? You can
                <es-button
                    inline
                    variant="link"
                    @click="handleClickHiddenInputButton">
                    upload your file
                </es-button>
                to send it to us.
            </p>
            <div class="d-none">
                <es-file-input
                    ref="hiddenInput"
                    :file-types="['image/png', 'application/pdf']"
                    :max-file-size-mb="10"
                    :multiple="false"
                    @file-size-error="fileSizeError"
                    @file-type-error="fileTypeError"
                    @ready-to-upload="handleHiddenInputReadyToUpload" />
            </div>
            <div
                v-if="!!hiddenInputFile"
                class="d-none d-md-block">
                <es-form-msg
                    variant="success"
                    :show="true"
                    :timeout="999999"
                    class="w-100 mb-0 mt-200"
                    @hidden="handleHiddenInputFileClear">
                    <p class="mb-0">
                        <span class="d-block pb-50 font-weight-bold">{{ hiddenInputFile?.name }}</span> Thanks for
                        uploading the file.
                    </p>
                </es-form-msg>
            </div>
        </div>
        <div
            v-if="fileObjects.length"
            class="mb-500">
            <h2 class="mb-200">Upload links</h2>
            <form @submit.stop.prevent="onSubmit">
                <es-form-input
                    id="basicExample"
                    v-model="url">
                    <template #label> Where should I upload? </template>
                </es-form-input>
                <div class="d-flex flex-grow-1 justify-content-end mt-100">
                    <es-button
                        type="submit"
                        class="w-100 w-lg-auto">
                        <span class="position-relative d-inline-block w-100"> Submit </span>
                    </es-button>
                </div>
            </form>
        </div>
        <div v-if="events.length">
            <h2 class="mb-200">Emitted events</h2>
            <es-form-msg
                v-for="(event, index) in events"
                :key="index"
                :variant="event.variant"
                :show="event.show"
                :timeout="60"
                @hidden="event.show = false">
                {{ event.msg }}
            </es-form-msg>
        </div>
        <div class="mb-500">
            <h2>EsFileInput props</h2>
            <ds-prop-table :rows="propTableRows" />
        </div>
        <div class="mb-500">
            <h2>EsFileInput slots</h2>
            <ds-prop-table
                :columns="['Name', 'Slot props', 'Description']"
                :rows="slotTableRows"
                :widths="{ md: ['3', '3', '6'] }" />
        </div>
        <div class="mb-500">
            <h2>EsFileInput event listeners</h2>
            <ds-responsive-table>
                <ds-responsive-table-row
                    v-for="eventListener in fileUploadEventListeners"
                    :key="eventListener.name">
                    <ds-responsive-table-column :md="columnWidths.md[0]">
                        <template #name> Name </template>
                        <template #value>
                            <code>{{ eventListener.name }}</code>
                        </template>
                    </ds-responsive-table-column>
                    <ds-responsive-table-column :md="columnWidths.md[1]">
                        <template #name> Payload </template>
                        <template #value>
                            <code>{{ eventListener.payload }}</code>
                        </template>
                    </ds-responsive-table-column>
                    <ds-responsive-table-column :md="columnWidths.md[2]">
                        <template #name> Descriptions </template>
                        <template #value>
                            {{ eventListener.description }}
                        </template>
                    </ds-responsive-table-column>
                </ds-responsive-table-row>
            </ds-responsive-table>
        </div>
        <div class="mb-500">
            <h2>EsFileInput exposed methods</h2>
            <ds-prop-table
                :columns="['Name', 'Arguments', 'Description']"
                :rows="exposedMethods"
                :widths="{
                    md: ['3', '2', '7'],
                }" />
        </div>
        <ds-doc-source
            :comp-code="compCode"
            comp-source="es-ds-components/components/es-file-input.vue"
            :doc-code="docCode"
            doc-source="es-ds-docs/pages/molecules/file-input.vue" />
    </div>
</template>
