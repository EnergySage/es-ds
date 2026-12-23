import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it, vi } from 'vitest';
import EsFormRadioCards from './es-form-radio-cards.vue';

const OPTIONS = [
    { id: 'property-home', text: 'Home', value: 'home' },
    { id: 'property-business', text: 'Business', value: 'business' },
];

function mountCards(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    return mountSuspended(EsFormRadioCards, {
        props: { id: 'property', label: 'Choose a property type', name: 'property', options: OPTIONS, ...props },
        slots,
    });
}

// The text each card's aria-describedby points at: what a screen reader reads after the card's name.
function describedByTexts(wrapper: Awaited<ReturnType<typeof mountCards>>) {
    const ids = wrapper.findAll('input').map((input) => input.attributes('aria-describedby'));
    return ids.map((id) => id && wrapper.find(`[id="${id}"]`).text());
}

describe('EsFormRadioCards name', () => {
    it('has one radiogroup, named by the legend', async () => {
        const wrapper = await mountCards();
        const groups = wrapper.findAll('[role="radiogroup"]');

        expect(groups).toHaveLength(1);
        expect(wrapper.find(`legend[id="${groups[0]!.attributes('aria-labelledby')}"]`).text()).toBe(
            'Choose a property type',
        );
    });
});

describe('EsFormRadioCards required', () => {
    it('marks the group required for screen readers', async () => {
        const required = await mountCards({ required: true });
        const optional = await mountCards();

        expect(required.find('[role="radiogroup"]').attributes('aria-required')).toBe('true');
        expect(optional.find('[role="radiogroup"]').attributes('aria-required')).toBeUndefined();
    });

    it('hides the asterisk from screen readers, which hear required from the group', async () => {
        const wrapper = await mountCards({ required: true });

        expect(wrapper.find('legend [aria-hidden="true"]').text()).toBe('*');
    });
});

describe('EsFormRadioCards description', () => {
    it('has none when there is no error', async () => {
        const wrapper = await mountCards();

        expect(describedByTexts(wrapper)).toEqual([undefined, undefined]);
    });

    it('reads the error with each card when the group is invalid', async () => {
        const wrapper = await mountCards({ state: false }, { errorMessage: 'Please choose one.' });

        expect(describedByTexts(wrapper)).toEqual(['Please choose one.', 'Please choose one.']);
    });

    it('reads the default required message when the group is invalid and has no error message', async () => {
        const wrapper = await mountCards({ required: true, state: false });

        expect(describedByTexts(wrapper)).toEqual(['This field is required.', 'This field is required.']);
    });

    it('keeps the text a consumer linked to the group', async () => {
        const wrapper = await mountCards({ 'aria-describedby': 'page-note', required: true, state: false });

        expect(wrapper.find('[role="radiogroup"]').attributes('aria-describedby')).toBe('page-note');
    });
});

// Validation libraries drive the group through `state` and the error slot: the props API.
describe('EsFormRadioCards validation state', () => {
    it('marks the group invalid only when state is false', async () => {
        const invalid = await mountCards({ state: false });
        const neutral = await mountCards();
        const valid = await mountCards({ state: true });

        expect(invalid.find('[role="radiogroup"]').attributes('aria-invalid')).toBe('true');
        expect(neutral.find('[role="radiogroup"]').attributes('aria-invalid')).toBeUndefined();
        expect(valid.find('[role="radiogroup"]').attributes('aria-invalid')).toBeUndefined();
    });

    it('shows the error message only when state is false', async () => {
        const slots = { errorMessage: 'Please choose one.' };
        const invalid = await mountCards({ state: false }, slots);
        const neutral = await mountCards({ required: true }, slots);

        expect(invalid.text()).toContain('Please choose one.');
        expect(neutral.text()).not.toContain('Please choose one.');
    });

    it('passes change through, for validation when an option is picked', async () => {
        const onChange = vi.fn();
        const wrapper = await mountCards({ onChange });

        await wrapper.findAll('input[type="radio"]')[1]!.trigger('change');

        expect(onChange).toHaveBeenCalledOnce();
    });
});
