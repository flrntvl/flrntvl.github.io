// @ts-check
import { fileURLToPath } from 'node:url';
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import astro from 'eslint-plugin-astro';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  // Same ignored files as git (build output, generated types, test reports…), listed once in .gitignore
  includeIgnoreFile(fileURLToPath(new URL('.gitignore', import.meta.url)), { name: 'Files ignored by git' }),
  js.configs.recommended,
  tseslint.configs.recommended,
  astro.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },
  {
    // TypeScript already reports undefined names, and knows Astro's global types (ImageMetadata…)
    files: ['**/*.ts', '**/*.astro'],
    rules: { 'no-undef': 'off' },
  },
  // Turns off the rules that would fight Prettier over formatting, `curly` included
  prettier,
  {
    rules: {
      // Braces on every if/else/for/while, even around a single statement (after `prettier`,
      // which turns it off: with "all", it cannot conflict with Prettier's output)
      curly: ['error', 'all'],
    },
  },
]);
