import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import EsFormMsg from './es-form-msg.vue';

// The pattern forms built on useEsForms use: :show bound to a flag, and @hidden clearing it.
const FormWithMessage = defineComponent({
    setup() {
        const formShowError = ref(true);
        return () =>
            h(
                EsFormMsg,
                { show: formShowError.value, onHidden: () => (formShowError.value = false) },
                () => 'The server responded with an error.',
            );
    },
});

describe('EsFormMsg show and hidden', () => {
    it('shows its message while show is true', async () => {
        const wrapper = await mountSuspended(FormWithMessage);

        expect(wrapper.find('[role="alert"]').text()).toContain('The server responded with an error.');
    });

    it('hides the message when the close button is pressed and the form clears its flag', async () => {
        const wrapper = await mountSuspended(FormWithMessage);

        await wrapper.find('button[aria-label="Close"]').trigger('click');

        expect(wrapper.text()).not.toContain('The server responded with an error.');
    });

    it('shows nothing while show is false', async () => {
        const wrapper = await mountSuspended(EsFormMsg, {
            props: { show: false },
            slots: { default: 'The server responded with an error.' },
        });

        expect(wrapper.text()).not.toContain('The server responded with an error.');
    });
});
