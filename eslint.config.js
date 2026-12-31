import js from '@eslint/js';
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript';
import { globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier/flat';
import pluginVue from 'eslint-plugin-vue';

// 検査対象は '@/' の import だけで、相対パスは検出できない
const restrictImports = (files, group, message) => ({
  files,
  rules: { 'no-restricted-imports': ['error', { patterns: [{ group, message }] }] },
});

export default defineConfigWithVueTs(
  globalIgnores(['dist/**']),
  js.configs.recommended,
  pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  restrictImports(['src/app/**'], ['@/features/*/**'], 'Import a feature through its index.ts.'),
  restrictImports(
    ['src/features/**'],
    ['@/app', '@/app/**', '@/features/*/**'],
    'Features cannot import app, or another feature except through its index.ts.',
  ),
  restrictImports(
    ['src/shared/**'],
    ['@/app', '@/app/**', '@/features', '@/features/**'],
    'shared cannot import app or features.',
  ),
  {
    files: ['**/*.vue'],
    rules: { 'vue/block-order': ['error', { order: ['template', 'script', 'style'] }] },
  },
  prettier,
);
