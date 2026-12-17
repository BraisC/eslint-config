import { fixupPluginRules } from '@eslint/compat';
import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import html from 'eslint-plugin-html';
import importX, { createNodeResolver } from 'eslint-plugin-import-x';
import jest from 'eslint-plugin-jest';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import * as mdx from 'eslint-plugin-mdx';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import unusedImports from 'eslint-plugin-unused-imports';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// eslint-plugin-react and eslint-plugin-jsx-a11y still call context methods that ESLint 10
// removed (e.g. context.getFilename). fixupPluginRules adds them back.
const reactPlugin = fixupPluginRules(react);
const jsxA11yPlugin = fixupPluginRules(jsxA11y);

const JS_FILES = ['**/*.{js,mjs,cjs,jsx}'];
const TS_FILES = ['**/*.{ts,mts,cts,tsx}'];
const CODE_FILES = [...JS_FILES, ...TS_FILES];
const TEST_FILES = ['**/*.{test,spec}.{js,mjs,cjs,jsx,ts,mts,cts,tsx}', '**/__tests__/**'];

const unusedVarsOptions = {
  ignoreRestSiblings: true,
  argsIgnorePattern: 'res|next|^err|^_',
};

const unusedExpressionsOptions = {
  allowTaggedTemplates: true,
  allowTernary: true,
  allowShortCircuit: true,
};

// Rules carried over from eslint-config-airbnb that catch real bugs or enforce
// modern syntax. Purely stylistic rules are left to Prettier.
const airbnbRules = {
  'array-callback-return': ['error', { allowImplicit: true }],
  'default-case': ['error', { commentPattern: '^no default$' }],
  'default-case-last': 'error',
  'default-param-last': 'error',
  eqeqeq: ['error', 'always', { null: 'ignore' }],
  'grouped-accessor-pairs': 'error',
  'max-classes-per-file': ['error', 1],
  'no-array-constructor': 'error',
  'no-caller': 'error',
  'no-constructor-return': 'error',
  'no-else-return': ['error', { allowElseIf: false }],
  'no-eval': 'error',
  'no-extend-native': 'error',
  'no-extra-bind': 'error',
  'no-implied-eval': 'error',
  'no-iterator': 'error',
  'no-lone-blocks': 'error',
  'no-lonely-if': 'error',
  'no-loop-func': 'error',
  'no-multi-assign': 'error',
  'no-multi-str': 'error',
  'no-nested-ternary': 'error',
  'no-new': 'error',
  'no-new-func': 'error',
  'no-new-wrappers': 'error',
  'no-object-constructor': 'error',
  'no-octal-escape': 'error',
  'no-promise-executor-return': 'error',
  'no-proto': 'error',
  'no-script-url': 'error',
  'no-self-compare': 'error',
  'no-sequences': 'error',
  'no-template-curly-in-string': 'error',
  'no-throw-literal': 'error',
  'no-undef-init': 'error',
  'no-unneeded-ternary': ['error', { defaultAssignment: false }],
  'no-unreachable-loop': 'error',
  'no-use-before-define': ['error', { functions: true, classes: true, variables: true }],
  'no-useless-computed-key': 'error',
  'no-useless-concat': 'error',
  'no-useless-constructor': 'error',
  'no-useless-rename': 'error',
  'no-useless-return': 'error',
  'no-var': 'error',
  'object-shorthand': ['error', 'always', { ignoreConstructors: false, avoidQuotes: true }],
  'operator-assignment': ['error', 'always'],
  'prefer-arrow-callback': ['error', { allowNamedFunctions: false, allowUnboundThis: true }],
  'prefer-destructuring': [
    'error',
    {
      VariableDeclarator: { array: false, object: true },
      AssignmentExpression: { array: true, object: false },
    },
    { enforceForRenamedProperties: false },
  ],
  'prefer-exponentiation-operator': 'error',
  'prefer-object-spread': 'error',
  'prefer-promise-reject-errors': ['error', { allowEmptyReject: true }],
  'prefer-regex-literals': ['error', { disallowRedundantWrapping: true }],
  'prefer-rest-params': 'error',
  'prefer-spread': 'error',
  'symbol-description': 'error',
  yoda: 'error',

  'import-x/first': 'error',
  'import-x/newline-after-import': 'error',
  'import-x/no-absolute-path': 'error',
  'import-x/no-amd': 'error',
  'import-x/no-cycle': ['error', { maxDepth: '∞' }],
  'import-x/no-dynamic-require': 'error',
  'import-x/no-extraneous-dependencies': [
    'error',
    {
      devDependencies: [
        '**/test/**',
        '**/tests/**',
        '**/__tests__/**',
        '**/__mocks__/**',
        '**/*.{test,spec}.*',
        '**/*.config.*',
        '**/.*rc.*',
        '**/vite.config.*',
        '**/jest.setup.*',
        '**/vitest.setup.*',
        '**/*.stories.*',
        '**/.storybook/**',
        '**/scripts/**',
      ],
      optionalDependencies: false,
    },
  ],
  'import-x/no-import-module-exports': 'error',
  'import-x/no-mutable-exports': 'error',
  'import-x/no-named-default': 'error',
  'import-x/no-relative-packages': 'error',
  'import-x/no-self-import': 'error',
  'import-x/no-useless-path-segments': ['error', { commonjs: true }],
  'import-x/no-webpack-loader-syntax': 'error',
  'import-x/order': ['error', { groups: [['builtin', 'external', 'internal']] }],

  'react/button-has-type': 'error',
  'react/function-component-definition': [
    'error',
    { namedComponents: 'arrow-function', unnamedComponents: 'arrow-function' },
  ],
  'react/jsx-boolean-value': ['error', 'never'],
  'react/jsx-curly-brace-presence': ['error', { props: 'never', children: 'never' }],
  'react/jsx-fragments': ['error', 'syntax'],
  'react/jsx-no-constructed-context-values': 'error',
  'react/jsx-no-script-url': 'error',
  'react/jsx-no-useless-fragment': 'error',
  'react/jsx-pascal-case': 'error',
  'react/no-danger': 'warn',
  'react/no-invalid-html-attribute': 'error',
  'react/no-this-in-sfc': 'error',
  'react/no-unstable-nested-components': 'error',
  'react/self-closing-comp': 'error',
  'react/style-prop-object': 'error',
  'react/void-dom-elements-no-children': 'error',
};

