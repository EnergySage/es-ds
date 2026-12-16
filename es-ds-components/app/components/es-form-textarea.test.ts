import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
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

    it('reads the error message when the field is invalid', async () => {
        const wrapper = await mountTextarea(
            { state: false },
            { errorMessage: 'Please shorten your notes.', message: 'Installers will see this.' },
        );

        expect(describedByTexts(wrapper)).toEqual(['Please shorten your notes.']);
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
