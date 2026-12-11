import { mountSuspended } from '@nuxt/test-utils/runtime';
import type { DOMWrapper } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import EsRadioButton from './es-radio-button.vue';

function mountRadio(props: Record<string, unknown> = {}) {
    return mountSuspended(EsRadioButton, {
        props: { name: 'fruit', value: 1, displayName: 'Apple', modelValue: 2, ...props },
    });
}

// A browser fires click, then change, when a radio is picked; happy-dom checks the radio on a dispatched click but
// doesn't fire change, so this fires it.
async function pick(input: DOMWrapper<Element>) {
    await input.trigger('click');
    await input.trigger('change');
}

describe('EsRadioButton v-model', () => {
    it('sends one update, with its own value, when picked', async () => {
        const wrapper = await mountRadio();

        await pick(wrapper.find('input'));

        // the value itself, not the input's string "1"
        expect(wrapper.emitted('update:modelValue')).toEqual([[1]]);
    });

    it('shows the v-model as checked, and sends no update when the v-model is set from outside', async () => {
        const wrapper = await mountRadio({ modelValue: 1 });
        expect((wrapper.find('input').element as HTMLInputElement).checked).toBe(true);

        await wrapper.setProps({ modelValue: 2 });

        expect((wrapper.find('input').element as HTMLInputElement).checked).toBe(false);
        expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    });
});

describe('EsRadioButton label', () => {
    it('links the label to the input with a generated id when none is given', async () => {
        const wrapper = await mountRadio();
        const inputId = wrapper.find('input').attributes('id');

        expect(inputId).toBeTruthy();
        expect(wrapper.find('label').attributes('for')).toBe(inputId);
        expect(wrapper.find('label').text()).toBe('Apple');
    });

    it('links the label to the input with a generated id when the id given is empty', async () => {
        const wrapper = await mountRadio({ id: '' });
        const inputId = wrapper.find('input').attributes('id');

        expect(inputId).toBeTruthy();
        expect(wrapper.find('label').attributes('for')).toBe(inputId);
    });

    it('links the label to the input with the id given', async () => {
        const wrapper = await mountRadio({ id: 'fruit-apple' });

        expect(wrapper.find('input').attributes('id')).toBe('fruit-apple');
        expect(wrapper.find('label').attributes('for')).toBe('fruit-apple');
    });
});
