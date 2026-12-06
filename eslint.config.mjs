import { FlatCompat } from '@eslint/eslintrc';
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import js from '@eslint/js';
import nx from '@nx/eslint-plugin';
import typescriptEslintEslintPlugin from '@typescript-eslint/eslint-plugin';
import jsoncEslintParser from 'jsonc-eslint-parser';

const compat = new FlatCompat({
  baseDirectory: dirname(fileURLToPath(import.meta.url)),
  recommendedConfig: js.configs.recommended,
});

const eslintConfig = [
  ...nx.configs['flat/base'],
  { plugins: { '@typescript-eslint': typescriptEslintEslintPlugin } },
  {
    files: ['**/*.json'],
    // Override or add rules here
    rules: {},
    languageOptions: {
      parser: jsoncEslintParser,
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'warn',
        {
          enforceBuildableLibDependency: true,
          allow: [],
          depConstraints: [
            {
              sourceTag: '*',
              onlyDependOnLibsWithTags: ['*'],
            },
          ],
        },
      ],
    },
  },
  ...compat
    .config({
      extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended', 'prettier'],
    })
    .map(config => ({
      ...config,
      files: ['**/*.ts', '**/*.tsx'],
      rules: {
        ...config.rules,
        '@typescript-eslint/explicit-function-return-type': 'off',
        // Preserve the checked Angular 21 rule set; these are new preset defaults.
        'no-constant-binary-expression': 'error',
        'no-useless-assignment': 'error',
        'preserve-caught-error': 'error',
        'no-unused-vars': 'off',
        'no-duplicate-imports': 'error',
        '@typescript-eslint/member-ordering': ['warn'],
        '@typescript-eslint/no-explicit-any': [
          'warn',
          {
            fixToUnknown: true,
          },
        ],
        '@typescript-eslint/explicit-member-accessibility': [
          'error',
          {
            accessibility: 'off',
            overrides: {
              methods: 'explicit',
            },
            ignoredMethodNames: [
              'ngOnChanges',
              'ngOnInit',
              'ngDoCheck',
              'ngAfterContentInit',
              'ngAfterContentChecked',
              'ngAfterViewInit',
              'ngAfterViewChecked',
              'ngOnDestroy',
            ],
          },
        ],
        '@typescript-eslint/no-unused-vars': ['warn'],
        '@typescript-eslint/no-unused-expressions': [
          'error',
          {
            allowShortCircuit: true,
            allowTernary: true,
          },
        ],
      },
    })),
  ...nx.configs['flat/javascript'],
  {
    ignores: ['**/*.doc-metadata.generated.ts', '/.nx', '**/*.raw.generated.ts'],
  },
];

export default eslintConfig;
