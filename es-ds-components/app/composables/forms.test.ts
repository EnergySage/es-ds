// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import type { App } from 'vue';
import { createApp, nextTick, reactive } from 'vue';
import { vuelidateEmail, vuelidateRequired } from '../utils/forms';
import vuelidateKeys from '../utils/vuelidate-keys';
import { useEsForms } from './forms';

const apps: App[] = [];
afterEach(() => {
    apps.forEach((app) => app.unmount());
    apps.length = 0;
});

/** run the composable inside a real component, as Vuelidate expects */
function setupForm(email = '') {
    const state = reactive({ form: { email, name: '' } });
    const rules = {
        form: {
            email: { [vuelidateKeys.REQUIRED]: vuelidateRequired, [vuelidateKeys.EMAIL]: vuelidateEmail },
            name: {},
        },
    };
    let form!: ReturnType<typeof useEsForms>;
    const app = createApp({
        setup() {
            form = useEsForms(rules, state);
            return () => null;
        },
    });
    app.mount(document.createElement('div'));
    apps.push(app);
    return { form, state };
}

describe('useEsForms validateState', () => {
    it('is null, showing no state, before the field is touched', () => {
        const { form } = setupForm();

        expect(form.validateState('form.email')).toBeNull();
    });

    it('is false once an invalid field is touched', () => {
        const { form } = setupForm();

        form.v$.value.form.email.$touch();

        expect(form.validateState('form.email')).toBe(false);
    });

    it('is true once a valid field is touched', () => {
        const { form } = setupForm('name@example.com');

        form.v$.value.form.email.$touch();

        expect(form.validateState('form.email')).toBe(true);
    });

    it('follows the value after the field is touched', async () => {
        const { form, state } = setupForm();
        form.v$.value.form.email.$touch();

        state.form.email = 'name@example.com';
        await nextTick();

        expect(form.validateState('form.email')).toBe(true);
    });

    it('is null for a field with no rules', () => {
        const { form } = setupForm();

        expect(form.validateState('form.phone')).toBeNull();
    });
});

describe('useEsForms touchOnChange', () => {
    it('leaves an untouched field untouched, so it shows no error yet', () => {
        const { form } = setupForm();

        form.touchOnChange('form.email');

        expect(form.validateState('form.email')).toBeNull();
    });

    it('keeps validating a field that was already touched', () => {
        const { form } = setupForm();
        form.v$.value.form.email.$touch();

        form.touchOnChange('form.email');

        expect(form.validateState('form.email')).toBe(false);
    });
});

// Consumers map these validator keys to their own error messages, so the keys are the contract.
describe('useEsForms formErrors', () => {
    it('lists the failing validator keys for each field after validation', async () => {
        const { form } = setupForm();

        await form.v$.value.$validate();

        expect(form.formErrors.value).toEqual({ email: [vuelidateKeys.REQUIRED] });
    });

    it('names the format check when the value is filled in but malformed', async () => {
        const { form } = setupForm('name@example');

        await form.v$.value.$validate();

        expect(form.formErrors.value).toEqual({ email: [vuelidateKeys.EMAIL] });
    });

    it('is empty when every field is valid', async () => {
        const { form } = setupForm('name@example.com');

        await form.v$.value.$validate();

        expect(form.formErrors.value).toEqual({});
    });
});

describe('useEsForms submit state', () => {
    it('marks a submit in progress and hides any earlier form message', () => {
        const { form } = setupForm();
        form.showFormError();

        form.startSubmit();

        expect(form.isSubmitInProgress.value).toBe(true);
        expect(form.formShowError.value).toBe(false);
        expect(form.formShowSuccess.value).toBe(false);
    });

    it('clears the in-progress flag when the submit stops', () => {
        const { form } = setupForm();
        form.startSubmit();

        form.stopSubmit();

        expect(form.isSubmitInProgress.value).toBe(false);
    });
});

describe('useEsForms form messages', () => {
    it('shows a danger message for a form error', () => {
        const { form } = setupForm();

        form.showFormError();

        expect(form.formShowError.value).toBe(true);
        expect(form.formMsgVariant.value).toBe('danger');
    });

    it('shows a success message for a form success', () => {
        const { form } = setupForm();

        form.showFormSuccess();

        expect(form.formShowSuccess.value).toBe(true);
        expect(form.formMsgVariant.value).toBe('success');
    });

    it('hides each message on request', () => {
        const { form } = setupForm();
        form.showFormError();
        form.showFormSuccess();

        form.hideFormError();
        form.hideFormSuccess();

        expect(form.formShowError.value).toBe(false);
        expect(form.formShowSuccess.value).toBe(false);
    });
});
