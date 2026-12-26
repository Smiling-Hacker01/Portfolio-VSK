import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores([
    'dist',
    'build',
    '.react-router',
    // The previous site. It is no longer built, and is deleted at launch.
    'src/App.tsx',
    'src/main.tsx',
    'src/components/!(site)/**',
    'src/data',
    'src/hooks',
    'src/types',
    'src/utils',
  ]),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    // Route modules export metadata next to the page component.
    files: ['src/root.tsx', 'src/routes/*.tsx'],
    rules: { 'react-refresh/only-export-components': ['error', { allowExportNames: ['meta'] }] },
  },
])
