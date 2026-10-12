import guessFormat from 'moment-guess';
import { parseDate } from './parse-date.js';

const PERSIAN_MONTH = /(?:^|[^\p{L}])(?:فروردین|اردیبهشت|خرداد|تیر|مرداد|شهریور|مهر|آبان|آذر|دی|بهمن|اسفند)(?=$|[^\p{L}])/u;

export function parseSelectedDate(text) {
    const normalized = text.trim()
        .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - '۰'.charCodeAt(0)))
        .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - '٠'.charCodeAt(0)))
        .replace(/ي/g, 'ی');
    if (!normalized || PERSIAN_MONTH.test(normalized)) return null;

    let format;
    try {
        format = guessFormat(normalized);
    } catch {
        return null;
    }
    if (!format) return null;

    const ambiguous = Array.isArray(format);
    const date = parseDate(normalized, ambiguous ? format[0] : format);
    if (!date || !isFinite(date)) return null;
    return { date, ambiguous };
}
