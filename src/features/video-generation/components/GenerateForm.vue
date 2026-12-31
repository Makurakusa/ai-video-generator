<template>
  <BaseCard>
    <BaseSelect v-model="selectedModelId" label="モデル" :options="modelOptions" />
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
      :image-spec="spec.image"
      :frames-with-references="spec.rules.framesWithReferences"
      @add-references="addReferences"
      @remove-reference="removeReference"
      @swap-references="swapReferences"
      @select-frame="selectFrame"
      @remove-frame="removeFrame"
    />
    <AspectRatioField v-model="aspectRatio" :spec="spec" :is-ignored="isAspectRatioIgnored" />
    <BaseRadioGroup v-model="resolution" label="解像度" :options="spec.resolutions" />
    <BaseSlider
      v-model="durationSeconds"
      label="動画時間"
      :min="spec.duration.min"
      :max="spec.duration.max"
      unit="秒"
    />
    <BaseButton :disabled="!canGenerate" @click="isConfirmOpen = true">
      <!-- 見えない最大値を重ねて、コストが変わっても幅が動かないようにする -->
      <span class="cost-label">
        <span>生成（{{ costLabel }}）</span>
        <span class="cost-sizer" aria-hidden="true">生成（{{ maxCostLabel }}）</span>
      </span>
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
import { FRAME_RATIO_OPTION, toAspectRatioOptions } from '../aspectRatio';
import { useImageSelection } from '../composables/useImageSelection';
import { useModelSettings } from '../composables/useModelSettings';
import { formatCost } from '../cost';
import { MODEL_SPECS, type ModelSpec } from '../models';
import { measurePrompt, toRequestPrompt } from '../prompt';
import AspectRatioField from './AspectRatioField.vue';
import ImageInput from './ImageInput.vue';
import PromptUsage from './PromptUsage.vue';

const props = withDefaults(
  defineProps<{
    /** 選択できるモデル。1件以上で、先頭が初期選択になる */
    models?: ModelSpec[];
  }>(),
  { models: () => MODEL_SPECS },
);

const { selectedModelId, spec, resolution, durationSeconds, aspectRatio } = useModelSettings(
  () => props.models,
);
const prompt = ref('');
const {
  mode: imageMode,
  references,
  firstFrame,
  lastFrame,
  errorMessages: imageErrorMessages,
  isOverReferenceLimit,
  addReferences,
  removeReference,
  swapReferences,
  selectFrame,
  removeFrame,
} = useImageSelection(() => spec.value.image);

// 併用できないモデルでは、選択中のタブの画像だけを送る
const sendsReferences = computed(
  () => spec.value.rules.framesWithReferences || imageMode.value === 'reference',
);
const sendsFrames = computed(
  () => spec.value.rules.framesWithReferences || imageMode.value === 'frames',
);

const modelOptions = computed(() => props.models.map(({ id, label }) => ({ value: id, label })));
// モデルを切り替えても幅が変わらないように、全モデルの最大値を使う
const maxCostLabel = computed(() => {
  const costs = props.models.map(({ resolutions, duration }) => ({
    unitsPerSecond: Math.max(...resolutions.map((item) => item.unitsPerSecond)),
    seconds: duration.max,
  }));
  const largest = costs.reduce((max, cost) =>
    cost.unitsPerSecond * cost.seconds > max.unitsPerSecond * max.seconds ? cost : max,
  );
  return formatCost(largest.unitsPerSecond, largest.seconds);
});
const costLabel = computed(() => {
  const selected = spec.value.resolutions.find(({ value }) => value === resolution.value);
  return formatCost(selected?.unitsPerSecond ?? 0, durationSeconds.value);
});
const requestPrompt = computed(() => toRequestPrompt(prompt.value));
const promptLength = computed(() => measurePrompt(requestPrompt.value, spec.value.prompt));
const promptError = computed(() =>
  promptLength.value.level === 'over' ? '文字数の上限を超えています。' : '',
);
const canGenerate = computed(
  () =>
    requestPrompt.value !== '' &&
    promptLength.value.level !== 'over' &&
    !(sendsReferences.value && isOverReferenceLimit.value),
);
const isConfirmOpen = ref(false);

const isAspectRatioIgnored = computed(
  () => !spec.value.rules.aspectRatioWithFrames && sendsFrames.value && firstFrame.value !== null,
);
const aspectRatioLabel = computed(() => {
  if (isAspectRatioIgnored.value) return FRAME_RATIO_OPTION.label;
  return toAspectRatioOptions(spec.value.aspectRatios).find(
    (option) => option.value === aspectRatio.value,
  )?.label;
});

const imageSummary = computed(() => {
  const parts = [];
  if (sendsReferences.value && references.value.length > 0) {
    parts.push(`参照画像 ${references.value.length}枚`);
  }
  if (sendsFrames.value && firstFrame.value) {
    parts.push(lastFrame.value ? '開始・終了フレーム' : '開始フレーム');
  }
  return parts.join('、') || 'なし';
});

const summary = computed(() => [
  { term: 'モデル', description: spec.value.label },
  { term: '縦横比', description: aspectRatioLabel.value },
  { term: '解像度', description: resolution.value },
  { term: '動画時間', description: `${durationSeconds.value}秒` },
  { term: '画像', description: imageSummary.value },
  { term: '消費コスト', description: costLabel.value },
]);
</script>

<style scoped>
.cost-label {
  display: inline-grid;
  font-feature-settings: var(--font-features-numeric);
}

.cost-label > span {
  grid-area: 1 / 1;
}

.cost-sizer {
  visibility: hidden;
}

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
