import guessFormat from 'moment-guess';
import { computePosition, autoPlacement, flip, shift, offset, arrow } from '@floating-ui/dom';
import { DEFAULTS, loadSettings, onSettingsChanged, formatPersianDate } from '@/settings.js';
import './style.css';

export default defineContentScript({
    matches: ['<all_urls>'],
    runAt: 'document_end',
    main() {
        // Register the bundled Vazirmatn face against the extension URL, lazily on the
        // first tooltip show. A plain @font-face in the injected CSS would resolve url()
        // against the page origin (e.g. https://github.com/fonts/...); runtime.getURL()
        // gives the real path. Merely registering the face makes Chrome fetch the woff2
        // (the empty tooltip already matches the family), so we defer it until a date is
        // actually selected — pages with no selection make no font request.
        let fontRegistered = false;
        function ensureFont() {
            if (fontRegistered) return;
            fontRegistered = true;
            const api = globalThis.browser ?? globalThis.chrome;
            const fontUrl = api?.runtime?.getURL('/fonts/Vazirmatn-UI-FD-NL-Regular.woff2');
            if (fontUrl && globalThis.FontFace && document.fonts) {
                const font = new FontFace('ShamsVazirmatn', `url("${fontUrl}") format("woff2")`, {
                    weight: '400',
                    style: 'normal',
                    display: 'swap',
                });
                document.fonts.add(font);
            }
        }

        // Tooltip is a detached element positioned on demand with Floating UI.
        // Structure: <div.shams-tooltip><span.shams-content/><div.shams-arrow/></div>
        const tooltipEl = document.createElement('div');
        tooltipEl.className = 'shams-tooltip';
        const contentEl = document.createElement('span');
        contentEl.className = 'shams-content';
        const arrowEl = document.createElement('div');
        arrowEl.className = 'shams-arrow';
        tooltipEl.append(contentEl, arrowEl);
        document.body.appendChild(tooltipEl);

        // Current settings. Starts at defaults and is updated once storage resolves
        // and whenever the user changes something on the options page.
        let settings = { ...DEFAULTS };

        function applyTheme(s) {
            const root = document.documentElement;
            root.style.setProperty('--shams-bg', s.bgColor);
            root.style.setProperty('--shams-fg', s.fgColor);
            root.style.setProperty('--shams-font-size', s.fontSize + 'px');
        }

        loadSettings().then((s) => {
            settings = s;
            applyTheme(settings);
        });

        onSettingsChanged(() => {
            loadSettings().then((s) => {
                settings = s;
                applyTheme(settings);
                hideTooltip();
            });
        });

        function devlog(...args) {
            if (import.meta.env.DEV) {
                console.log(...args);
            }
        }

        // Listeners that dismiss the tooltip while it is visible. Tracked so they
        // can be torn down again on hide instead of piling up per show.
        let dismissListeners = [];

        function onOutsidePointerDown(e) {
            if (!tooltipEl.contains(e.target)) hideTooltip();
        }

        function addDismissListeners(doc) {
            removeDismissListeners();
            const add = (target, type, handler, opts) => {
                target.addEventListener(type, handler, opts);
                dismissListeners.push([target, type, handler, opts]);
            };
            // Dismiss on a click/tap anywhere outside the tooltip. Capture so we
            // still see it even if the page stops propagation; cover the iframe
            // document too when the selection lives inside one.
            add(document, 'pointerdown', onOutsidePointerDown, true);
            if (doc !== document) add(doc, 'pointerdown', onOutsidePointerDown, true);
            // Dismiss on scroll / resize (position is computed once, not tracked).
            add(doc, 'scroll', hideTooltip, { passive: true });
            add(window, 'resize', hideTooltip);
        }

        function removeDismissListeners() {
            for (const [target, type, handler, opts] of dismissListeners) {
                target.removeEventListener(type, handler, opts);
            }
            dismissListeners = [];
        }

        function hideTooltip() {
            tooltipEl.removeAttribute('data-show');
            removeDismissListeners();
        }

        // Positions and reveals the tooltip against a viewport-relative rect.
        // `settings.placement` is 'auto' or a fixed side (top/bottom/left/right).
        async function showTooltip(rect, content, doc) {
            ensureFont();
            contentEl.textContent = content;

            const placement = settings.placement;
            const virtualRef = { getBoundingClientRect: () => rect };
            const middleware = [offset(8)];
            // 'auto' picks the best side; a fixed side flips only when it overflows.
            middleware.push(placement === 'auto' ? autoPlacement() : flip());
            middleware.push(shift({ padding: 5 }), arrow({ element: arrowEl }));

            const { x, y, placement: finalPlacement, middlewareData } = await computePosition(virtualRef, tooltipEl, {
                strategy: 'fixed',
                placement: placement === 'auto' ? undefined : placement,
                middleware,
            });

            Object.assign(tooltipEl.style, { left: `${x}px`, top: `${y}px` });

            const { x: arrowX, y: arrowY } = middlewareData.arrow ?? {};
            const side = finalPlacement.split('-')[0];
            const staticSide = { top: 'bottom', right: 'left', bottom: 'top', left: 'right' }[side];
            Object.assign(arrowEl.style, {
                left: arrowX != null ? `${arrowX}px` : '',
                top: arrowY != null ? `${arrowY}px` : '',
                right: '',
                bottom: '',
                [staticSide]: '-4px',
            });

            tooltipEl.setAttribute('data-show', '');
            addDismissListeners(doc);
        }

        function parseDate(dateStr, format) {
            const formatParts = format.split(/[^A-Za-z0-9]+/);
            const dateParts = dateStr.split(/[^A-Za-z0-9]+/);

            const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
            const monthsShort = months.map(month => month.slice(0, 3));

            let day, month, year;

            formatParts.forEach((part, index) => {
                switch (part) {
                    case 'YYYY':
                        year = parseInt(dateParts[index], 10);
                        break;
                    case 'YY':
                        year = parseInt('20' + dateParts[index], 10);
                        break;
                    case 'MM':
                        month = parseInt(dateParts[index], 10) - 1;
                        break;
                    case 'MMM':
                        month = monthsShort.indexOf(dateParts[index]);
                        break;
                    case 'MMMM':
                        month = months.indexOf(dateParts[index]);
                        break;
                    case 'DD':
                    case 'D':
                        day = parseInt(dateParts[index], 10);
                        break;
                    default:
                        return false;
                }
            });

            return new Date(year, month, day);
        }

        function toPersian(date, format) {
            const d = parseDate(date, format);
            devlog('d', d);
            if (!d || !isFinite(d)) return null;
            return formatPersianDate(d, settings);
        }

        function addTooltipToSelectedText(doc, iframe) {
            const selection = doc.getSelection();
            const selectedText = selection.toString().trim();

            // 10 is max length for a date (YYYY/MM/DD)
            if (selectedText.length === 0) {
                return;
            }

            let guessedFormat;
            try {
                guessedFormat = guessFormat(selectedText);
                devlog('guessedFormat', guessedFormat);
                if (!guessedFormat) return;
            } catch {
                return;
            }

            const isArray = Array.isArray(guessedFormat);
            const notSure = isArray

            const pDate = toPersian(selectedText, isArray ? guessedFormat[0] : guessedFormat);
            devlog('pDate', pDate);
            if (!pDate) return;

            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();

            let adjustedRect;

            if (iframe) {
                const iframeRect = iframe.getBoundingClientRect();
                adjustedRect = {
                    top: rect.top + iframeRect.top,
                    left: rect.left + iframeRect.left,
                    right: rect.right + iframeRect.left,
                    bottom: rect.bottom + iframeRect.top,
                    width: rect.width,
                    height: rect.height,
                };
            }

            showTooltip(adjustedRect || rect, (notSure ? '≈' : '') + pDate, doc);
        }

        const TIMEOUT = 500;

        // Listen for selection changes in the main document
        let selectionTimeout;
        document.addEventListener("selectionchange", () => {
            clearTimeout(selectionTimeout);
            selectionTimeout = setTimeout(addTooltipToSelectedText, TIMEOUT, document);
        });

        // Listen for selection changes in iframes
        const iframes = document.querySelectorAll('iframe');
        iframes.forEach(iframe => {
            iframe.onload = () => {
                const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;

                let selectionTimeout;
                iframeDoc.addEventListener('selectionchange', () => {
                    clearTimeout(selectionTimeout);
                    selectionTimeout = setTimeout(addTooltipToSelectedText, TIMEOUT, iframeDoc, iframe);
                });
            };
        });
    },
});
