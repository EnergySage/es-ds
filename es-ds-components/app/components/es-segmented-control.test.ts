import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import EsSegmentedControl from './es-segmented-control.vue';

const options = [{ label: '90 days' }, { label: '3 months' }, { label: '1 year' }];

const mountControl = (props = {}) =>
    mountSuspended(EsSegmentedControl, { props: { label: 'Timeframe', modelValue: 1, options, ...props } });

describe('es-segmented-control', () => {
    it('checks only the option at the v-model index', async () => {
        const wrapper = await mountControl();
        const checked = wrapper.findAll('[role="radio"][aria-checked="true"]');

        expect(checked.map((option) => option.text())).toEqual(['3 months']);
    });

    it('emits the index of a clicked option once', async () => {
        const wrapper = await mountControl();
        await wrapper.findAll('[role="radio"]')[2]!.trigger('click');

        expect(wrapper.emitted('update:modelValue')).toEqual([[2]]);
    });

    it('keeps the selection when the selected option is clicked', async () => {
        const wrapper = await mountControl();
        await wrapper.findAll('[role="radio"]')[1]!.trigger('click');

        expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    });

    it('ignores clicks when disabled', async () => {
        const wrapper = await mountControl({ disabled: true });
        await wrapper.findAll('[role="radio"]')[2]!.trigger('click');

        expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    });
});
