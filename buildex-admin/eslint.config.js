import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // تعطيل القاعدة الصارمة الجديدة اللي بتمنع setState داخل useEffect
      'react-hooks/set-state-in-effect': 'off',
      // تخفيف قاعدة exhaustive-deps من error إلى warning
      'react-hooks/exhaustive-deps': 'warn',
      // السماح بالمتغيرات غير المستخدمة اللي تبدأ بـ _
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
])