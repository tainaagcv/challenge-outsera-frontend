import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import prettier from 'eslint-config-prettier/flat'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// Fronteiras entre módulos (ADR-0002). Os padrões são aplicados ao texto do import.
const boundary = (patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
})
const forbid = (regex, message) => ({ regex, message })

export default defineConfig([
  globalIgnores([
    'dist',
    'coverage',
    'playwright-report',
    'test-results',
    'node_modules',
  ]),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.strict],
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
    plugins: { 'react-refresh': reactRefresh },
    languageOptions: { globals: globals.browser },
    rules: {
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
  {
    files: ['src/api/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react', message: 'api/ não depende de React (ADR-0002).' },
          ],
          patterns: [
            forbid(
              '(^|/)(app|features|shared)(/|$)',
              'api/ não importa app, features nem shared (ADR-0002).',
            ),
          ],
        },
      ],
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: boundary([
      forbid(
        '(^|/)(app|features|api)(/|$)',
        'shared/ não conhece app, features nem api (ADR-0002).',
      ),
    ]),
  },
  {
    files: ['src/features/dashboard/**/*.{ts,tsx}'],
    rules: boundary([
      forbid('(^|/)app(/|$)', 'features não importam app (ADR-0002).'),
      forbid('(^|/)movies(/|$)', 'Uma feature não importa outra (ADR-0002).'),
    ]),
  },
  {
    files: ['src/features/movies/**/*.{ts,tsx}'],
    rules: boundary([
      forbid('(^|/)app(/|$)', 'features não importam app (ADR-0002).'),
      forbid(
        '(^|/)dashboard(/|$)',
        'Uma feature não importa outra (ADR-0002).',
      ),
    ]),
  },
  {
    files: ['*.config.ts', 'e2e/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
  prettier,
])
