import { mountSuspended } from '@nuxt/test-utils/runtime';
import type { DOMWrapper } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import EsFormRadioCard from './es-form-radio-card.vue';

function mountCard(props: Record<string, unknown> = {}) {
    return mountSuspended(EsFormRadioCard, {
        props: { id: 'property-home', name: 'property', value: 1, displayName: 'Home', modelValue: 2, ...props },
    });
}

// A browser fires click, then change, when a radio is picked; happy-dom checks the radio on a dispatched click but
// doesn't fire change, so this fires it.
async function pick(input: DOMWrapper<Element>) {
    await input.trigger('click');
    await input.trigger('change');
}

describe('EsFormRadioCard v-model', () => {
    it('sends one update, with its own value, when picked', async () => {
        const wrapper = await mountCard();

        await pick(wrapper.find('input'));

        // the value itself, not the input's string "1"
        expect(wrapper.emitted('update:modelValue')).toEqual([[1]]);
    });

    it('shows the v-model as checked, and sends no update when the v-model is set from outside', async () => {
        const wrapper = await mountCard({ modelValue: 1 });
        expect((wrapper.find('input').element as HTMLInputElement).checked).toBe(true);

        await wrapper.setProps({ modelValue: 2 });

        expect((wrapper.find('input').element as HTMLInputElement).checked).toBe(false);
        expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    });
});
