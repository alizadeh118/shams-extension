// Shared settings layer: defaults, cross-browser storage access, and the
// date-formatting helper. Imported by both content.js and options.js.

export const DEFAULTS = {
    // Appearance
    bgColor: '#ffcc33',
    fgColor: '#333333',
    fontFamily: 'Vazirmatn, vazirmatn, Vazir, vazir, ShamsVazirmatn, Tahoma, sans-serif',
    fontSize: 14,
    placement: 'auto',

    // Output format
    showWeekday: false,
    monthStyle: 'numeric', // 'numeric' | 'long'
    digits: 'fa',          // 'fa' (Persian) | 'latn' (Latin)
};

const api = globalThis.browser ?? globalThis.chrome;
const store = api?.storage?.sync ?? api?.storage?.local;

export async function loadSettings() {
    if (!store) return { ...DEFAULTS };
    // Passing DEFAULTS makes storage return a default for every missing key.
    const saved = await store.get(DEFAULTS);
    return { ...DEFAULTS, ...saved };
}

export async function saveSettings(settings) {
    if (!store) return;
    await store.set(settings);
}

export function onSettingsChanged(callback) {
    if (!api?.storage?.onChanged) return;
    api.storage.onChanged.addListener((changes, area) => {
        if (area !== 'sync' && area !== 'local') return;
        callback(changes);
    });
}

// Formats a Gregorian Date into a Shamsi (Persian) date string using native
// Intl — no extra dependency. Driven entirely by the user's saved settings.
//
// We assemble the parts by hand instead of relying on Intl's full-date pattern:
// for fa-IR with a long month name that pattern renders as "year month day، weekday"
// (e.g. "۱۴۰۳ آذر ۲۹، پنجشنبه"), whereas the natural reading order is
// "weekday day month year" (e.g. "پنجشنبه ۲۹ آذر ۱۴۰۳").
export function formatPersianDate(date, settings = DEFAULTS) {
    const locale = settings.digits === 'latn' ? 'fa-IR-u-nu-latn' : 'fa-IR';

    const parts = new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: settings.monthStyle,
        day: 'numeric',
    }).formatToParts(date);
    const val = (type) => parts.find((p) => p.type === type)?.value ?? '';

    const body = settings.monthStyle === 'long'
        ? `${val('day')} ${val('month')} ${val('year')}` // ۲۹ آذر ۱۴۰۳
        : `${val('year')}/${val('month')}/${val('day')}`; // ۱۴۰۳/۹/۲۹

    if (!settings.showWeekday) return body;

    const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(date);
    return `${weekday} ${body}`;
}
