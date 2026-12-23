import type { InjectionKey } from 'vue';

/**
 * Gives the radio buttons in a group the id of the group's error, or undefined when no error is showing. Each radio
 * button links to the error itself, because not every browser has VoiceOver read text that is only linked to the group.
 */
export const ES_RADIO_GROUP_ERROR_ID_KEY: InjectionKey<() => string | undefined> = Symbol('es-radio-group-error-id');
