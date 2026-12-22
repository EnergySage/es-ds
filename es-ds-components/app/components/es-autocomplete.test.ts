import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import EsAutocomplete from './es-autocomplete.vue';

function mountAutocomplete(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    return mountSuspended(EsAutocomplete, {
        props: { label: 'Favorite fruit', suggestions: [], ...props },
        slots,
    });
}

// The combobox the visible label names: the field a validation library's state is about.
function labelledInput(wrapper: Awaited<ReturnType<typeof mountAutocomplete>>) {
    return wrapper.find(`[id="${wrapper.find('label').attributes('for')}"]`);
}

function describedByTexts(wrapper: Awaited<ReturnType<typeof mountAutocomplete>>) {
    const ids = labelledInput(wrapper).attributes('aria-describedby')?.split(' ') ?? [];
    return ids.map((id) => wrapper.find(`[id="${id}"]`).text());
}

describe('EsAutocomplete required', () => {
    it("announces required on each combobox without the browser's own required check", async () => {
        const wrapper = await mountAutocomplete({ required: true });
        const comboboxes = wrapper.findAll('input[role="combobox"]');

        expect(comboboxes.length).toBeGreaterThan(0);
        comboboxes.forEach((combobox) => {
            expect(combobox.attributes('aria-required')).toBe('true');
            expect(combobox.attributes('required')).toBeUndefined();
        });
    });
});

// Validation libraries drive the field through `state`, the error slot, v-model and blur: the props API.
describe('EsAutocomplete validation state', () => {
    it('marks the combobox invalid only when state is false', async () => {
        const invalid = await mountAutocomplete({ state: false });
        const neutral = await mountAutocomplete({ state: null });

        expect(labelledInput(invalid).attributes('aria-invalid')).toBe('true');
        expect(labelledInput(neutral).attributes('aria-invalid')).toBeUndefined();
    });

    it('reads the error message after the usage hint when the field is invalid', async () => {
        const wrapper = await mountAutocomplete(
            { state: false },
            { errorMessage: 'Please enter your favorite fruit.' },
        );

        expect(describedByTexts(wrapper)).toEqual([
            'Type your search and select from dropdown suggestions.',
            'Please enter your favorite fruit.',
        ]);
    });

    it('keeps the message visible and reads it between the usage hint and the error', async () => {
        const wrapper = await mountAutocomplete(
            { state: false },
            { errorMessage: 'Please enter your favorite fruit.', message: 'We will send you one every month.' },
        );

        expect(wrapper.text()).toContain('We will send you one every month.');
        expect(describedByTexts(wrapper)).toEqual([
            'Type your search and select from dropdown suggestions.',
            'We will send you one every month.',
            'Please enter your favorite fruit.',
        ]);
    });

    it('reads the message after the usage hint when the field is valid', async () => {
        const wrapper = await mountAutocomplete({}, { message: 'We will send you one every month.' });

        expect(describedByTexts(wrapper)).toEqual([
            'Type your search and select from dropdown suggestions.',
            'We will send you one every month.',
        ]);
    });

    it('reads the default required message when a required field is invalid and has no error message', async () => {
        const wrapper = await mountAutocomplete({ required: true, state: false });

        expect(describedByTexts(wrapper)).toContain('This field is required.');
    });

    it('shows no error while state is null', async () => {
        const wrapper = await mountAutocomplete(
            { required: true, state: null },
            { errorMessage: 'Please enter your favorite fruit.' },
        );

        expect(wrapper.text()).not.toContain('Please enter your favorite fruit.');
        expect(describedByTexts(wrapper)).toEqual(['Type your search and select from dropdown suggestions.']);
    });

    it('sends each typed value through v-model', async () => {
        const wrapper = await mountAutocomplete({ modelValue: '' });

        await labelledInput(wrapper).setValue('Apple');

        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['Apple']);
    });

    it('emits blur once focus moves to another control, for touch-on-blur validation', async () => {
        const wrapper = await mountAutocomplete();
        const nextControl = document.createElement('button');
        document.body.append(nextControl);

        await labelledInput(wrapper).trigger('focusin');
        await labelledInput(wrapper).trigger('focusout', { relatedTarget: nextControl });
        nextControl.remove();

        expect(wrapper.emitted('blur')).toHaveLength(1);
    });
});
