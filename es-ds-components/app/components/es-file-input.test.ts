import { flushPromises } from '@vue/test-utils';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import EsFileInput from './es-file-input.vue';

const PNG_BYTES = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);
const png = (name: string, size = 4) => {
    const file = new File([PNG_BYTES], name, { type: 'image/png' });
    Object.defineProperty(file, 'size', { value: size });
    return file;
};

// The nuxt-primevue module doesn't load in the test environment, so the button gets PrimeVue's config here.
function mountFileInput(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    return mountSuspended(EsFileInput, {
        props: { fileTypes: ['image/png', 'application/pdf'], ...props },
        slots,
        global: { mocks: { $primevue: { config: { unstyled: true } } } },
    });
}

type Wrapper = Awaited<ReturnType<typeof mountFileInput>>;

async function pick(wrapper: Wrapper, ...files: File[]) {
    const input = wrapper.find('input[type="file"]');
    Object.defineProperty(input.element, 'files', { configurable: true, value: files });
    await input.trigger('change');
    // the files are read before they are checked
    await new Promise((resolve) => {
        setTimeout(resolve, 20);
    });
    await flushPromises();
}

// The text each id in the button's aria-describedby points at, in order: what a screen reader reads after its name.
// Runs of spaces count as one, as they do in a browser.
function describedByTexts(wrapper: Wrapper) {
    const ids = wrapper.find('button').attributes('aria-describedby')?.split(' ') ?? [];
    return ids.map((id) => wrapper.find(`[id="${id}"]`).text().replace(/\s+/g, ' '));
}

describe('EsFileInput name and description', () => {
    it('names the group with its label, and says when it is required', async () => {
        const wrapper = await mountFileInput({ label: 'Your receipt', required: true });
        const group = wrapper.find('[role="group"]');
        const label = wrapper.find(`[id="${group.attributes('aria-labelledby')}"]`);

        label.find('[aria-hidden="true"]').element.remove();

        expect(label.text()).toBe('Your receipt (required)');
    });

    it('reads the help text with the button', async () => {
        const wrapper = await mountFileInput({}, { helpText: 'PDF or PNG only.' });

        expect(describedByTexts(wrapper)).toEqual(['PDF or PNG only.']);
    });

    it('reads the privacy text with the button, after the help text and error', async () => {
        const wrapper = await mountFileInput(
            { state: false },
            { errorMessage: 'Add your receipt.', helpText: 'PDF only.', privacyText: 'Only our team sees it.' },
        );

        expect(describedByTexts(wrapper)).toEqual(['PDF only.', 'Error: Add your receipt.', 'Only our team sees it.']);
    });

    it('reads the error with the button, announced as one, only when state is false', async () => {
        const slots = { errorMessage: 'Please add your receipt.' };
        const invalid = await mountFileInput({ state: false }, slots);
        const neutral = await mountFileInput({}, slots);

        expect(describedByTexts(invalid)).toEqual(['Error: Please add your receipt.']);
        expect(neutral.text()).not.toContain('Please add your receipt.');
    });
});

describe('EsFileInput title', () => {
    it('asks for one file or several, and gives way to the consumer', async () => {
        const several = await mountFileInput();
        const one = await mountFileInput({ multiple: false });
        const custom = await mountFileInput({ label: 'Your receipt' }, { cta: 'Upload a recent receipt' });

        expect(several.text()).toContain('Upload your files');
        expect(one.text()).toMatch(/Upload your file(?!s)/);
        expect(custom.text()).toContain('Upload a recent receipt');
        expect(custom.text()).not.toContain('Upload your');
    });

    it('names the group when there is no label', async () => {
        const wrapper = await mountFileInput({}, { cta: 'Upload a recent receipt' });
        const group = wrapper.find('[role="group"]');

        expect(wrapper.find(`[id="${group.attributes('aria-labelledby')}"]`).text()).toBe('Upload a recent receipt');
    });

    it('leaves the naming to the label when there is one', async () => {
        const wrapper = await mountFileInput({ label: 'Your receipt' });

        expect(wrapper.findAll('[role="group"]')).toHaveLength(1);
    });
});

// The component reports a file it can't accept, and the consumer says so in its own words.
describe('EsFileInput file errors', () => {
    it('reports a file that is too big, and does not pass it on', async () => {
        const wrapper = await mountFileInput({ maxFileSizeMb: 1 });

        await pick(wrapper, png('receipt.png', 2_000_000));

        expect(wrapper.emitted('fileSizeError')).toEqual([['receipt.png']]);
        expect(wrapper.emitted('readyToUpload')).toBeUndefined();
    });

    it("announces the consumer's message when it appears", async () => {
        const wrapper = await mountFileInput({ state: null }, { errorMessage: 'receipt.png is too big.' });
        const liveRegion = wrapper.find('[aria-live="polite"]');
        expect(liveRegion.text()).toBe('');

        await wrapper.setProps({ state: false });

        expect(wrapper.find('[aria-live="polite"]').element).toBe(liveRegion.element);
        expect(liveRegion.text()).toContain('receipt.png is too big.');
    });

    it('keeps the same button when an error appears, so keyboard users keep their place', async () => {
        const wrapper = await mountFileInput({ state: undefined }, { errorMessage: 'receipt.png is too big.' });
        const button = wrapper.find('button').element;

        await wrapper.setProps({ state: false });

        expect(wrapper.find('button').element).toBe(button);
        expect(wrapper.text()).toContain('receipt.png is too big.');
    });
});
