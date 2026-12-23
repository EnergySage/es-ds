import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import EsFormCheckbox from './es-form-checkbox.vue';

function mountCheckbox(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    return mountSuspended(EsFormCheckbox, {
        props: { id: 'terms', ...props },
        slots: { default: 'I agree to the terms', ...slots },
    });
}

// The text each id in the checkbox's aria-describedby points at, in order: what a screen reader reads after the label.
function describedByTexts(wrapper: Awaited<ReturnType<typeof mountCheckbox>>) {
    const ids = wrapper.find('input').attributes('aria-describedby')?.split(' ') ?? [];
    return ids.map((id) => wrapper.find(`[id="${id}"]`).text());
}

describe('EsFormCheckbox v-model', () => {
    it('sends one update when checked and one when unchecked', async () => {
        const wrapper = await mountCheckbox();

        await wrapper.find('input').setValue(true);
        await wrapper.find('input').setValue(false);

        expect(wrapper.emitted('update:modelValue')).toEqual([[true], [false]]);
    });
});

// Several checkboxes can share one list, each adding its value to it.
describe('EsFormCheckbox v-model with a list', () => {
    const mountWithList = (modelValue: string[]) => mountCheckbox({ modelValue, value: 'apple' });

    it('is checked only when its value is in the list', async () => {
        const inList = await mountWithList(['banana', 'apple']);
        const notInList = await mountWithList(['banana']);

        expect((inList.find('input').element as HTMLInputElement).checked).toBe(true);
        expect((notInList.find('input').element as HTMLInputElement).checked).toBe(false);
    });

    it('adds its value when checked, keeping the others', async () => {
        const wrapper = await mountWithList(['banana']);

        await wrapper.find('input').setValue(true);

        expect(wrapper.emitted('update:modelValue')).toEqual([[['banana', 'apple']]]);
    });

    it('removes only its value when unchecked', async () => {
        const wrapper = await mountWithList(['banana', 'apple']);

        await wrapper.find('input').setValue(false);

        expect(wrapper.emitted('update:modelValue')).toEqual([[['banana']]]);
    });
});

describe('EsFormCheckbox label', () => {
    it('links the label to the checkbox', async () => {
        const wrapper = await mountCheckbox();

        expect(wrapper.find('label').attributes('for')).toBe(wrapper.find('input').attributes('id'));
        expect(wrapper.find('label').text()).toBe('I agree to the terms');
    });
});

describe('EsFormCheckbox required', () => {
    it('marks the checkbox required for screen readers', async () => {
        const required = await mountCheckbox({ required: true });
        const optional = await mountCheckbox();

        expect(required.find('input').attributes('aria-required')).toBe('true');
        expect(optional.find('input').attributes('aria-required')).toBeUndefined();
    });

    it('hides the asterisk from screen readers, which hear required from the checkbox', async () => {
        const wrapper = await mountCheckbox({ required: true });

        expect(wrapper.find('label [aria-hidden="true"]').text()).toBe('*');
    });
});

describe('EsFormCheckbox description', () => {
    it('has none when there is no message or error', async () => {
        const wrapper = await mountCheckbox();

        expect(wrapper.find('input').attributes('aria-describedby')).toBeUndefined();
    });

    it('reads the message, then the error, when the checkbox is invalid', async () => {
        const wrapper = await mountCheckbox(
            { state: false },
            { errorMessage: 'Please agree to continue.', message: 'You can opt out later.' },
        );

        expect(describedByTexts(wrapper)).toEqual(['You can opt out later.', 'Please agree to continue.']);
    });

    it('reads the default required message when the checkbox is invalid and has no error message', async () => {
        const wrapper = await mountCheckbox({ required: true, state: false });

        expect(describedByTexts(wrapper)).toEqual(['This field is required.']);
    });

    it('keeps the text a consumer linked, and reads it first', async () => {
        const wrapper = await mountCheckbox({ 'aria-describedby': 'page-note', required: true, state: false });

        expect(wrapper.find('input').attributes('aria-describedby')).toBe('page-note terms-error');
    });
});

describe('EsFormCheckbox ARIA set by a consumer', () => {
    it('keeps aria-invalid and aria-required when state and required are not used', async () => {
        const wrapper = await mountCheckbox({ 'aria-invalid': 'true', 'aria-required': 'true' });

        expect(wrapper.find('input').attributes('aria-invalid')).toBe('true');
        expect(wrapper.find('input').attributes('aria-required')).toBe('true');
    });
});

// Validation libraries drive the checkbox through `state` and the error slot: the props API.
describe('EsFormCheckbox validation state', () => {
    it('marks the checkbox invalid only when state is false', async () => {
        const invalid = await mountCheckbox({ state: false });
        const neutral = await mountCheckbox();
        const valid = await mountCheckbox({ state: true });

        expect(invalid.find('input').attributes('aria-invalid')).toBe('true');
        expect(neutral.find('input').attributes('aria-invalid')).toBeUndefined();
        expect(valid.find('input').attributes('aria-invalid')).toBeUndefined();
    });

    it('shows the error message only when state is false', async () => {
        const slots = { errorMessage: 'Please agree to continue.' };
        const invalid = await mountCheckbox({ state: false }, slots);
        const neutral = await mountCheckbox({ required: true }, slots);

        expect(invalid.text()).toContain('Please agree to continue.');
        expect(neutral.text()).not.toContain('Please agree to continue.');
    });
});
