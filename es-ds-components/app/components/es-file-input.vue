<script setup lang="ts">
interface UploadInfo {
    name: string;
    uploadUrl: string;
    additionalFields?: object;
}

interface Props {
    // puts the icon, title and button in one row on medium screens and up
    compact?: boolean;
    // MIME types, limited to the ones in mime-type-finder.ts. an empty list accepts all of those
    fileTypes?: string[];
    // shown above the box, and read out as the name of the group
    label?: string;
    // per file
    maxFileSizeMb?: number;
    multiple?: boolean;
    // shows "This field is required." when state is false and there is no errorMessage
    required?: boolean;
    // false shows the errorMessage; null and true don't
    state?: boolean | null;
    uploadUrls?: UploadInfo[];
}

const props = withDefaults(defineProps<Props>(), {
    compact: false,
    fileTypes: () => [],
    label: undefined,
    maxFileSizeMb: 25,
    multiple: true,
    required: false,
    state: null,
    uploadUrls: () => [],
});

let currentFiles: Array<File> = [];
const box = ref<{ clear: () => void; openFilePicker: () => void } | null>(null);
const emit = defineEmits([
    'fileSizeError',
    'fileTypeError',
    'fileIsAFolderError',
    'fileDataRead',
    'duplicateFileMessage',
    'readyToUpload',
    'uploadFailure',
    'uploadSuccess',
]);

const attrs = useAttrs();
const slots = useSlots();

const generatedId = useId();
const baseId = computed(() => (attrs.id as string | undefined) || generatedId);

// Whether the consumer passes state at all, even as undefined, so that a change of its value never swaps the elements
// around the button that has focus.
const usesState = 'state' in (getCurrentInstance()?.vnode.props ?? {});

// Without any of these props the box is the root element, because consumers size it through a class on the component.
const isField = computed(() => !!props.label || props.required || usesState);

const hasError = () => !!slots.errorMessage;
const showsError = () => props.state === false && (hasError() || props.required);

// The help text, error and privacy text are read out with the button, because the box around it can't be focused.
const describedBy = () =>
    [
        slots.helpText && `${baseId.value}-help`,
        showsError() && `${baseId.value}-error`,
        slots.privacyText && `${baseId.value}-privacy`,
    ]
        .filter(Boolean)
        .join(' ') || undefined;

const boxProps = () => ({
    accept: props.fileTypes.join(', '),
    compact: props.compact,
    describedBy: describedBy(),
    helpId: `${baseId.value}-help`,
    invalid: props.state === false,
    multiple: props.multiple,
    named: !props.label,
    privacyId: `${baseId.value}-privacy`,
    titleId: `${baseId.value}-title`,
});
const boxSlots = () => ['cta', 'buttonText', 'helpText', 'privacyText'].filter((name) => slots[name]);

const filterLargeFiles = (files: Array<File>) => {
    // Takes an array of files, and filters out any files that exceed the maxFileSizeMb prop. Emits a
    // fileSizeError event for each file that exceeds the maxFileSizeMb prop. The File API uses bytes, so
    // we have to convert the maxFileSizeMb prop to bytes.
    const maxFileSizeBytes = props.maxFileSizeMb * 1000000;
    return [...files].filter((file) => {
        if (file.size > maxFileSizeBytes) {
            emit('fileSizeError', file.name);
            return false;
        }
        return true;
    });
};

const removeSpaceFromFileNames = (files: Array<File>) => {
    const newFiles = files.map(
        (file) =>
            new File(
                // Return new File object with the modified name (without any space)
                [file],
                file.name.replace(/\s/g, ''),
                { type: file.type, lastModified: file.lastModified },
            ),
    );
    return newFiles;
};

async function verifyMimeType(file: File) {
    // If an empty folder then trigger fileIsAFolderError
    if (file.type === '') {
        emit('fileIsAFolderError');
    }
    return new Promise((resolve, reject) => {
        const fileReader = new FileReader();
        fileReader.onload = (evt) => {
            // @ts-expect-error not sure
            const uint = new Uint8Array(evt.target.result);
            const bytes: string[] = [];
            uint.forEach((byte) => {
                bytes.push(byte.toString(16));
            });
            const hex = bytes.join('').toUpperCase();
            const mimeType = findMimeType(hex);
            if (!mimeType || (props.fileTypes.length > 0 && !props.fileTypes.includes(mimeType))) {
                emit('fileTypeError', file.name);
                return reject();
            }
            return resolve(file);
        };
        fileReader.onerror = (error) => {
            reject(error);
        };
        const blob = file.slice(0, 4);
        fileReader.readAsArrayBuffer(blob);
    });
}

async function uploadSingleFile(file: File) {
    const uploadInfo = props.uploadUrls.find((uploadUrl) => uploadUrl.name === file.name);
    if (!uploadInfo) {
        emit('uploadFailure', {
            name: file.name,
            message: 'No upload URL found for this file.',
        });
        return;
    }
    const form = new FormData();
    if (uploadInfo.additionalFields) {
        Object.entries(uploadInfo.additionalFields).forEach(([key, value]) => {
            form.append(key, value);
        });
    }
    form.append('file', file);
    fetch(uploadInfo.uploadUrl, {
        method: 'POST',
        body: form,
    })
        .then((response) => {
            if (response.status >= 200 && response.status < 300) {
                emit('uploadSuccess', file.name);
            } else {
                emit('uploadFailure', {
                    name: file.name,
                    message: `Received ${response.status} code from server.`,
                });
            }
        })
        .catch((error) => {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                emit('uploadFailure', {
                    name: file.name,
                    message: `Received ${error.response.status} code from server.`,
                });
            } else if (error.request) {
                // The request was made but no response was received
                // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
                // http.ClientRequest in node.js
                emit('uploadFailure', { name: file.name, message: 'The server did not respond.' });
            } else {
                // Something happened in setting up the request that triggered an Error
                emit('uploadFailure', {
                    name: file.name,
                    message: 'There was an error sending your file to the server.',
                });
            }
        });
}

