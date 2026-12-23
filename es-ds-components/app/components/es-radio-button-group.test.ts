import { mountSuspended } from '@nuxt/test-utils/runtime';
import type { DOMWrapper, VueWrapper } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import EsRadioButton from './es-radio-button.vue';
import EsRadioButtonGroup from './es-radio-button-group.vue';

const OPTIONS = [
    { text: 'Apple', value: 'apple' },
    { text: 'Banana', value: 'banana' },
];

function mountGroup(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    return mountSuspended(EsRadioButtonGroup, {
        props: { label: 'Choose a fruit', name: 'fruit', options: OPTIONS, modelValue: 'apple', ...props },
        slots,
    });
}

// The text each id in the element's aria-describedby points at, in order: what a screen reader reads after the name.
function describedByTexts(wrapper: Pick<VueWrapper, 'find'>, element: DOMWrapper<Element>) {
    const ids = element.attributes('aria-describedby')?.split(' ') ?? [];
    return ids.map((id) => wrapper.find(`[id="${id}"]`).text());
}

const optionLabels = (wrapper: Awaited<ReturnType<typeof mountGroup>>) =>
    wrapper.findAll('label').map((label) => label.text());

// A browser fires click, then change, when a radio is picked; happy-dom checks the radio on a dispatched click but
// doesn't fire change, so this fires it.
async function pick(input: DOMWrapper<Element>) {
    await input.trigger('click');
    await input.trigger('change');
}

describe('EsRadioButtonGroup legend', () => {
    it('names the group with its label', async () => {
        const wrapper = await mountGroup();

        const legendId = wrapper.find('[role="radiogroup"]').attributes('aria-labelledby');

        expect(wrapper.find(`legend[id="${legendId}"]`).text()).toBe('Choose a fruit');
    });

    it('gives the legend `${id}-legend`, focusable for jump links, when the group has an id', async () => {
        const wrapper = await mountGroup({ id: 'process' });

        expect(wrapper.find('fieldset').attributes('id')).toBe('process');
        expect(wrapper.find('legend').attributes('id')).toBe('process-legend');
        expect(wrapper.find('legend').attributes('tabindex')).toBe('-1');
    });

    it('gives the legend a generated id when the group has none', async () => {
        const wrapper = await mountGroup();
        const legendId = wrapper.find('legend').attributes('id');

        expect(legendId).toBeTruthy();
        expect(legendId).not.toContain('undefined');
    });
});

describe('EsRadioButtonGroup options', () => {
    it('renders a radio for each option, checking the v-model', async () => {
        const wrapper = await mountGroup();
        const inputs = wrapper.findAll('input[type="radio"]');

        expect(optionLabels(wrapper)).toEqual(['Apple', 'Banana']);
        expect(inputs.map((input) => (input.element as HTMLInputElement).checked)).toEqual([true, false]);
    });

    it('sends one update, with the option value, when an option is picked', async () => {
        const wrapper = await mountGroup();

        await pick(wrapper.findAll('input[type="radio"]')[1]!);

        expect(wrapper.emitted('update:model-value')).toEqual([['banana']]);
    });

    it("links each option's label to its own input when options have no ids", async () => {
        const wrapper = await mountGroup();
        const inputIds = wrapper.findAll('input[type="radio"]').map((input) => input.attributes('id'));

        expect(new Set(inputIds).size).toBe(OPTIONS.length);
        expect(wrapper.findAll('label').map((label) => label.attributes('for'))).toEqual(inputIds);
    });
});

describe('EsRadioButtonGroup required', () => {
    it('marks the group required for screen readers', async () => {
        const required = await mountGroup({ required: true });
        const optional = await mountGroup();

        expect(required.find('[role="radiogroup"]').attributes('aria-required')).toBe('true');
        expect(optional.find('[role="radiogroup"]').attributes('aria-required')).toBeUndefined();
    });

    it('hides the asterisk from screen readers, which hear required from the group', async () => {
        const wrapper = await mountGroup({ required: true });

        expect(wrapper.find('legend [aria-hidden="true"]').text()).toBe('*');
    });
});

describe('EsRadioButtonGroup description', () => {
    it('has none when there is no message or error', async () => {
        const wrapper = await mountGroup();

        expect(wrapper.find('[role="radiogroup"]').attributes('aria-describedby')).toBeUndefined();
    });

    it('reads the message with the group, and the error with each radio button', async () => {
        const wrapper = await mountGroup(
            { state: false },
            { errorMessage: 'Please choose one.', message: 'You can change this later.' },
        );

        const group = wrapper.find('[role="radiogroup"]');
        const radios = wrapper.findAll('input[type="radio"]');

        expect(describedByTexts(wrapper, group)).toEqual(['You can change this later.']);
        expect(radios.map((radio) => describedByTexts(wrapper, radio))).toEqual([
            ['Please choose one.'],
            ['Please choose one.'],
        ]);
    });

    it('reads the error with radio buttons in the default slot, only while it shows', async () => {
        const wrapper = await mountSuspended(
            {
                components: { EsRadioButton, EsRadioButtonGroup },
                props: { state: Boolean },
                template: `
                    <es-radio-button-group label="Choose a fruit" required :state="state">
                        <div><es-radio-button name="fruit" value="apple" display-name="Apple" /></div>
                    </es-radio-button-group>`,
            },
            { props: { state: false } },
        );

        expect(describedByTexts(wrapper, wrapper.find('input'))).toEqual(['This field is required.']);

        await wrapper.setProps({ state: true });

        expect(wrapper.find('input').attributes('aria-describedby')).toBeUndefined();
    });

    it('reads the default required message when the group is invalid and has no error message', async () => {
        const wrapper = await mountGroup({ required: true, state: false });

        expect(describedByTexts(wrapper, wrapper.find('input'))).toEqual(['This field is required.']);
    });

    it('keeps the text a consumer linked, and reads it first', async () => {
        const wrapper = await mountGroup(
            { 'aria-describedby': 'page-note' },
            { message: 'You can change this later.' },
        );

        expect(wrapper.find('[role="radiogroup"]').attributes('aria-describedby')).toMatch(/^page-note \S+$/);
    });
});

// Validation libraries drive the group through `state` and the error slot: the props API.
describe('EsRadioButtonGroup validation state', () => {
    it('marks the group invalid only when state is false', async () => {
        const invalid = await mountGroup({ state: false });
        const neutral = await mountGroup();
        const valid = await mountGroup({ state: true });

        expect(invalid.find('[role="radiogroup"]').attributes('aria-invalid')).toBe('true');
        expect(neutral.find('[role="radiogroup"]').attributes('aria-invalid')).toBeUndefined();
        expect(valid.find('[role="radiogroup"]').attributes('aria-invalid')).toBeUndefined();
    });

    it('shows the error message only when state is false', async () => {
        const slots = { errorMessage: 'Please choose one.' };
        const invalid = await mountGroup({ state: false }, slots);
        const neutral = await mountGroup({ required: true }, slots);

        expect(invalid.text()).toContain('Please choose one.');
        expect(neutral.text()).not.toContain('Please choose one.');
    });

    it('passes change through, for validation when an option is picked', async () => {
        const onChange = vi.fn();
        const wrapper = await mountGroup({ onChange });

        await wrapper.findAll('input[type="radio"]')[1]!.trigger('change');

        expect(onChange).toHaveBeenCalledOnce();
    });
});
