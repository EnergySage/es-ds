import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import EsDropdownSelect from './es-dropdown-select.vue';

// The nuxt-primevue module doesn't load in the test environment, so PrimeVue's Dropdown gets its config here.
function mountDropdown(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    return mountSuspended(EsDropdownSelect, {
        props: { label: 'Preferred contact method', options: ['Email', 'Phone call'], ...props },
        slots,
        global: { mocks: { $primevue: { config: { unstyled: true } } } },
    });
}

// Validation libraries drive the field through `state` and the error slot: the props API.
describe('EsDropdownSelect validation state', () => {
    it('shows the error message only when state is false', async () => {
        const slots = { errorMessage: 'Please select an option.' };
        const invalid = await mountDropdown({ state: false }, slots);
        const neutral = await mountDropdown({ state: null }, slots);

        expect(invalid.text()).toContain('Please select an option.');
        expect(neutral.text()).not.toContain('Please select an option.');
    });

    it('shows the default required message when a required field is invalid and has no error message', async () => {
        const wrapper = await mountDropdown({ required: true, state: false });

        expect(wrapper.text()).toContain('This field is required.');
    });

    it('shows no error for an invalid field with neither an error message nor required', async () => {
        const wrapper = await mountDropdown({ state: false });

        expect(wrapper.text()).not.toContain('This field is required.');
    });
});
