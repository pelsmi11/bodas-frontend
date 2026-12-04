import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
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
    // Components only render: state, effects and handlers live in the feature's hooks/.
    files: ['src/**/*.tsx'],
    ignores: ['src/**/*.test.tsx', 'src/components/ui/**'],
    rules: {
      'no-restricted-imports': ['error', {
        paths: [{
          name: 'react',
          importNames: ['useState', 'useReducer', 'useEffect', 'useLayoutEffect', 'useCallback', 'useMemo'],
          message: 'Move it to a custom hook in the feature\'s hooks/ folder.',
        }],
      }],
    },
  },
  {
    // These folders hold plain TypeScript; JSX belongs in components/ or a page.
    files: ['src/**/{hooks,lib,utils,services,interfaces,types}/**/*.tsx'],
    ignores: ['src/**/*.test.tsx'],
    rules: {
      'no-restricted-syntax': ['error', { selector: 'Program', message: 'Use .ts here; JSX goes in components/.' }],
    },
  },
])
