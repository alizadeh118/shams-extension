import { DEFAULTS, loadSettings, saveSettings, formatPersianDate } from '@/settings.js';

const form = document.getElementById('settings-form');
const preview = document.getElementById('preview');
const fontSizeOut = document.getElementById('fontSize-out');
const status = document.getElementById('status');
const resetBtn = document.getElementById('reset');

// A fixed sample date so the preview is stable and predictable.
const SAMPLE = new Date(2024, 11, 19); // 2024-12-19

// Reads the current form state into a settings object. Starts from DEFAULTS so
// hardcoded settings without a form control (fontFamily, placement) are kept.
function readForm() {
    const s = { ...DEFAULTS };
    for (const key of Object.keys(DEFAULTS)) {
        const field = form.elements[key];
        if (!field) continue;
        if (field.type === 'checkbox') {
            s[key] = field.checked;
        } else if (field.type === 'range' || field.type === 'number') {
            s[key] = Number(field.value);
        } else {
            s[key] = field.value;
        }
    }
    return s;
}

// Writes a settings object into the form fields.
function writeForm(s) {
    for (const key of Object.keys(DEFAULTS)) {
        const field = form.elements[key];
        if (!field) continue;
        if (field.type === 'checkbox') {
            field.checked = Boolean(s[key]);
        } else {
            field.value = s[key];
        }
    }
}

function renderPreview(s) {
    preview.style.backgroundColor = s.bgColor;
    preview.style.color = s.fgColor;
    preview.style.fontFamily = s.fontFamily;
    preview.style.fontSize = s.fontSize + 'px';
    fontSizeOut.textContent = s.fontSize + 'px';
    preview.textContent = formatPersianDate(SAMPLE, s);
}

let statusTimer;
function flashSaved() {
    status.textContent = 'ذخیره شد.';
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => { status.textContent = ''; }, 1200);
}

async function persist() {
    const s = readForm();
    renderPreview(s);
    await saveSettings(s);
    flashSaved();
}

form.addEventListener('input', persist);
form.addEventListener('change', persist);

resetBtn.addEventListener('click', async () => {
    writeForm(DEFAULTS);
    renderPreview(DEFAULTS);
    await saveSettings(DEFAULTS);
    flashSaved();
});

// Initial load.
loadSettings().then((s) => {
    writeForm(s);
    renderPreview(s);
});
