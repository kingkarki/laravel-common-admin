import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import path from 'path';
import { defineConfig } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            ssr: 'resources/js/ssr.tsx',
            refresh: true,
        }),
        react(),
        tailwindcss(),
        tsconfigPaths(),
        wayfinder({
            formVariants: true,
        }),
    ],

    resolve: {
        alias: {
            '@': path.resolve(__dirname, './resources/js'),
            api: path.resolve(__dirname, './resources/js/api'),
            components: path.resolve(__dirname, './resources/js/components'),
            config: path.resolve(__dirname, './resources/js/config.ts'),
            contexts: path.resolve(__dirname, './resources/js/contexts'),
            hooks: path.resolve(__dirname, './resources/js/hooks'),
            layout: path.resolve(__dirname, './resources/js/layout'),
            'menu-items': path.resolve(__dirname, './resources/js/menu-items/index.tsx'),
            themes: path.resolve(__dirname, './resources/js/themes'),
            utils: path.resolve(__dirname, './resources/js/utils'),
        },
        // THIS IS THE MOST IMPORTANT LINE
        dedupe: ['react', 'react-dom'],
    },

    esbuild: {
        jsx: 'automatic',
    },

    optimizeDeps: {
        include: [
            'react',
            'react-dom',
            '@mui/material',
            '@mui/icons-material',
        ],
    },

    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes('node_modules')) {
                        // DO NOT split react or react-dom!
                        if (id.includes('@mui')) return 'vendor-mui';
                        if (id.includes('lodash')) return 'vendor-lodash';
                        return 'vendor'; // everything else in one chunk
                    }
                },
            },
        },
        chunkSizeWarningLimit: 1000,
    },
});