import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
    manifest: {
        name: 'shams',
        description: 'تبدیل سریع تاریخ میلادی به شمسی (جلالی) روی هر صفحه‌ای — کافیست تاریخ را انتخاب کنید.',
        permissions: ['storage'],
        web_accessible_resources: [
            {
                resources: ['fonts/*'],
                matches: ['<all_urls>'],
            },
        ],
    },
});
