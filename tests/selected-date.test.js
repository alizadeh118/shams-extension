import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseSelectedDate } from '../utils/selected-date.js';
import { parseDate } from '../utils/parse-date.js';
import { DEFAULTS, formatPersianDate } from '../settings.js';

for (const text of [
    '1405/07/19', '19/07/1405', '1405-07-19',
    '۱۴۰۵/۰۷/۱۹', '١٤٠٥/٠٧/١٩',
    '1699/10/11', 'October 11th, 1405',
]) {
    test(`does not convert a year below 1700: ${text}`, () => {
        assert.equal(parseSelectedDate(text), null);
    });
}

test('rejects a year below 1700 before constructing a Date', () => {
    assert.equal(parseDate('1405/07/19', 'YYYY/MM/DD'), null);
});

for (const month of [
    'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
]) {
    test(`does not convert a selection containing ${month}`, () => {
        assert.equal(parseSelectedDate(`۱۹ ${month} ۱۴۰۵`), null);
        // Even a Gregorian-looking year must not override a Persian month.
        assert.equal(parseSelectedDate(`2026/10/11 ${month}`), null);
    });
}

for (const text of ['2026/10/11', '۲۰۲۶/۱۰/۱۱', '٢٠٢٦/١٠/١١', ' October 11th, 2026 ']) {
    test(`continues converting Gregorian dates: ${text}`, () => {
        const parsed = parseSelectedDate(text);
        assert.ok(parsed);
        assert.deepEqual(parsed.date, new Date(2026, 9, 11));
        assert.equal(formatPersianDate(parsed.date, { ...DEFAULTS, digits: 'latn' }), '1405/7/19');
    });
}

test('accepts the minimum supported year', () => {
    assert.deepEqual(parseSelectedDate('1700/10/11')?.date, new Date(1700, 9, 11));
});

test('preserves the ambiguity indicator', () => {
    assert.equal(parseSelectedDate('01/02/2026')?.ambiguous, true);
    assert.equal(parseSelectedDate('October 11th, 2026')?.ambiguous, false);
});

for (const text of ['', 'some text']) {
    test(`ignores a selection without a date: ${JSON.stringify(text)}`, () => {
        assert.equal(parseSelectedDate(text), null);
    });
}
