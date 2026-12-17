# ESLint and Prettier Custom Config

![](https://img.shields.io/npm/v/@braisc/eslint-config?logo=npm&style=flat-square)
![](https://img.shields.io/npm/dependency-version/@braisc/eslint-config/peer/eslint?style=flat-square)
![](https://img.shields.io/npm/dw/@braisc/eslint-config?logo=npm&style=flat-square)
![](https://img.shields.io/github/last-commit/braisc/eslint-config?logo=github&style=flat-square)

My shared ESLint flat config for JavaScript, TypeScript and React projects, plus a Prettier config.

It builds on the official recommended configs (`@eslint/js`, `typescript-eslint`, `eslint-plugin-react`, `eslint-plugin-jsx-a11y`, `eslint-plugin-import-x`, `eslint-plugin-react-hooks`) and adds a hand-picked set of rules originally taken from the Airbnb style guide. Formatting is left entirely to Prettier.

It also lints:

- Jest/Vitest test files (`*.test.*`, `*.spec.*`, `__tests__/`) with `eslint-plugin-jest`.
- MDX files with `eslint-plugin-mdx`.
- Inline scripts in HTML files with `eslint-plugin-html`.

## Requirements

- Node.js `^20.19.0 || ^22.13.0 || >=24`
- ESLint 10
- Prettier 3
- TypeScript `>=4.8.4 <6.1.0` (optional, only for TypeScript projects)

## Installing

```sh
npm install --save-dev eslint prettier @braisc/eslint-config
```

Create an `eslint.config.js` (or `eslint.config.mjs` if your project is not `"type": "module"`) in the root of your project:

```js
import braisc from '@braisc/eslint-config';

export default braisc;
```

To add your own rules or ignores, use `defineConfig`:

```js
import braisc from '@braisc/eslint-config';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['dist/']),
  braisc,
  {
    rules: {
      'no-console': 'warn',
    },
  },
]);
```

To use the Prettier config, add this to your `package.json`:

```json
"prettier": "@braisc/eslint-config/prettier"
```

Add scripts to lint and format:

```json
"scripts": {
  "lint": "eslint .",
  "lint:fix": "eslint . --fix",
  "format": "prettier --write ."
}
```

## Notes

- `eslint-plugin-react` and `eslint-plugin-jsx-a11y` don't officially support ESLint 10 yet. The config wraps them with `@eslint/compat` so they work, but npm prints a peer dependency warning on install. It's harmless.
- Imports are resolved with `eslint-import-resolver-typescript`, so `tsconfig.json` paths work out of the box.

## With VS Code

1. Install the [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) and [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode) extensions.
2. Add this to your `settings.json`:

```jsonc
// Format with Prettier on save
"editor.formatOnSave": true,
"editor.defaultFormatter": "esbenp.prettier-vscode",
// Apply ESLint fixes on save
"editor.codeActionsOnSave": {
  "source.fixAll.eslint": "explicit"
},
"eslint.validate": [
  "javascript",
  "javascriptreact",
  "typescript",
  "typescriptreact",
  "html",
  "mdx"
]
```
