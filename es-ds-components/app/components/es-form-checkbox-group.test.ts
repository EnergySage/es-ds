import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it, vi } from 'vitest';
import EsFormCheckboxGroup from './es-form-checkbox-group.vue';

const OPTIONS = [
    { text: 'Solar panels', value: 'solar' },
    { text: 'Home battery', value: 'battery' },
    { text: 'Heat pump', value: 'heat-pump' },
];

function mountGroup(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    return mountSuspended(EsFormCheckboxGroup, {
        props: { label: 'Which upgrades interest you?', name: 'upgrades', options: OPTIONS, ...props },
        slots,
    });
}

const checkboxes = (wrapper: Awaited<ReturnType<typeof mountGroup>>) => wrapper.findAll('input[type="checkbox"]');

// The text each id in the group's aria-describedby points at, in order: what a screen reader reads after the name.
// Runs of spaces count as one, as they do in a browser.
function describedByTexts(wrapper: Awaited<ReturnType<typeof mountGroup>>) {
    const ids = wrapper.find('fieldset').attributes('aria-describedby')?.split(' ') ?? [];
    return ids.map((id) => wrapper.find(`[id="${id}"]`).text().replace(/\s+/g, ' '));
}

describe('EsFormCheckboxGroup options', () => {
    it('renders a checkbox for each option, checking the ones in the v-model', async () => {
        const wrapper = await mountGroup({ modelValue: ['battery'] });

        expect(wrapper.findAll('label').map((label) => label.text())).toEqual(OPTIONS.map((option) => option.text));
        expect(checkboxes(wrapper).map((input) => (input.element as HTMLInputElement).checked)).toEqual([
            false,
            true,
            false,
        ]);
    });

    it('adds an option to the v-model when it is checked, keeping the others', async () => {
        const wrapper = await mountGroup({ modelValue: ['battery'] });

        await checkboxes(wrapper)[0]!.setValue(true);

        expect(wrapper.emitted('update:modelValue')).toEqual([[['battery', 'solar']]]);
    });

    it('removes only the option that is unchecked', async () => {
        const wrapper = await mountGroup({ modelValue: ['battery', 'solar'] });

        await checkboxes(wrapper)[1]!.setValue(false);

        expect(wrapper.emitted('update:modelValue')).toEqual([[['solar']]]);
    });

    it("links each option's label to its own checkbox when options have no ids", async () => {
        const wrapper = await mountGroup();
        const inputIds = checkboxes(wrapper).map((input) => input.attributes('id'));

        expect(new Set(inputIds).size).toBe(OPTIONS.length);
        expect(wrapper.findAll('label').map((label) => label.attributes('for'))).toEqual(inputIds);
    });

    it('disables an option marked disabled', async () => {
        const wrapper = await mountGroup({ options: [{ text: 'Solar panels', value: 'solar', disabled: true }] });

        expect(checkboxes(wrapper)[0]!.attributes('disabled')).toBeDefined();
    });
});

describe('EsFormCheckboxGroup name', () => {
    it('names the group with its label', async () => {
        const wrapper = await mountGroup();

        expect(wrapper.find('fieldset > legend').text()).toBe('Which upgrades interest you?');
    });

    it('says required in the name, and hides the asterisk from screen readers', async () => {
        const wrapper = await mountGroup({ required: true });
        const asterisk = wrapper.find('legend [aria-hidden="true"]');

        expect(asterisk.text()).toBe('*');
        asterisk.element.remove();
        expect(wrapper.find('legend').text()).toBe('Which upgrades interest you? (required)');
    });
});

describe('EsFormCheckboxGroup description', () => {
    it('has none when there is no message or error', async () => {
        const wrapper = await mountGroup();

        expect(wrapper.find('fieldset').attributes('aria-describedby')).toBeUndefined();
    });

    it('reads the message, then the error, announced as one, when the group is invalid', async () => {
        const wrapper = await mountGroup(
            { state: false },
            { errorMessage: 'Please choose at least one.', message: 'You can change this later.' },
        );

        expect(describedByTexts(wrapper)).toEqual([
            'You can change this later.',
            'Error: Please choose at least one.',
        ]);
    });

    it('reads the default required message when the group is invalid and has no error message', async () => {
        const wrapper = await mountGroup({ required: true, state: false });

        expect(describedByTexts(wrapper)).toEqual(['Error: This field is required.']);
    });

    it('keeps the text a consumer linked, and reads it first', async () => {
        const wrapper = await mountGroup({
            id: 'upgrades',
            'aria-describedby': 'page-note',
            required: true,
            state: false,
        });

        expect(wrapper.find('fieldset').attributes('aria-describedby')).toBe('page-note upgrades-error');
    });
});

// Validation libraries drive the group through `state` and the error slot: the props API.
describe('EsFormCheckboxGroup validation state', () => {
    it('shows the error message only when state is false', async () => {
        const slots = { errorMessage: 'Please choose at least one.' };
        const invalid = await mountGroup({ state: false }, slots);
        const neutral = await mountGroup({ required: true }, slots);

        expect(invalid.text()).toContain('Please choose at least one.');
        expect(neutral.text()).not.toContain('Please choose at least one.');
    });

    it('passes change through, for validation when an option is picked', async () => {
        const onChange = vi.fn();
        const wrapper = await mountGroup({ onChange });

        await checkboxes(wrapper)[0]!.trigger('change');

        expect(onChange).toHaveBeenCalledOnce();
    });
});
