import react from '@vitejs/plugin-react-swc';
import { defineConfig } from 'vitest/config';
import { CONSTANTS } from './constants';

// Fixed env for tests, so results do not depend on a developer's local
// .env files and requests never reach a real backend.
const TEST_ENV = {
  VITE_API_URL: 'http://localhost:3000/api/v1',
  VITE_LOCALE: 'np',
  VITE_DATE_FORMAT: 'MMM D, YYYY',
  VITE_LANGUAGE_SELECT_FEATURE: '0',
  VITE_RECAPTCHA_SITE_KEY: 'test-site-key',
};

export default defineConfig(() => ({
  plugins: [react()],
  test: {
    environment: 'jsdom', // Use jsdom for React testing environment
    globals: true, // Optional: To use global test functions (like 'it' and 'describe')
    setupFiles: './__test__/setupTests.ts', // Setup file to extend jest-dom matchers
    testTimeout: 15000,
    hookTimeout: 15000,
    silent: 'passed-only',
    retry: process.env.CI ? 1 : 0,
    env: { ...TEST_ENV, TZ: 'UTC' },
    coverage: {
      reporter: ['text', 'lcov', 'html'],
      enabled: false, // enable with `yarn coverage`
      include: ['src/**/*.tsx'],
      exclude: [
        '**/node_modules/**',
        '**/coverage/**',
        '**/dist/**',
        '**/build/**',
        '**/src/tests/**',
        'src/validations/**',
        'src/libs',
        'src/redux/slices',
        'src/utils',
        'src/configs/queries',
        'src/components/ProtectedImage.tsx',
        'src/components/membershipValidations.tsx',
        'src/pages/auth/ircRegister/utils',
        'src/pages/auth/settings/userManagement/utils/**',
        'src/pages/auth/ircReview/ircSummary/IrcAppllicationStatus.tsx',
        'src/pages/auth/settings/userManagement/components/userDetailModalHeader.tsx',
      ],
    },
    exclude: [
      '**/node_modules/**',
      '**/coverage/**',
      '**/dist/**',
      '**/build/**',
    ],
  },

  define: {
    __ENV__: TEST_ENV,
    ...CONSTANTS,
  },
  assetsInclude: ['**/*.yaml', '**/*.docx'],
  resolve: {
    alias: {
      '@components': '/src/components',
      '@configs': '/src/configs',
      '@contexts': '/src/contexts',
      '@hocs': '/src/hocs',
      '@hooks': '/src/hooks',
      '@lang': '/src/lang',
      '@libs': '/src/libs',
      '@pages': '/src/pages',
      '@queries': '/src/queries',
      '@utils': '/src/utils',
      '@validations': '/src/validations',
      '@': '/src',
    },
  },
}));
