import assert from 'node:assert/strict';
import { test } from 'node:test';
import guessFormat from 'moment-guess';
import { parseDate } from '../utils/parse-date.js';
import { DEFAULTS, formatPersianDate } from '../settings.js';

function parseGuessedDate(text) {
    const guessed = guessFormat(text);
    assert.ok(guessed, `Expected a format for ${text}`);
    return parseDate(text, Array.isArray(guessed) ? guessed[0] : guessed);
}

test('converts October 11th, 2026 to its Persian date using the guessed format', () => {
    const text = 'October 11th, 2026';
    assert.equal(guessFormat(text), 'MMMM Do, YYYY');
    const date = parseGuessedDate(text);
    assert.deepEqual(date, new Date(2026, 9, 11));
    assert.equal(formatPersianDate(date, { ...DEFAULTS, digits: 'latn' }), '1405/7/19');
});

for (const [text, day] of [
    ['October 1st, 2026', 1],
    ['October 2nd, 2026', 2],
    ['October 3rd, 2026', 3],
    ['October 21st, 2026', 21],
    ['11th October 2026', 11],
    ['11th Oct 2026', 11],
]) {
    test(`parses ordinal date ${text}`, () => {
        assert.deepEqual(parseGuessedDate(text), new Date(2026, 9, day));
    });
}

for (const [text, format, day] of [
    ['2026/10/11', 'YYYY/MM/DD', 11],
    ['11 Oct 2026', 'DD MMM YYYY', 11],
    ['October 11, 2026', 'MMMM DD, YYYY', 11],
    ['Oct 1, 2026', 'MMM D, YYYY', 1],
    ['26/10/11', 'YY/MM/DD', 11],
]) {
    test(`preserves parsing of ${format}`, () => {
        assert.deepEqual(parseDate(text, format), new Date(2026, 9, day));
    });
}
