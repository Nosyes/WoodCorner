import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'prototype', 'apps-script'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  reactHooks.configs.flat.recommended,
  {
    // CD-02: chỉ src/features/*/api được gọi Supabase.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/features/*/api/**', 'src/lib/**', '**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/lib/supabase', '@supabase/*'],
              message: 'CD-02: gọi Supabase qua hook trong src/features/*/api.',
            },
          ],
        },
      ],
    },
  },
  {
    // CD-04: màu chỉ lấy từ src/styles.
    files: ['src/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\\b/i]',
          message: 'CD-04: không viết mã màu trong component, dùng token trong src/styles.',
        },
        {
          selector: 'TemplateElement[value.raw=/#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\\b/i]',
          message: 'CD-04: không viết mã màu trong component, dùng token trong src/styles.',
        },
      ],
    },
  },
);
