import js from '@eslint/js';
import query from '@tanstack/eslint-plugin-query';
import prettier from 'eslint-config-prettier/flat';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores([
    '**/dist/**',
    '**/coverage/**',
    '.husky/_/**',
    'backend/generated/prisma/**',
    'backend-laravel/vendor/**',
  ]),
  {
    extends: [js.configs.recommended],
  },
  {
    files: ['**/*.{ts,mts,cts,tsx}'],
    extends: [tseslint.configs.recommended],
  },
  {
    files: ['frontend/**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}'],
    extends: [
      reactHooks.configs.flat.recommended,
      query.configs['flat/recommended'],
    ],
  },
  {
    files: ['frontend/src/**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    files: [
      '*.mjs',
      'frontend/vite.config.ts',
      'backend/**/*.{js,mjs,cjs,ts,mts,cts}',
      'backend-laravel/tests/**/*.mjs',
    ],
    languageOptions: { globals: globals.node },
  },
  prettier,
);
