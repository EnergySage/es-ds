import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import EsRating from './es-rating.vue';
import IconStarFull from './icon/star-full.vue';

// importing primevue/config here would change Vue's types for the whole docs typecheck
const $primevue = { config: { locale: { aria: { star: '1 star', stars: '{star} stars' } }, unstyled: true } };

const mountRating = async (props = {}) => {
    const wrapper = await mountSuspended(EsRating, {
        global: { mocks: { $primevue } },
        props: { rating: 2, readOnly: false, ...props },
    });
    const stars = wrapper.findAll('input[type="radio"]').map((input) => input.element.closest('.reactiveStar')!);
    const filled = () => wrapper.findAllComponents(IconStarFull).length;
    const updates = () => (wrapper.emitted('update:modelValue') ?? []).flat();
    const hover = async (star: number, pointerType = 'mouse') => {
        stars[star - 1]!.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType }));
        await nextTick();
    };
    const leave = async () => {
        stars[0]!.parentElement!.dispatchEvent(new PointerEvent('pointerleave'));
        await nextTick();
    };
    return { filled, hover, leave, stars, updates, wrapper };
};

describe('es-rating input', () => {
    it('previews the rating under the mouse without changing the value', async () => {
        const { filled, hover, leave, updates } = await mountRating();
        const before = updates().length;

        await hover(4);
        expect(filled()).toBe(4);
        await hover(1);
        expect(filled()).toBe(1);
        await leave();
        expect(filled()).toBe(2);
        expect(updates()).toHaveLength(before);
    });

    it('keeps the starting v-model value', async () => {
        const { filled, updates } = await mountRating({ modelValue: 3, rating: undefined });

        expect(filled()).toBe(3);
        expect(updates()).toEqual([]);
    });

    it('emits the clicked rating once', async () => {
        const { filled, hover, leave, stars, updates } = await mountRating();
        const before = updates().length;

        await hover(4);
        (stars[3] as HTMLElement).click();
        await nextTick();
        await leave();

        expect(updates().slice(before)).toEqual([4]);
        expect(filled()).toBe(4);
    });

    it('shows a rating chosen with the keyboard while the mouse rests on another star', async () => {
        const { filled, hover, wrapper } = await mountRating();

        await hover(5);
        await wrapper.findAll('input[type="radio"]')[2]!.trigger('change');

        expect(filled()).toBe(3);
    });

    it('does not preview on touch or when disabled', async () => {
        const touch = await mountRating();
        await touch.hover(5, 'touch');
        expect(touch.filled()).toBe(2);

        const disabled = await mountRating({ disabled: true });
        await disabled.hover(5);
        expect(disabled.filled()).toBe(2);
    });
});

describe('es-rating read-only', () => {
    it('shows a rating that changes after mount', async () => {
        const wrapper = await mountSuspended(EsRating, { props: { rating: 0 } });
        expect(wrapper.find('[aria-label="0 out of 5 stars"]').exists()).toBe(true);

        await wrapper.setProps({ rating: 4.5 });
        expect(wrapper.find('[aria-label="4.5 out of 5 stars"]').exists()).toBe(true);
    });

    it('shows no stars filled when no rating is passed', async () => {
        const wrapper = await mountSuspended(EsRating);

        expect(wrapper.find('[aria-label="0 out of 5 stars"]').exists()).toBe(true);
    });
});
