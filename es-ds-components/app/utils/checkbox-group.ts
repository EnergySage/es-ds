import type { InjectionKey } from 'vue';

/**
 * Gives the checkboxes in a group the id of the group's error, or undefined when no error is showing. Each checkbox
 * links to the error itself, because not every browser has VoiceOver read text that is only linked to the group.
 */
export const ES_CHECKBOX_GROUP_ERROR_ID_KEY: InjectionKey<() => string | undefined> = Symbol('esCheckboxGroupErrorId');