// Personal preferences, kept from the previous config.
const personalRules = {
  'arrow-body-style': ['error', 'as-needed'],
  'no-param-reassign': ['error', { props: false }],
  'no-restricted-syntax': ['error', 'ForInStatement', 'LabeledStatement', 'WithStatement'],
  'no-return-assign': ['error', 'except-parens'],
  'no-shadow': [
    'error',
    { hoist: 'all', allow: ['resolve', 'reject', 'done', 'next', 'err', 'error'] },
  ],
  'no-unused-expressions': ['error', unusedExpressionsOptions],
  // unused-imports/no-unused-vars wraps the core rule (or the TypeScript one) and skips imports,
  // which unused-imports/no-unused-imports reports and can autofix.
  'no-unused-vars': 'off',
  'unused-imports/no-unused-vars': ['warn', unusedVarsOptions],
  'prefer-const': ['warn', { destructuring: 'all' }],
  'unused-imports/no-unused-imports': 'warn',

  'jsx-a11y/anchor-is-valid': ['warn', { aspects: ['invalidHref'] }],
  'jsx-a11y/click-events-have-key-events': 'off',
  'jsx-a11y/label-has-associated-control': ['error', { required: { every: ['id'] } }],
  'jsx-a11y/no-static-element-interactions': 'off',

  'react/jsx-filename-extension': ['warn', { extensions: ['.js', '.jsx', '.ts', '.tsx', '.mdx'] }],
  'react/no-array-index-key': 'off',
  'react/no-unescaped-entities': 'off',
  'react/prop-types': 'off',
  'react-hooks/exhaustive-deps': 'warn',
  'react-hooks/rules-of-hooks': 'error',
};

export default defineConfig([
  {
    name: 'braisc/base',
    files: [...CODE_FILES, '**/*.mdx'],
    extends: [js.configs.recommended, importX.flatConfigs.recommended],
    plugins: {
      react: reactPlugin,
      'jsx-a11y': jsxA11yPlugin,
      'react-hooks': reactHooks,
      'unused-imports': unusedImports,
    },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.node },
    },
    linterOptions: {
      reportUnusedDisableDirectives: 'warn',
    },
    settings: {
      react: { version: 'detect' },
      'import-x/resolver-next': [createTypeScriptImportResolver(), createNodeResolver()],
    },
    rules: {
      ...react.configs.flat.recommended.rules,
      ...react.configs.flat['jsx-runtime'].rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      ...airbnbRules,
      ...personalRules,
    },
  },
  {
    name: 'braisc/typescript',
    files: TS_FILES,
    extends: [tseslint.configs.recommended, importX.flatConfigs.typescript],
    rules: {
      // Replace core rules with their TypeScript-aware versions.
      'default-param-last': 'off',
      '@typescript-eslint/default-param-last': 'error',
      'no-loop-func': 'off',
      '@typescript-eslint/no-loop-func': 'error',
      'no-shadow': 'off',
      '@typescript-eslint/no-shadow': personalRules['no-shadow'],
      'no-unused-expressions': 'off',
      '@typescript-eslint/no-unused-expressions': ['error', unusedExpressionsOptions],
      '@typescript-eslint/no-unused-vars': 'off',
      'no-use-before-define': 'off',
      '@typescript-eslint/no-use-before-define': airbnbRules['no-use-before-define'],
      'no-useless-constructor': 'off',
      '@typescript-eslint/no-useless-constructor': 'error',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
    },
  },
  {
    name: 'braisc/tests',
    files: TEST_FILES,
    extends: [jest.configs['flat/recommended']],
    rules: {
      // Needs the jest package to detect its version; crashes in Vitest projects.
      'jest/no-deprecated-functions': 'off',
      'jest/no-disabled-tests': 'warn',
      'jest/no-focused-tests': 'error',
      'jest/no-identical-title': 'error',
      'jest/prefer-to-have-length': 'warn',
      'jest/valid-expect': 'error',
    },
  },
  {
    name: 'braisc/mdx',
    files: ['**/*.mdx'],
    extends: [mdx.flat],
    rules: {
      // Components usually come from an MDXProvider instead of being imported.
      'no-undef': 'off',
      'react/jsx-no-undef': 'off',
    },
  },
  {
    name: 'braisc/html',
    files: ['**/*.html'],
    extends: [js.configs.recommended],
    plugins: { html },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
    },
    // Only core rules: plugin rules (React, imports...) make no sense in inline scripts.
    rules: Object.fromEntries(
      Object.entries({ ...airbnbRules, ...personalRules }).filter(([rule]) => !rule.includes('/'))
    ),
  },
  // Must go last: turns off every rule that conflicts with Prettier.
  prettier,
  {
    name: 'braisc/prettier-compatible',
    files: CODE_FILES,
    rules: {
      // eslint-config-prettier disables this one, but it is safe without eslint-plugin-prettier.
      'arrow-body-style': ['error', 'as-needed'],
    },
  },
]);
