import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime';
import { afterEach, describe, expect, it, vi } from 'vitest';
import EsZipCodeForm from './es-zip-code-form.vue';

const { navigateToMock } = vi.hoisted(() => ({ navigateToMock: vi.fn() }));
mockNuxtImport('navigateTo', () => navigateToMock);

afterEach(() => {
    navigateToMock.mockReset();
    vi.restoreAllMocks();
});

// The nuxt-primevue module doesn't load in the test environment, so PrimeVue's InputText gets its config here.
function mountZipForm(props: Record<string, unknown> = {}) {
    return mountSuspended(EsZipCodeForm, {
        props: { url: 'https://example.com/quotes/{zip_code}/', replaceFieldNameInUrl: true, ...props },
        global: { mocks: { $primevue: { config: { unstyled: true } } } },
    });
}

async function submitZip(wrapper: Awaited<ReturnType<typeof mountZipForm>>, zip: string) {
    await wrapper.find('input[name="zip_code"]').setValue(zip);
    await wrapper.find('form').trigger('submit');
}

describe('EsZipCodeForm submit', () => {
    it.each(['', '0213', '021390', 'abcde'])('shows the error and goes nowhere for %j', async (zip) => {
        const wrapper = await mountZipForm();

        await submitZip(wrapper, zip);

        expect(wrapper.text()).toContain('Please enter a 5-digit zip code.');
        expect(navigateToMock).not.toHaveBeenCalled();
    });

    it('goes to the url with the ZIP filled in for a valid ZIP', async () => {
        const wrapper = await mountZipForm();

        await submitZip(wrapper, '02139');

        expect(wrapper.text()).not.toContain('Please enter a 5-digit zip code.');
        expect(navigateToMock).toHaveBeenCalledWith('https://example.com/quotes/02139/', {
            external: true,
            open: { target: '_self' },
        });
    });

    it('submits the form itself when the url has no ZIP placeholder to fill', async () => {
        const submit = vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(() => {});
        const wrapper = await mountZipForm({ url: 'https://example.com/quotes/', replaceFieldNameInUrl: false });

        await submitZip(wrapper, '02139');

        expect(submit).toHaveBeenCalledOnce();
        expect(wrapper.find('form').attributes('action')).toBe('https://example.com/quotes/');
    });
});
