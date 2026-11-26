import ViteYaml from '@modyfi/vite-plugin-yaml';
import react from '@vitejs/plugin-react-swc';
import { defineConfig, loadEnv } from 'vite';
import eslint from 'vite-plugin-eslint';
import { CONSTANTS } from './constants';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const envFromFile = loadEnv(mode, process.cwd(), '');

  const VITE_API_URL =
    process.env.VITE_API_URL || envFromFile.VITE_API_URL || '';
  const VITE_LOCALE =
    process.env.VITE_LOCALE || envFromFile.VITE_LOCALE || 'en';
  const VITE_RECAPTCHA_SITE_KEY =
    process.env.VITE_RECAPTCHA_SITE_KEY ||
    envFromFile.VITE_RECAPTCHA_SITE_KEY ||
    '';
  const VITE_DATE_FORMAT =
    process.env.VITE_DATE_FORMAT || envFromFile.VITE_DATE_FORMAT || '';
  const VITE_LANGUAGE_SELECT_FEATURE =
    process.env.VITE_LANGUAGE_SELECT_FEATURE ||
    envFromFile.VITE_LANGUAGE_SELECT_FEATURE ||
    '';
  const VITE_PI_ID = process.env.VITE_PI_ID || envFromFile.VITE_PI_ID || '36';
  const VITE_STUDENT_RESEARCHER_ID =
    process.env.VITE_STUDENT_RESEARCHER_ID ||
    envFromFile.VITE_STUDENT_RESEARCHER_ID ||
    '39';
  return {
    define: {
      __ENV__: {
        VITE_API_URL,
        VITE_LOCALE,
        VITE_RECAPTCHA_SITE_KEY,
        VITE_DATE_FORMAT,
        VITE_LANGUAGE_SELECT_FEATURE,
        VITE_PI_ID,
        VITE_STUDENT_RESEARCHER_ID,
      },
      ...CONSTANTS,
    },
    assetsInclude: ['**/*.docx'],
    plugins: [
      react(),
      ViteYaml(),
      eslint({
        // Lint warnings are reported by `yarn lint` (and capped there); printing
        // them on every build buried Vite's own warnings. Errors still fail it.
        emitWarning: false,
        overrideConfig: {
          rules: {
            'no-console': 'warn',
          },
        },
      }),
    ],
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    preview: {
      port: 3000,
      host: '0.0.0.0',
    },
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
  };
});
