<script setup lang="ts">
import Rating from 'primevue/rating';

interface IProps {
    rating?: number;
    readOnly?: boolean;
    width?: string;
    height?: string;
    rounded?: boolean;
}

const props = withDefaults(defineProps<IProps>(), {
    rating: undefined,
    readOnly: true,
    width: '20px',
    height: '20px',
    rounded: true, // Round rating to nearest .5
});

const model = defineModel<number>();

// a v-model value is only replaced when a rating is passed
watch(
    () => props.rating,
    (rating) => {
        if (rating !== undefined) {
            model.value = rating;
        }
    },
    { immediate: true },
);

// Rounds to nearest .5
const round = (value: number) => (value ? Math.round(value * 2) / 2 : 0);
const localRating = computed(() => (props.rounded ? round(model.value as number) : model.value || 0));

// the rating a click would give, while the mouse is over a star
const previewRating = ref<number | null>(null);
const shownRating = computed(() => previewRating.value ?? (model.value || 0));

const onPointerOver = (event: PointerEvent) => {
    // a tap selects the star straight away, so there is nothing to preview
    if (event.pointerType === 'touch') {
        return;
    }
    const input = (event.target as Element).closest('.reactiveStar')?.querySelector('input');
    if (input && !input.disabled) {
        previewRating.value = Number(input.value);
    }
};

// lets a rating chosen with the keyboard show while the mouse rests on another star
watch(model, () => {
    previewRating.value = null;
});

// PrimeVue focuses the clicked star from script, which browsers can treat as keyboard focus,
// so this keeps the focus outline from staying on after a click
const isPointerFocus = ref(false);
const onClick = (event: MouseEvent) => {
    // a click beside the stars focuses nothing, and changing a radio button with the keyboard also fires a click, with
    // a detail of 0
    const hasFocus = (event.currentTarget as Element).contains(document.activeElement);
    isPointerFocus.value = hasFocus && event.detail > 0;
};
const onFocusOut = (event: FocusEvent) => {
    if (!(event.currentTarget as Element).contains(event.relatedTarget as Node | null)) {
        isPointerFocus.value = false;
    }
};
</script>

<template>
    <div
        v-if="readOnly"
        :aria-label="`${localRating} out of 5 stars`"
        class="bg-transparent rounded-0 text-orange rating">
        <div
            v-for="i in 5"
            :key="i"
            aria-hidden="true">
            <span v-if="i <= localRating">
                <icon-star-full
                    :width="width"
                    :height="height" />
            </span>
            <span v-else-if="i - 0.5 === localRating">
                <icon-star-half
                    :width="width"
                    :height="height" />
            </span>
            <span v-else>
                <icon-star-empty
                    :width="width"
                    :height="height" />
            </span>
        </div>
    </div>
    <div
        v-else
        :class="{ 'rating-pointer-focus': isPointerFocus }"
        @click="onClick"
        @focusout="onFocusOut"
        @keydown="isPointerFocus = false">
        <rating
            v-model="model"
            :cancel="false"
            :readonly="readOnly"
            v-bind="$attrs"
            :pt="{
                root: {
                    class: 'bg-transparent rounded-0 text-orange rating reactive',
                    onPointerleave: () => (previewRating = null),
                    onPointerover: onPointerOver,
                },
                item: {
                    class: 'reactiveStar',
                },
            }">
            <template #officon="{ value }">
                <icon-star-full
                    v-if="value <= shownRating"
                    :width="width"
                    :height="height" />
                <icon-star-empty
                    v-else
                    :width="width"
                    :height="height" />
            </template>
            <template #onicon="{ value }">
                <icon-star-full
                    v-if="value <= shownRating"
                    :width="width"
                    :height="height" />
                <icon-star-empty
                    v-else
                    :width="width"
                    :height="height" />
            </template>
        </rating>
    </div>
</template>

<style lang="scss">
@use '@energysage/es-ds-styles/scss/mixins/focus-outline' as focus-outline;

.rating {
    height: auto !important;
    width: auto;
    padding: 0 !important;
    align-items: center !important;
    justify-content: center;
    display: inline-flex !important;
    text-align: center;
    width: auto;
    display: inline-flex !important;
    outline: 0;
}
.reactive {
    cursor: pointer !important;
}

.reactiveStar {
    @media not (prefers-reduced-motion) {
        transition: transform 0.12s ease;
    }

    svg {
        border-radius: 2px;
        transition: outline-color 0.15s ease-in-out;
        @include focus-outline.focus-outline-at-rest;
        /* the stars sit side by side, so an offset would push the outline into the next star */
        outline-offset: 0;
    }

    /* touchscreens keep the hover state on after a tap */
    @media (hover: hover) {
        &:hover:has(input:enabled) {
            transform: scale(1.2);
        }
    }
}

:not(.rating-pointer-focus) > .reactive .reactiveStar:has(input:focus-visible) {
    /* the outline would scale over the next star */
    transform: none;

    svg {
        @include focus-outline.focus-outline;
        outline-offset: 0;
    }
}
</style>
