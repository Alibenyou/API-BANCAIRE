// vitest.config.js
import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'node',
        globals: true,
        coverage: {
            reporter: ['text', 'html'],
            exclude: ['node_modules/', 'coverage/'],
        },
        testTimeout: 30000,
        hookTimeout: 30000,
    },
});