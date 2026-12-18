import baseConfig from '../../eslint.config.mjs';
import nx from '@nx/eslint-plugin';

const eslintConfig = [
  ...baseConfig,
  ...nx.configs['flat/angular'],
  {
    files: ['**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'prizm',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'prizm',
          style: 'kebab-case',
        },
      ],
      '@angular-eslint/no-output-on-prefix': 'off',
      '@angular-eslint/prefer-on-push-component-change-detection': ['error'],
      '@angular-eslint/prefer-standalone': 'off',
      '@angular-eslint/prefer-inject': 'off',
      // Angular 22 migration explicitly preserves Eager components.
      '@angular-eslint/prefer-on-push-component-change-detection': 'off',
    },
  },
  ...nx.configs['flat/angular-template'],
  {
    files: ['**/*.html'],
    rules: {
      '@angular-eslint/template/prefer-control-flow': 'error',
      // Accessibility guards are enabled after the post-migration review.
      '@angular-eslint/template/elements-content': ['error', { allowList: ['prizmActionLabel'] }],
      '@angular-eslint/template/label-has-associated-control': [
        'error',
        { controlComponents: ['prizm-radio-button'] },
      ],
      '@angular-eslint/template/click-events-have-key-events': 'error',
      '@angular-eslint/template/interactive-supports-focus': 'error',
      '@angular-eslint/template/alt-text': 'error',
      '@angular-eslint/template/valid-aria': 'error',
    },
  },
];

export default eslintConfig;