const readFilesIntoUrl = (files: Array<File>) => {
    files.forEach((file) => {
        const fileReader = new FileReader();
        fileReader.onload = () => {
            emit('fileDataRead', {
                name: file.name,
                type: file.type,
                size: file.size,
                // For non-image files (pdf, docx, etc.)
                data: file.type.includes('application')
                    ? URL.createObjectURL(new Blob([file], { type: file.type }))
                    : fileReader.result,
            });
        };
        fileReader.readAsDataURL(file);
    });
};

async function verifyFiles(files: Array<File>) {
    const correctlySizedFiles = filterLargeFiles(files);
    const correctlyNamedFiles = removeSpaceFromFileNames(correctlySizedFiles);

    // Make sure the file is the correct mime type
    let newValidFiles = (await Promise.allSettled(
        correctlyNamedFiles.map(async (file) => verifyMimeType(file)),
    )) as unknown as File[];
    // Filter out undefined values and "rejected"
    // @ts-expect-error basically we're filtering out the non-Files here
    newValidFiles = newValidFiles.filter((file) => file && file.status === 'fulfilled').map((file) => file.value);

    // If multiple is false, only keep the first file
    if (!props.multiple && newValidFiles.length > 0) {
        newValidFiles = [newValidFiles[0]!];
        // Clear existing files when single mode is enabled
        currentFiles = [];
    }

    // If the new file with name already exists in the current files
    // Don't upload the new file and display an error
    const duplicateFiles = newValidFiles.filter(({ name }) => currentFiles.some((file) => file.name === name));
    duplicateFiles.forEach((file) => emit('duplicateFileMessage', file.name));

    // For new files with unused names, add them to files
    newValidFiles = newValidFiles.filter(({ name }) => !currentFiles.some((file) => file.name === name));

    // In single file mode, replace existing files instead of adding to them
    if (!props.multiple && newValidFiles.length > 0) {
        currentFiles = newValidFiles;
    } else {
        currentFiles = [...currentFiles, ...newValidFiles];
    }

    if (newValidFiles.length > 0) {
        emit('readyToUpload', newValidFiles);
        readFilesIntoUrl(newValidFiles);
    }
}

watch(
    () => props.uploadUrls,
    (newUrls, oldUrls) => {
        // For every file that has an associated upload URL, we start the upload
        newUrls.forEach((newUrlPair) => {
            const oldUrl = oldUrls.find(({ name }) => name === newUrlPair.name);
            const fileToUpload = currentFiles.find((file) => file.name === newUrlPair.name);
            if ((!oldUrl || oldUrl.uploadUrl !== newUrlPair.uploadUrl) && fileToUpload) {
                uploadSingleFile(fileToUpload);
            }
        });
    },
);

async function onFileChanged($event: Event) {
    const target = $event.target as HTMLInputElement;
    // The user has selected files from the file picker. We have to filter out any files that exceed the
    // maxFileSizeMb prop.
    if (target && target.files) {
        await verifyFiles([...target.files]);
    }
}

const onDrop = (event: any) => {
    // The user has dropped files onto the component. We have to apply the same logic as if they had
    // selected the files from the file picker which limits the file types to the ones specified in the
    // fileTypes prop.

    // Use DataTransferItemList interface to access the file(s)
    const dataTransfersAsFiles = [...event.dataTransfer.items]
        .filter((item) => {
            if (item.kind !== 'file') {
                emit('fileTypeError', item.name);
                return false;
            }
            return true;
        })
        .map((item) => item.getAsFile());

    verifyFiles(dataTransfersAsFiles);
};

const clear = () => box.value?.clear();

const openFilePicker = () => box.value?.openFilePicker();

// expose to parent components so alternate buttons can be used to open file modal
// https://vuejs.org/api/sfc-script-setup.html#defineexpose
defineExpose({
    clear,
    openFilePicker,
});
</script>

<template>
    <div
        v-if="isField"
        :aria-labelledby="label ? `${baseId}-label` : undefined"
        :role="label ? 'group' : undefined">
        <p
            v-if="label"
            :id="`${baseId}-label`"
            class="mb-50">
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
        </p>
        <es-file-input-box
            ref="box"
            v-bind="boxProps()"
            @change="onFileChanged"
            @drop="onDrop">
            <template
                v-for="name in boxSlots()"
                :key="name"
                #[name]>
                <slot :name="name" />
            </template>
        </es-file-input-box>
        <!-- always rendered, because screen readers only announce changes inside a live region that is already there -->
        <div
            aria-atomic="true"
            aria-live="polite">
            <small
                v-if="showsError()"
                :id="`${baseId}-error`"
                class="d-block mt-50 text-break text-danger">
                <!-- a plain group doesn't support aria-invalid, so the message itself says it's an error -->
                <span class="sr-only">Error: </span>
                <slot
                    v-if="hasError()"
                    name="errorMessage" />
                <template v-else> This field is required. </template>
            </small>
        </div>
    </div>
    <es-file-input-box
        v-else
        ref="box"
        v-bind="boxProps()"
        @change="onFileChanged"
        @drop="onDrop">
        <template
            v-for="name in boxSlots()"
            :key="name"
            #[name]>
            <slot :name="name" />
        </template>
    </es-file-input-box>
</template>
