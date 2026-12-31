<template>
  <BaseSelect v-model="displayed" label="縦横比" :options="options" :disabled="isIgnored">
    <template #label-extra>
      <BasePopover title="縦横比">
        <template #trigger>
          <button type="button" class="help" aria-label="縦横比の説明">
            <QuestionFilled aria-hidden="true" />
          </button>
        </template>
        <ul class="notes">
          <li>
            自動: プロンプト内の指定に合わせます。指定がなければ
            {{ spec.fallbackAspectRatio }} です。
          </li>
          <li>自動以外を選ぶと、プロンプト内の指定より優先されます。</li>
          <li v-if="!spec.rules.aspectRatioWithFrames">
            開始フレームを使う場合は指定できず、開始フレームの比率になります。
          </li>
          <template v-if="spec.draft">
            <li>
              ドラフトを
              {{ spec.draft.finalResolution }} に変換すると、ドラフトの比率が引き継がれます。
            </li>
            <li>別の比率にする場合は、変換ではなく新しく生成してください。</li>
          </template>
        </ul>
      </BasePopover>
    </template>
  </BaseSelect>
</template>

<script setup lang="ts">
import { QuestionFilled } from '@element-plus/icons-vue';
import { computed } from 'vue';
import BasePopover from '@/shared/ui/BasePopover.vue';
import BaseSelect from '@/shared/ui/BaseSelect.vue';
import { FRAME_RATIO_OPTION, toAspectRatioOptions } from '../aspectRatio';
import type { ModelSpec } from '../models';

const props = defineProps<{
  /** 選択中のモデル */
  spec: ModelSpec;
  /** 指定が無視される状態かどうか */
  isIgnored: boolean;
}>();

/** 利用者が選んだ縦横比。無視される間も保持する */
const model = defineModel<string>({ required: true });

const options = computed(() =>
  props.isIgnored ? [FRAME_RATIO_OPTION] : toAspectRatioOptions(props.spec.aspectRatios),
);
const displayed = computed({
  get: () => (props.isIgnored ? FRAME_RATIO_OPTION.value : model.value),
  set: (value) => (model.value = value),
});
</script>

<style scoped>
.help {
  display: grid;
  place-items: center;
  width: var(--help-button-size);
  height: var(--help-button-size);
  /* ボタンの高さで、他の欄より見出しの行が広がらないようにする */
  margin-block: calc(-1 * var(--space-xxs));
  padding: 0;
  /* 日本語の字面は行の中央より上に寄るため、アイコンも 1px 上げる */
  translate: 0 calc(-1 * var(--input-border-width));
  background: none;
  color: var(--field-hint-text);
  border: 0;
  border-radius: var(--radius-pill);
  cursor: help;
  transition: background-color var(--transition-feedback);
}

.help svg {
  width: var(--space-lg);
  height: var(--space-lg);
}

.help:hover {
  background: var(--quiet-background-hover);
}

.help:focus-visible {
  outline: var(--focus-ring);
}

.notes {
  display: grid;
  gap: var(--space-xs);
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
