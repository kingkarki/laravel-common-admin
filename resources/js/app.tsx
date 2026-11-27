import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// project imports

import { ToastProvider } from '@/contexts/ToastContext';
import RTLLayout from 'components/RTLLayout';
import ScrollTop from 'components/ScrollTop';
import { ConfigProvider } from 'contexts/ConfigContext';
import ThemeCustomization from './themes';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <ToastProvider>
                <ConfigProvider>
                    <ThemeCustomization>
                        <RTLLayout>
                            <ScrollTop>
                                <App {...props} />
                            </ScrollTop>
                        </RTLLayout>
                    </ThemeCustomization>
                </ConfigProvider>
            </ToastProvider>,
        );
    },
    progress: {
        color: '#4B5563',
    },
});
