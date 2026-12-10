import { mountSuspended } from '@nuxt/test-utils/runtime';
import type { DOMWrapper } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import EsRadioButtonGroup from './es-radio-button-group.vue';

const OPTIONS = [
    { text: 'Apple', value: 'apple' },
    { text: 'Banana', value: 'banana' },
];

function mountGroup(props: Record<string, unknown> = {}) {
    return mountSuspended(EsRadioButtonGroup, {
        props: { label: 'Choose a fruit', name: 'fruit', options: OPTIONS, modelValue: 'apple', ...props },
    });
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

        expect(wrapper.find('fieldset > legend').text()).toBe('Choose a fruit');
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
