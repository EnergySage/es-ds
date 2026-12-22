import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it, vi } from 'vitest';
import EsFormTextarea from './es-form-textarea.vue';

function mountTextarea(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    return mountSuspended(EsFormTextarea, {
        props: { id: 'notes', ...props },
        slots: { label: 'Notes', ...slots },
    });
}

// The text each id in the textarea's aria-describedby points at, in order: what a screen reader reads after the label.
function describedByTexts(wrapper: Awaited<ReturnType<typeof mountTextarea>>) {
    const ids = wrapper.find('textarea').attributes('aria-describedby')?.split(' ') ?? [];
    return ids.map((id) => wrapper.find(`[id="${id}"]`).text());
}

describe('EsFormTextarea description', () => {
    it('has none when there is no text under the field', async () => {
        const wrapper = await mountTextarea();

        expect(wrapper.find('textarea').attributes('aria-describedby')).toBeUndefined();
    });

    it('reads the message below the field', async () => {
        const wrapper = await mountTextarea({}, { message: 'Installers will see this.' });

        expect(describedByTexts(wrapper)).toEqual(['Installers will see this.']);
    });

    it('reads the message, then the error, when the field is invalid', async () => {
        const wrapper = await mountTextarea(
            { state: false },
            { errorMessage: 'Please shorten your notes.', message: 'Installers will see this.' },
        );

        expect(describedByTexts(wrapper)).toEqual(['Installers will see this.', 'Please shorten your notes.']);
    });

    it('reads the default required message when the field is invalid and has no error message', async () => {
        const wrapper = await mountTextarea({ required: true, state: false });

        expect(describedByTexts(wrapper)).toEqual(['This field is required.']);
    });

    it('reads the success message when the field is valid', async () => {
        const wrapper = await mountTextarea({ state: true }, { successMessage: 'Looks good.' });

        expect(describedByTexts(wrapper)).toEqual(['Looks good.']);
    });

    it("keeps the consumer's own aria-describedby, ahead of the field's messages", async () => {
        const wrapper = await mountTextarea(
            { 'aria-describedby': 'notes-count' },
            { message: 'Installers will see this.' },
        );

        expect(wrapper.find('textarea').attributes('aria-describedby')).toBe('notes-count notes-message');
    });
});

describe('EsFormTextarea required', () => {
    it('marks the textarea required for screen readers', async () => {
        const required = await mountTextarea({ required: true });
        const optional = await mountTextarea();

        expect(required.find('textarea').attributes('aria-required')).toBe('true');
        expect(optional.find('textarea').attributes('aria-required')).toBeUndefined();
    });

    it('hides the asterisk from screen readers, which hear required from the textarea', async () => {
        const wrapper = await mountTextarea({ required: true });

        expect(wrapper.find('label [aria-hidden="true"]').text()).toBe('*');
    });
});

// Validation libraries drive the field through `state`, the message slots, v-model and blur/change: the props API.
describe('EsFormTextarea validation state', () => {
    it('marks the textarea invalid only when state is false', async () => {
        const invalid = await mountTextarea({ state: false });
        const neutral = await mountTextarea({ state: null });
        const valid = await mountTextarea({ state: true });

        expect(invalid.find('textarea').attributes('aria-invalid')).toBe('true');
        expect(neutral.find('textarea').attributes('aria-invalid')).toBeUndefined();
        expect(valid.find('textarea').attributes('aria-invalid')).toBeUndefined();
    });

    it('keeps the message visible while the error shows', async () => {
        const wrapper = await mountTextarea(
            { state: false },
            { errorMessage: 'Please shorten your notes.', message: 'Installers will see this.' },
        );

        expect(wrapper.text()).toContain('Installers will see this.');
    });

    it('shows the error message only when state is false', async () => {
        const slots = { errorMessage: 'Please shorten your notes.' };
        const invalid = await mountTextarea({ state: false }, slots);
        const neutral = await mountTextarea({ state: null }, slots);

        expect(invalid.text()).toContain('Please shorten your notes.');
        expect(neutral.text()).not.toContain('Please shorten your notes.');
    });

    it('sends each typed value through v-model', async () => {
        const onUpdate = vi.fn();
        const wrapper = await mountTextarea({ modelValue: '', 'onUpdate:modelValue': onUpdate });

        await wrapper.find('textarea').setValue('Gate code 1234');

        expect(onUpdate).toHaveBeenLastCalledWith('Gate code 1234');
    });

    it('passes blur and change through, for touch-on-blur validation', async () => {
        const onBlur = vi.fn();
        const onChange = vi.fn();
        const wrapper = await mountTextarea({ onBlur, onChange });

        await wrapper.find('textarea').trigger('change');
        await wrapper.find('textarea').trigger('blur');

        expect(onChange).toHaveBeenCalledOnce();
        expect(onBlur).toHaveBeenCalledOnce();
    });
});
