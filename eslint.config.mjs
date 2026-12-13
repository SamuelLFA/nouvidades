import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import prettier from 'eslint-config-prettier/flat';
import vitest from '@vitest/eslint-plugin';

const eslintConfig = defineConfig([
  ...nextVitals,
  {
    files: ['tests/**/*.{js,jsx}'],
    ...vitest.configs.recommended,
  },
  prettier,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
]);

export default eslintConfig;
