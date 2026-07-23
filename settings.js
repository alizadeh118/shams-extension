// Shared settings layer: defaults, cross-browser storage access, and the
// date-formatting helper. Imported by both content.js and options.js.

export const DEFAULTS = {
    // Appearance
    bgColor: '#ffcc33',
    fgColor: '#333333',
    fontFamily: 'Vazirmatn, vazirmatn, Vazir, vazir, ShamsVazirmatn, Tahoma, sans-serif',
    fontSize: 14,
    placement: 'right-end',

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
export function formatPersianDate(date, settings = DEFAULTS) {
    const options = {
        year: 'numeric',
        month: settings.monthStyle,
        day: 'numeric',
    };
    if (settings.showWeekday) options.weekday = 'long';

    const locale = settings.digits === 'latn' ? 'fa-IR-u-nu-latn' : 'fa-IR';
    return new Intl.DateTimeFormat(locale, options).format(date);
}
