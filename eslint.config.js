import pluginJs from '@eslint/js';
import typescript from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import prettierConfig from 'eslint-config-prettier';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** @type {import('eslint').Linter.Config[]} */
export default [
  {
    ignores: [
      'node_modules',
      'dist',
      'eslint.config.js',
      'eslint.config.js',
      'tailwind.config.js',
      'commitlint.config.cjs',
      'postcss.config.js',
      'vite.config.js',
      'vitest.config.js',
      'coverage',
      '.yarn',
      'sbom',
    ],
  },
  {
    files: [
      './src/**/*.{js,jsx,ts,tsx}',
      './__test__/**/*.{js,jsx,ts,tsx}',
      'constants.ts',
    ],
  },
  { languageOptions: { globals: globals.browser } },
  ...[
    pluginJs.configs.recommended,
    ...tseslint.configs.recommended,
    prettierConfig,
  ],
  {
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
        allowDefaultProject: true,
        projectService: true,
        tsconfigRootDir: process.cwd(),
      },
    },
  },
  {
    plugins: {
      react,
      'react-hooks': reactHooks,
      '@typescript-eslint': typescript,
    },
    rules: {
      'react/jsx-uses-react': 'error',
      'react/jsx-uses-vars': 'error',
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off', // Disable prop-types rule, TypeScript handles it
      'react/display-name': 'off', // Display name for React components
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  {
    rules: {
      // TypeScript rules
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
          // `{ omitted, ...rest }` is the usual way to drop a prop
          ignoreRestSiblings: true,
        },
      ],
      '@typescript-eslint/no-empty-interface': 'warn',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      // General rules
      // console.error/warn are for real failures; no stray debug logging
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-alert': 'error', // Disallow alert, confirm, and prompt
      'no-debugger': 'error', // Disallow debugger statements
    },
  },
  {
    // Tests: mocks and fixtures are loosely typed on purpose
    files: [
      'src/tests/**/*.{ts,tsx}',
      '__test__/**/*.{ts,tsx}',
      'src/**/*.test.{ts,tsx}',
    ],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
  {
    // Node scripts (e.g. scripts/sbom) are plain JavaScript outside the
    // TypeScript projects, so they are linted without type information.
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      globals: globals.node,
      parserOptions: { projectService: false },
    },
    rules: {
      // Command-line scripts report progress on stdout.
      'no-console': 'off',
    },
  },
];
