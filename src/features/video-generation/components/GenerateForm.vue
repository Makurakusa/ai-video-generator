<template>
  <BaseCard>
    <BaseSelect v-model="selectedModel" label="モデル" :options="MODELS" />
    <BaseTextarea v-model="prompt" label="プロンプト" :rows="20" :error-message="promptError">
      <template #hint>
        <PromptUsage :length="promptLength" />
      </template>
    </BaseTextarea>
    <ImageInput
      v-model:mode="imageMode"
      :references="references"
      :first-frame="firstFrame"
      :last-frame="lastFrame"
      :error-messages="imageErrorMessages"
      @add-references="addReferences"
      @remove-reference="removeReference"
      @swap-references="swapReferences"
      @select-frame="selectFrame"
      @remove-frame="removeFrame"
    />
    <AspectRatioField v-model="aspectRatio" :is-ignored="isAspectRatioIgnored" />
    <BaseRadioGroup v-model="resolution" label="解像度" :options="RESOLUTIONS" />
    <BaseSlider
      v-model="durationSeconds"
      label="動画時間"
      :min="MIN_DURATION_SECONDS"
      :max="MAX_DURATION_SECONDS"
      unit="秒"
    />
    <BaseButton :disabled="!canGenerate" @click="isConfirmOpen = true">
      生成（{{ costLabel }}）
    </BaseButton>
    <BaseDialog v-model:open="isConfirmOpen" title="生成の確認">
      <dl class="summary">
        <template v-for="item in summary" :key="item.term">
          <dt>{{ item.term }}</dt>
          <dd>{{ item.description }}</dd>
        </template>
      </dl>
      <template #footer>
        <BaseButton variant="subtle" @click="isConfirmOpen = false">キャンセル</BaseButton>
        <!-- 送信処理はモック接続で追加する -->
        <BaseButton @click="isConfirmOpen = false">生成する</BaseButton>
      </template>
    </BaseDialog>
  </BaseCard>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import BaseButton from '@/shared/ui/BaseButton.vue';
import BaseCard from '@/shared/ui/BaseCard.vue';
import BaseDialog from '@/shared/ui/BaseDialog.vue';
import BaseRadioGroup from '@/shared/ui/BaseRadioGroup.vue';
import BaseSelect from '@/shared/ui/BaseSelect.vue';
import BaseSlider from '@/shared/ui/BaseSlider.vue';
import BaseTextarea from '@/shared/ui/BaseTextarea.vue';
import { ASPECT_RATIOS, FRAME_RATIO_OPTION } from '../aspectRatio';
import { useImageSelection } from '../composables/useImageSelection';
import { formatCost, type Resolution } from '../cost';
import { measurePrompt, toRequestPrompt } from '../prompt';
import AspectRatioField from './AspectRatioField.vue';
import ImageInput from './ImageInput.vue';
import PromptUsage from './PromptUsage.vue';

const MODELS = [{ value: 'kling-4.5-preview', label: 'Kling 4.5 Preview' }];
const RESOLUTIONS = [
  { value: '480p', label: '480p（ドラフト）' },
  { value: '1080p', label: '1080p' },
];

const MIN_DURATION_SECONDS = 3;
const MAX_DURATION_SECONDS = 45;
// API の既定値は 30 秒。意図しない課金を避けるため短くする
const DEFAULT_DURATION_SECONDS = 5;

const selectedModel = ref('kling-4.5-preview');
const prompt = ref('');
const aspectRatio = ref('adaptive');
const resolution = ref<Resolution>('480p');
const durationSeconds = ref(DEFAULT_DURATION_SECONDS);
const {
  mode: imageMode,
  references,
  firstFrame,
  lastFrame,
  errorMessages: imageErrorMessages,
  addReferences,
  removeReference,
  swapReferences,
  selectFrame,
  removeFrame,
} = useImageSelection();

const costLabel = computed(() => formatCost(resolution.value, durationSeconds.value));
const requestPrompt = computed(() => toRequestPrompt(prompt.value));
const promptLength = computed(() => measurePrompt(requestPrompt.value));
const promptError = computed(() =>
  promptLength.value.level === 'over' ? '文字数の上限を超えています。' : '',
);
const canGenerate = computed(
  () => requestPrompt.value !== '' && promptLength.value.level !== 'over',
);
const isConfirmOpen = ref(false);

// フレーム指定では、API が aspect_ratio を無視して開始フレームの比率を使う
const isAspectRatioIgnored = computed(
  () => imageMode.value === 'frames' && firstFrame.value !== null,
);
const aspectRatioLabel = computed(() => {
  if (isAspectRatioIgnored.value) return FRAME_RATIO_OPTION.label;
  return ASPECT_RATIOS.find((option) => option.value === aspectRatio.value)?.label;
});

// 送信されるのは選択中のタブの画像だけ
const imageSummary = computed(() => {
  if (imageMode.value === 'reference') {
    const count = references.value.length;
    return count > 0 ? `参照画像 ${count}枚` : 'なし';
  }
  if (lastFrame.value) return '開始・終了フレーム';
  return firstFrame.value ? '開始フレーム' : 'なし';
});

const summary = computed(() => [
  { term: 'モデル', description: MODELS.find((m) => m.value === selectedModel.value)?.label },
  { term: '縦横比', description: aspectRatioLabel.value },
  { term: '解像度', description: resolution.value },
  { term: '動画時間', description: `${durationSeconds.value}秒` },
  { term: '画像', description: imageSummary.value },
  { term: '消費コスト', description: costLabel.value },
]);
</script>

<style scoped>
.summary {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: var(--space-sm) var(--space-xl);
  margin: 0;
}

.summary dt {
  color: var(--field-hint-text);
}

.summary dd {
  margin: 0;
}
</style>
