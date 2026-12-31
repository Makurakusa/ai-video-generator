<template>
  <div class="field">
    <label class="label" :for="id">{{ label }}</label>
    <textarea
      :id="id"
      v-model="model"
      class="textarea"
      :rows="rows"
      :aria-invalid="errorMessage !== ''"
      :aria-describedby="errorMessage ? `${errorId} ${hintId}` : hintId"
    />
    <div class="footer">
      <p v-if="errorMessage" :id="errorId" class="error" role="alert">{{ errorMessage }}</p>
      <div :id="hintId" class="hint">
        <slot name="hint" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useId } from 'vue';

withDefaults(
  defineProps<{
    /** 入力欄の見出し */
    label: string;
    /** 初期表示の行数 */
    rows: number;
    /** 入力エラー。空文字でなければ枠を赤くする */
    errorMessage?: string;
  }>(),
  { errorMessage: '' },
);

/** 入力中の文字列 */
const model = defineModel<string>({ required: true });
const id = useId();
const hintId = `${id}-hint`;
const errorId = `${id}-error`;
</script>

<style scoped>
.field {
  display: grid;
  gap: var(--field-gap);
}

.label {
  color: var(--field-label-text);
  font: var(--field-label-font);
}

.textarea {
  width: 100%;
  resize: vertical;
  padding: var(--input-padding);
  background: var(--input-background);
  color: var(--input-text);
  font: var(--input-font);
  border: var(--input-border-width) solid var(--input-border-color);
  border-radius: var(--input-radius);
  transition: border-color var(--transition-feedback);
}

.textarea:hover {
  border-color: var(--input-border-color-hover);
}

.textarea:focus {
  border-color: var(--input-border-color-focus);
}

.textarea[aria-invalid='true'] {
  border-color: var(--field-error-border-color);
}

.footer {
  display: flex;
  align-items: flex-start;
  gap: var(--space-md);
  font: var(--field-hint-font);
}

.footer p {
  margin: 0;
}

.error {
  color: var(--field-error-text);
}

.hint {
  margin-left: auto;
  color: var(--field-hint-text);
  text-align: right;
}
</style>
