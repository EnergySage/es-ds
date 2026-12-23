import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import EsVerificationCode from './es-verification-code.vue';

// The nuxt-primevue module doesn't load in the test environment, so PrimeVue's InputOtp gets its config here.
function mountCode(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
    return mountSuspended(EsVerificationCode, {
        props,
        slots,
        global: { mocks: { $primevue: { config: { unstyled: true } } } },
    });
}

type Wrapper = Awaited<ReturnType<typeof mountCode>>;

const shownDigits = (wrapper: Wrapper) =>
    wrapper.findAll('input').map((input) => (input.element as HTMLInputElement).value);

const lastUpdate = (wrapper: Wrapper) => wrapper.emitted('update:modelValue')?.at(-1)?.[0];

// Whether the browser would go on to do what it normally does with the event.
function isLeftToBrowser(wrapper: Wrapper, event: Event) {
    wrapper.find('input').element.dispatchEvent(event);
    return !event.defaultPrevented;
}

function paste(wrapper: Wrapper, text: string) {
    const event = new Event('paste', { bubbles: true, cancelable: true });
    Object.assign(event, { clipboardData: { getData: () => text } });
    wrapper.find('input').element.dispatchEvent(event);
}

// The text each id in the group's aria-describedby points at, in order: what a screen reader reads after the name.
// Runs of spaces count as one, as they do in a browser.
function describedByTexts(wrapper: Wrapper) {
    const ids = wrapper.find('fieldset').attributes('aria-describedby')?.split(' ') ?? [];
    return ids.map((id) => wrapper.find(`[id="${id}"]`).text().replace(/\s+/g, ' '));
}

describe('EsVerificationCode keyboard', () => {
    it.each(['Tab', 'Enter', 'Delete', 'Escape'])(
        "doesn't block %s, so keyboard users can leave or submit",
        async (key) => {
            const wrapper = await mountCode();
            const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, code: key, key });

            expect(isLeftToBrowser(wrapper, event)).toBe(true);
        },
    );

    it('accepts digits and nothing else', async () => {
        const wrapper = await mountCode();
        const typing = (data: string) => new InputEvent('beforeinput', { bubbles: true, cancelable: true, data });

        expect(isLeftToBrowser(wrapper, typing('7'))).toBe(true);
        expect(isLeftToBrowser(wrapper, typing('x'))).toBe(false);
    });
});

describe('EsVerificationCode v-model', () => {
    it('shows a starting code', async () => {
        const wrapper = await mountCode({ charCount: 4, modelValue: ['1', '2', '3', '4'] });

        expect(shownDigits(wrapper)).toEqual(['1', '2', '3', '4']);
    });

    it('sends each typed digit', async () => {
        const wrapper = await mountCode();

        await wrapper.findAll('input')[0]!.setValue('4');
        await wrapper.findAll('input')[1]!.setValue('2');

        expect(lastUpdate(wrapper)).toEqual(['4', '2']);
    });

    it('spreads a code that autofill puts in the first box over all of them', async () => {
        const wrapper = await mountCode();

        await wrapper.find('input').setValue('12345');

        expect(lastUpdate(wrapper)).toEqual(['1', '2', '3', '4', '5']);
        expect(shownDigits(wrapper)).toEqual(['1', '2', '3', '4', '5']);
    });

    it('spreads the code again when autofill repeats it', async () => {
        const wrapper = await mountCode({ modelValue: ['1', '2', '3', '4', '5'] });

        await wrapper.find('input').setValue('12345');
        await nextTick();

        expect(shownDigits(wrapper)).toEqual(['1', '2', '3', '4', '5']);
    });

    it('ignores spaces, dashes and extra digits in a pasted code', async () => {
        const wrapper = await mountCode();

        paste(wrapper, ' 123-4567 ');

        expect(lastUpdate(wrapper)).toEqual(['1', '2', '3', '4', '5']);
    });

    it('keeps the code when something without digits is pasted', async () => {
        const wrapper = await mountCode({ modelValue: ['1', '2'] });

        paste(wrapper, 'hello');

        expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    });
});

describe('EsVerificationCode names', () => {
    it('names the group and each box', async () => {
        const wrapper = await mountCode({ charCount: 3, label: 'Enter the code we texted you' });

        expect(wrapper.find('legend').text()).toBe('Enter the code we texted you');
        expect(wrapper.findAll('input').map((input) => input.attributes('aria-label'))).toEqual([
            'Digit 1 of 3',
            'Digit 2 of 3',
            'Digit 3 of 3',
        ]);
    });

    it('has a name without a label', async () => {
        const wrapper = await mountCode();

        expect(wrapper.find('fieldset').attributes('aria-label')).toBe('Verification code');
    });

    it('says required in the name, and hides the asterisk from screen readers', async () => {
        const wrapper = await mountCode({ label: 'Code', required: true });

        wrapper.find('legend [aria-hidden="true"]').element.remove();

        expect(wrapper.find('legend').text()).toBe('Code (required)');
    });

    it('has its own ids, so two on a page do not clash', async () => {
        const wrapper = await mountSuspended(
            {
                components: { EsVerificationCode },
                template: '<div><es-verification-code id="first" /><es-verification-code id="second" /></div>',
            },
            { global: { mocks: { $primevue: { config: { unstyled: true } } } } },
        );
        const ids = wrapper.findAll('input').map((input) => input.attributes('id'));

        expect(ids).toHaveLength(10);
        expect(new Set(ids).size).toBe(10);
    });

    it('offers the code from a text message in the first box only', async () => {
        const wrapper = await mountCode({ charCount: 3 });

        expect(wrapper.findAll('input').map((input) => input.attributes('autocomplete'))).toEqual([
            'one-time-code',
            'off',
            'off',
        ]);
    });
});

describe('EsVerificationCode description', () => {
    it('has none when there is no message or error', async () => {
        const wrapper = await mountCode();

        expect(wrapper.find('fieldset').attributes('aria-describedby')).toBeUndefined();
    });

    it('reads the message, then the error, announced as one, when the code is invalid', async () => {
        const wrapper = await mountCode(
            { state: false },
            { errorMessage: "That code didn't work.", message: 'It expires in 10 minutes.' },
        );

        expect(describedByTexts(wrapper)).toEqual(['It expires in 10 minutes.', "Error: That code didn't work."]);
    });

    it('shows the default required message only when the code is invalid', async () => {
        const invalid = await mountCode({ required: true, state: false });
        const neutral = await mountCode({ required: true });

        expect(describedByTexts(invalid)).toEqual(['Error: This field is required.']);
        expect(neutral.text()).not.toContain('This field is required.');
    });
});
