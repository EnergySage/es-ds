import { mountSuspended } from '@nuxt/test-utils/runtime';
import { afterEach, describe, expect, it, vi } from 'vitest';
import EsDropdownSelect from './es-dropdown-select.vue';

afterEach(() => {
    vi.restoreAllMocks();
});

// The nuxt-primevue module doesn't load in the test environment, so PrimeVue's Dropdown gets its config here.
function mountDropdown(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    return mountSuspended(EsDropdownSelect, {
        props: { label: 'Preferred contact method', options: ['Email', 'Phone call'], ...props },
        slots,
        global: { mocks: { $primevue: { config: { unstyled: true } } } },
    });
}

const combobox = (wrapper: Awaited<ReturnType<typeof mountDropdown>>) => wrapper.find('[role="combobox"]');

// The text each id in the combobox's aria-describedby points at, in order: what a screen reader reads after the label.
function describedByTexts(wrapper: Awaited<ReturnType<typeof mountDropdown>>) {
    const ids = combobox(wrapper).attributes('aria-describedby')?.split(' ') ?? [];
    return ids.map((id) => wrapper.find(`[id="${id}"]`).text());
}

describe('EsDropdownSelect label', () => {
    it('warns in dev when there is no label', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

        await mountDropdown({ label: '' });

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('`label` is required'));
    });

    it('names the combobox with a visually hidden label', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

        const wrapper = await mountDropdown({ labelSrOnly: true });
        const label = wrapper.find(`[id="${combobox(wrapper).attributes('aria-labelledby')}"]`);

        expect(label.text()).toBe('Preferred contact method');
        expect(label.classes()).toContain('sr-only');
        expect(warn).not.toHaveBeenCalled();
    });
});

describe('EsDropdownSelect required', () => {
    it('marks the combobox required for screen readers', async () => {
        const required = await mountDropdown({ required: true });
        const optional = await mountDropdown();

        expect(combobox(required).attributes('aria-required')).toBe('true');
        expect(combobox(optional).attributes('aria-required')).toBeUndefined();
    });

    it('hides the asterisk from screen readers, which hear required from the combobox', async () => {
        const wrapper = await mountDropdown({ required: true });

        expect(wrapper.find('label [aria-hidden="true"]').text()).toBe('*');
    });
});

describe('EsDropdownSelect description', () => {
    it('has none when there is no text under the field', async () => {
        const wrapper = await mountDropdown();

        expect(combobox(wrapper).attributes('aria-describedby')).toBeUndefined();
    });

    it('reads the message below the field', async () => {
        const wrapper = await mountDropdown({}, { message: "We'll use this for appointment reminders." });

        expect(describedByTexts(wrapper)).toEqual(["We'll use this for appointment reminders."]);
    });

    it('reads the message, then the error, when the field is invalid', async () => {
        const wrapper = await mountDropdown(
            { state: false },
            { errorMessage: 'Please select an option.', message: "We'll use this for appointment reminders." },
        );

        expect(describedByTexts(wrapper)).toEqual([
            "We'll use this for appointment reminders.",
            'Please select an option.',
        ]);
    });

    it('reads the default required message when the field is invalid and has no error message', async () => {
        const wrapper = await mountDropdown({ required: true, state: false });

        expect(describedByTexts(wrapper)).toEqual(['This field is required.']);
    });
});

// Validation libraries drive the field through `state` and the error slot: the props API.
describe('EsDropdownSelect validation state', () => {
    it('marks the combobox invalid only when state is false', async () => {
        const invalid = await mountDropdown({ state: false });
        const neutral = await mountDropdown({ state: null });
        const valid = await mountDropdown({ state: true });

        expect(combobox(invalid).attributes('aria-invalid')).toBe('true');
        expect(combobox(neutral).attributes('aria-invalid')).toBeUndefined();
        expect(combobox(valid).attributes('aria-invalid')).toBeUndefined();
    });

    it('shows the error message only when state is false', async () => {
        const slots = { errorMessage: 'Please select an option.' };
        const invalid = await mountDropdown({ state: false }, slots);
        const neutral = await mountDropdown({ state: null }, slots);

        expect(invalid.text()).toContain('Please select an option.');
        expect(neutral.text()).not.toContain('Please select an option.');
    });

    it('shows no error for an invalid field with neither an error message nor required', async () => {
        const wrapper = await mountDropdown({ state: false });

        expect(wrapper.text()).not.toContain('This field is required.');
    });

    it('passes blur through, for touch-on-blur validation', async () => {
        const onBlur = vi.fn();
        const wrapper = await mountDropdown({ onBlur });

        await combobox(wrapper).trigger('blur');

        expect(onBlur).toHaveBeenCalledOnce();
    });
});
