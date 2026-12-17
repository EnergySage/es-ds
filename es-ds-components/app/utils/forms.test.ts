import { describe, expect, it } from 'vitest';
import {
    vuelidateEmail,
    vuelidateHasLowercaseLetter,
    vuelidateHasNumber,
    vuelidateHasSpecialCharacter,
    vuelidateHasUppercaseLetter,
    vuelidatePhone,
} from './forms';

// Downstream forms validate real user input with these, so a regex change silently accepts or rejects it.

describe('vuelidateEmail', () => {
    it.each(['name@example.com', 'first.last+tag@sub.example.co', ''])('accepts %j', (value) => {
        expect(vuelidateEmail(value)).toBe(true);
    });

    it.each(['name', 'name@example', 'name@example.c', '@example.com', 'name example@example.com'])(
        'rejects %j',
        (value) => {
            expect(vuelidateEmail(value)).toBe(false);
        },
    );
});

describe('vuelidatePhone', () => {
    it.each(['(555) 555-5555', '555-555-5555', '555.555.5555', '5555555555', '+5555555555', ''])(
        'accepts %j',
        (value) => {
            expect(vuelidatePhone(value)).toBe(true);
        },
    );

    it.each(['555-5555', '555-555-555', 'phone', '+1 555 555 5555'])('rejects %j', (value) => {
        expect(vuelidatePhone(value)).toBe(false);
    });
});

// helpers.withParams wraps each check in a { $validator, $params } object; $validator is what Vuelidate calls.
describe.each([
    ['vuelidateHasNumber', vuelidateHasNumber, 'pass1word', 'password', 'pass1word2'],
    ['vuelidateHasSpecialCharacter', vuelidateHasSpecialCharacter, 'pass$word', 'password', 'pa$$word'],
    ['vuelidateHasUppercaseLetter', vuelidateHasUppercaseLetter, 'Password', 'password', 'PassWord'],
    ['vuelidateHasLowercaseLetter', vuelidateHasLowercaseLetter, 'PASSWORd', 'PASSWORD', 'PASSWOrd'],
])('%s', (_name, factory, oneMatch, noMatch, twoMatches) => {
    const check = (times: number, value: string) => factory(times).$validator(value, {}, {});

    it('accepts a value with the character', () => {
        expect(check(1, oneMatch)).toBe(true);
    });

    it('rejects a value without it', () => {
        expect(check(1, noMatch)).toBe(false);
    });

    it('counts how many times the character appears', () => {
        expect(check(2, oneMatch)).toBe(false);
        expect(check(2, twoMatches)).toBe(true);
    });

    it('accepts an empty value, leaving that to vuelidateRequired', () => {
        expect(check(1, '')).toBe(true);
    });
});
