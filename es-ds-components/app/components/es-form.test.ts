import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it, vi } from 'vitest';
import EsForm from './es-form.vue';

describe('EsForm native validation', () => {
    it("turns off the browser's own validation, so the app's runs on submit", async () => {
        const wrapper = await mountSuspended(EsForm);

        expect((wrapper.find('form').element as HTMLFormElement).noValidate).toBe(true);
    });

    it('lets a consumer turn the browser validation back on', async () => {
        const wrapper = await mountSuspended(EsForm, { attrs: { novalidate: false } });

        expect((wrapper.find('form').element as HTMLFormElement).noValidate).toBe(false);
    });

    it("passes submit through to the consumer's handler once", async () => {
        const onSubmit = vi.fn();
        const wrapper = await mountSuspended(EsForm, { attrs: { onSubmit } });

        await wrapper.find('form').trigger('submit');

        expect(onSubmit).toHaveBeenCalledOnce();
    });
});
