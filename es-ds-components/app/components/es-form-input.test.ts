import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import EsFormInput from './es-form-input.vue';

// The nuxt-primevue module doesn't load in the test environment, so PrimeVue's InputText gets its config here.
// Importing primevue/config instead breaks the docs typecheck: it drops the auto-imported constants from templates.
function mountInput(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    return mountSuspended(EsFormInput, {
        props: { id: 'email', ...props },
        slots: { label: 'Email address', ...slots },
        global: { mocks: { $primevue: { config: { unstyled: true } } } },
    });
}

// The text each id in the input's aria-describedby points at, in order: what a screen reader reads after the label.
function describedByTexts(wrapper: Awaited<ReturnType<typeof mountInput>>) {
    const ids = wrapper.find('input').attributes('aria-describedby')?.split(' ') ?? [];
    return ids.map((id) => wrapper.find(`[id="${id}"]`).text());
}

describe('EsFormInput description', () => {
    it('has none when there is no text around the field', async () => {
        const wrapper = await mountInput();

        expect(wrapper.find('input').attributes('aria-describedby')).toBeUndefined();
    });

    it('reads the message below the field', async () => {
        const wrapper = await mountInput({}, { message: 'We never share your email.' });

        expect(describedByTexts(wrapper)).toEqual(['We never share your email.']);
    });

    it('reads the context above the field before the message below it', async () => {
        const wrapper = await mountInput(
            {},
            { extraContext: 'Use your work email.', message: 'We never share your email.' },
        );

        expect(describedByTexts(wrapper)).toEqual(['Use your work email.', 'We never share your email.']);
    });

    it('reads the error message when the field is invalid', async () => {
        const wrapper = await mountInput(
            { state: false },
            { errorMessage: 'Please enter a valid email address.', message: 'We never share your email.' },
        );

        expect(describedByTexts(wrapper)).toEqual(['Please enter a valid email address.']);
    });

    it('reads the default required message when the field is invalid and has no error message', async () => {
        const wrapper = await mountInput({ required: true, state: false });

        expect(describedByTexts(wrapper)).toEqual(['This field is required.']);
    });

    it('reads the success message when the field is valid', async () => {
        const wrapper = await mountInput({ state: true }, { successMessage: 'Looks good.' });

        expect(describedByTexts(wrapper)).toEqual(['Looks good.']);
    });

    it('follows the state as it changes', async () => {
        const wrapper = await mountInput(
            {},
            { errorMessage: 'Please enter a valid email address.', message: 'We never share your email.' },
        );

        await wrapper.setProps({ state: false });
        expect(describedByTexts(wrapper)).toEqual(['Please enter a valid email address.']);

        await wrapper.setProps({ state: null });
        expect(describedByTexts(wrapper)).toEqual(['We never share your email.']);
    });

    it("keeps the consumer's own aria-describedby, ahead of the field's messages", async () => {
        const wrapper = await mountInput(
            { 'aria-describedby': 'email-count' },
            { message: 'We never share your email.' },
        );

        expect(wrapper.find('input').attributes('aria-describedby')).toBe('email-count email-message');
    });
});
