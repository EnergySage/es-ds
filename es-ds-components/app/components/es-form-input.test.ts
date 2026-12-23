import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it, vi } from 'vitest';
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

    it('reads the message, then the error, when the field is invalid', async () => {
        const wrapper = await mountInput(
            { state: false },
            { errorMessage: 'Please enter a valid email address.', message: 'We never share your email.' },
        );

        expect(describedByTexts(wrapper)).toEqual([
            'We never share your email.',
            'Please enter a valid email address.',
        ]);
    });

    it('reads the message, then the success message, when the field is valid', async () => {
        const wrapper = await mountInput(
            { state: true },
            { message: 'We never share your email.', successMessage: 'Looks good.' },
        );

        expect(describedByTexts(wrapper)).toEqual(['We never share your email.', 'Looks good.']);
    });

    it('reads the default required message when the field is invalid and has no error message', async () => {
        const wrapper = await mountInput({ required: true, state: false });

        expect(describedByTexts(wrapper)).toEqual(['This field is required.']);
    });

    it('reads the success message when the field is valid', async () => {
        const wrapper = await mountInput({ state: true }, { successMessage: 'Looks good.' });

        expect(describedByTexts(wrapper)).toEqual(['Looks good.']);
    });

    it("keeps the consumer's own aria-describedby, ahead of the field's messages", async () => {
        const wrapper = await mountInput(
            { 'aria-describedby': 'email-count' },
            { message: 'We never share your email.' },
        );

        expect(wrapper.find('input').attributes('aria-describedby')).toBe('email-count email-message');
    });
});

describe('EsFormInput required', () => {
    it('marks the input required for screen readers', async () => {
        const required = await mountInput({ required: true });
        const optional = await mountInput();

        expect(required.find('input').attributes('aria-required')).toBe('true');
        expect(optional.find('input').attributes('aria-required')).toBeUndefined();
    });

    it("keeps the browser's own required check off the input", async () => {
        const wrapper = await mountInput({ required: true });

        expect(wrapper.find('input').attributes('required')).toBeUndefined();
    });

    it('hides the asterisk from screen readers, which hear required from the input', async () => {
        const wrapper = await mountInput({ required: true });

        expect(wrapper.find('label [aria-hidden="true"]').text()).toBe('*');
    });
});

// Validation libraries drive the field through `state`, the message slots, v-model and blur/change: the props API.
describe('EsFormInput validation state', () => {
    it('marks the input invalid only when state is false', async () => {
        const invalid = await mountInput({ state: false });
        const neutral = await mountInput({ state: null });
        const valid = await mountInput({ state: true });

        expect(invalid.find('input').attributes('aria-invalid')).toBe('true');
        expect(neutral.find('input').attributes('aria-invalid')).toBeUndefined();
        expect(valid.find('input').attributes('aria-invalid')).toBeUndefined();
    });

    it('shows the error message only when state is false', async () => {
        const slots = { errorMessage: 'Please enter a valid email address.' };
        const invalid = await mountInput({ state: false }, slots);
        const neutral = await mountInput({ state: null }, slots);

        expect(invalid.text()).toContain('Please enter a valid email address.');
        expect(neutral.text()).not.toContain('Please enter a valid email address.');
    });

    it('keeps the message visible while the error shows', async () => {
        const wrapper = await mountInput(
            { state: false },
            { errorMessage: 'Please enter a valid email address.', message: 'We never share your email.' },
        );

        expect(wrapper.text()).toContain('We never share your email.');
    });

    it('sends each typed value through v-model', async () => {
        const onUpdate = vi.fn();
        const wrapper = await mountInput({ modelValue: '', 'onUpdate:modelValue': onUpdate });

        await wrapper.find('input').setValue('name@example.com');

        expect(onUpdate).toHaveBeenLastCalledWith('name@example.com');
    });

    it('passes blur and change through, for touch-on-blur validation', async () => {
        const onBlur = vi.fn();
        const onChange = vi.fn();
        const wrapper = await mountInput({ onBlur, onChange });

        await wrapper.find('input').trigger('change');
        await wrapper.find('input').trigger('blur');

        expect(onChange).toHaveBeenCalledOnce();
        expect(onBlur).toHaveBeenCalledOnce();
    });
});

describe('EsFormInput masked phone', () => {
    it('is a phone field, so phones show their number pad', async () => {
        const wrapper = await mountInput({ type: 'maskedTel' });

        expect(wrapper.find('input').attributes('type')).toBe('tel');
    });

    async function enter(value: string, props: Record<string, unknown> = {}) {
        const onModelUpdate = vi.fn();
        const wrapper = await mountInput({ 'onUpdate:modelValue': onModelUpdate, type: 'maskedTel', ...props });
        await wrapper.find('input').setValue(value);
        return { model: onModelUpdate.mock.lastCall?.[0], shown: wrapper.find('input').element.value };
    }

    it.each(['6175551234', '16175551234', '+16175551234', '+1 (617) 555-1234'])(
        'keeps every digit of the number when %j is filled in',
        async (value) => {
            expect(await enter(value)).toEqual({ model: '(617) 555-1234', shown: '(617) 555-1234' });
        },
    );

    it('keeps a leading 1 while the number is incomplete', async () => {
        expect((await enter('1')).shown).toBe('(1');
        expect((await enter(') 123-4567')).shown).toBe('(123) 456-7');
    });

    it("keeps a leading 1 in a consumer's own format", async () => {
        expect((await enter('12345678901', { phoneMaskValue: '# ### ### ####' })).shown).toBe('1 234 567 8901');
    });
});
