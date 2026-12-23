<script setup lang="ts">
// The bordered drop area inside es-file-input. Use es-file-input, which checks the files this passes on.
defineProps<{
    accept: string;
    compact: boolean;
    describedBy?: string;
    helpId: string;
    invalid: boolean;
    multiple: boolean;
    // whether the box is a group named by its own title, for when no label above it names one
    named: boolean;
    privacyId: string;
    titleId: string;
}>();

const emit = defineEmits<{
    change: [event: Event];
    drop: [event: DragEvent];
}>();

const active = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);

const onDrop = (event: DragEvent) => {
    active.value = false;
    emit('drop', event);
};

const clear = () => {
    if (fileInput.value) {
        fileInput.value.value = '';
    }
};

const openFilePicker = () => fileInput.value?.click();

defineExpose({
    clear,
    openFilePicker,
});
</script>

<template>
    <div
        :aria-labelledby="named ? titleId : undefined"
        :role="named ? 'group' : 'presentation'"
        class="es-file-upload align-items-center rounded-sm d-flex flex-column justify-content-center p-150"
        :class="{ active: active, 'is-invalid': invalid }"
        @dragenter.stop.prevent="active = true"
        @dragover.stop.prevent="active = true"
        @dragleave.stop.prevent="active = false"
        @dragend.stop.prevent="onDrop"
        @drop.stop.prevent="onDrop">
        <div
            class="d-flex align-items-center justify-content-center flex-column"
            :class="{ 'flex-md-row': compact }">
            <div aria-hidden="true">
                <icon-upload
                    class="d-none d-md-inline-block"
                    :height="compact ? '24px' : '32px'"
                    :width="compact ? '24px' : '32px'" />
                <icon-upload
                    class="d-md-none"
                    height="24px"
                    width="24px" />
            </div>
            <div
                :id="titleId"
                class="text-center"
                :class="{ 'my-100 my-md-0 px-md-100': compact }">
                <slot name="cta">
                    <p
                        class="font-size-400 font-weight-bold"
                        :class="compact ? 'mb-0' : 'my-100 my-md-200'">
                        {{ multiple ? 'Upload your files' : 'Upload your file' }}
                    </p>
                </slot>
            </div>
            <div>
                <es-button
                    :aria-describedby="describedBy"
                    class="d-none d-md-inline w-100 w-md-auto"
                    @click="openFilePicker">
                    <slot name="buttonText">
                        <p class="m-0">Browse files</p>
                    </slot>
                </es-button>
                <es-button
                    :aria-describedby="describedBy"
                    class="d-md-none w-100"
                    @click="openFilePicker">
                    <slot name="buttonText">
                        <p class="m-0">Choose files</p>
                    </slot>
                </es-button>
            </div>
        </div>
        <div :id="helpId">
            <slot name="helpText" />
        </div>
        <div
            v-if="$slots.privacyText"
            class="d-flex font-size-50 justify-content-center mt-100 text-muted">
            <span
                aria-hidden="true"
                class="flex-shrink-0 mr-25">
                <icon-lock-on
                    height="16px"
                    width="16px" />
            </span>
            <div :id="privacyId">
                <slot name="privacyText" />
            </div>
        </div>
        <!-- nobody can reach this input, but accessibility checkers like WAVE report it as an error without a name -->
        <input
            ref="fileInput"
            type="file"
            :accept="accept"
            :aria-labelledby="titleId"
            style="display: none"
            :multiple="multiple"
            @change="emit('change', $event)" />
    </div>
</template>

<style lang="scss" scoped>
@use '@energysage/es-ds-styles/scss/variables' as variables;

.es-file-upload.is-invalid {
    border-color: variables.$danger;
}
</style>
