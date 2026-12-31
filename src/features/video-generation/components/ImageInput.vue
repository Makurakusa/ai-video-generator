<template>
  <div>
    <BaseTabs v-model="mode" label="画像の指定方法" :tabs="tabs">
      <template #reference>
        <BaseMessage v-if="!framesWithReferences && firstFrame">
          開始・終了フレームは送信されません。
        </BaseMessage>
        <ul class="thumbnails image-area" :class="{ 'has-error': errorMessages.reference }">
          <li
            v-for="(image, index) in references"
            :key="image.key"
            class="thumbnail draggable"
            draggable="true"
            @dragstart="onDragStart(image.key, $event)"
            @dragover="onDragOver(image.key, $event)"
            @dragleave="onDragLeave(image.key, $event)"
            @drop="onDrop(image.key, $event)"
            @dragend="resetDrag"
          >
            <div class="preview" :class="{ 'is-drop-target': dropTargetKey === image.key }">
              <img :src="image.url" :alt="image.name" draggable="false" />
              <button
                type="button"
                class="remove"
                :aria-label="`@${toReferenceId(index)} を削除`"
                @click="emit('removeReference', image.key)"
              >
                <Close aria-hidden="true" />
              </button>
            </div>
            <span class="hint">@{{ toReferenceId(index) }}</span>
          </li>
          <li v-if="references.length < imageSpec.maxReferences">
            <label class="picker">
              ＋ 追加
              <input
                type="file"
                aria-label="参照画像を追加"
                :aria-invalid="errorMessages.reference !== ''"
                :aria-describedby="errorMessages.reference ? referenceErrorId : undefined"
                :accept="acceptedExtensions"
                multiple
                @change="onReferencesChange"
              />
            </label>
          </li>
        </ul>
        <p v-if="errorMessages.reference" :id="referenceErrorId" class="error" role="alert">
          {{ errorMessages.reference }}
        </p>
      </template>

      <template #frames>
        <BaseMessage v-if="!framesWithReferences && references.length > 0">
          参照画像は送信されません。
        </BaseMessage>
        <ul class="thumbnails image-area">
          <li v-for="slot in frameSlots" :key="slot.position" class="thumbnail">
            <div v-if="slot.image" class="preview">
              <img :src="slot.image.url" :alt="slot.image.name" />
              <button
                type="button"
                class="remove"
                :aria-label="`${slot.label}のフレームを削除`"
                @click="emit('removeFrame', slot.position)"
              >
                <Close aria-hidden="true" />
              </button>
            </div>
            <label v-else class="picker" :class="{ 'has-error': slot.errorMessage }">
              ＋ 選択
              <input
                type="file"
                :aria-label="`${slot.label}のフレームを選択`"
                :aria-invalid="slot.errorMessage !== ''"
                :aria-describedby="slot.errorMessage ? slot.errorId : undefined"
                :accept="acceptedExtensions"
                :disabled="slot.isDisabled"
                @change="onFrameChange(slot.position, $event)"
              />
            </label>
            <span class="hint">{{ slot.label }}</span>
          </li>
        </ul>
        <template v-for="slot in frameSlots" :key="slot.position">
          <p v-if="slot.errorMessage" :id="slot.errorId" class="error" role="alert">
            {{ slot.label }}のフレーム: {{ slot.errorMessage }}
          </p>
        </template>
      </template>
    </BaseTabs>
  </div>
</template>

<script setup lang="ts">
import { Close } from '@element-plus/icons-vue';
import { computed, ref, useId } from 'vue';
import BaseMessage from '@/shared/ui/BaseMessage.vue';
import BaseTabs from '@/shared/ui/BaseTabs.vue';
import { toReferenceId } from '../composables/useImageSelection';
import type { ImageSpec } from '../models';
import type { FramePosition, ImageField, ImageMode, SelectedImage } from '../types';

/** 画像の指定方法 */
const mode = defineModel<ImageMode>('mode', { required: true });

const props = defineProps<{
  /** 選択済みの参照画像 */
  references: SelectedImage[];
  /** 開始フレーム。未選択は null */
  firstFrame: SelectedImage | null;
  /** 終了フレーム。未選択は null */
  lastFrame: SelectedImage | null;
  /** 欄ごとの入力エラー。なければ空文字 */
  errorMessages: Record<ImageField, string>;
  /** 選択中のモデルの画像条件 */
  imageSpec: ImageSpec;
  /** フレーム指定と参照画像を同時に送れるか */
  framesWithReferences: boolean;
}>();

const emit = defineEmits<{
  addReferences: [files: File[]];
  removeReference: [key: string];
  swapReferences: [firstKey: string, secondKey: string];
  selectFrame: [position: FramePosition, file: File];
  removeFrame: [position: FramePosition];
}>();

const id = useId();
const referenceErrorId = `${id}-reference-error`;

const tabs = computed(() => [
  { value: 'reference', label: `参照画像（${props.imageSpec.maxReferences}枚まで）` },
  { value: 'frames', label: '最初・最後のフレーム' },
]);
const acceptedExtensions = computed(() => props.imageSpec.extensions.join(','));

const frameSlots = computed(() =>
  (['first', 'last'] as const).map((position) => ({
    position,
    label: position === 'first' ? '最初' : '最後',
    image: position === 'first' ? props.firstFrame : props.lastFrame,
    isDisabled: position === 'last' && !props.firstFrame,
    errorMessage: props.errorMessages[position],
    errorId: `${id}-${position}-error`,
  })),
);

function takeFiles(event: Event): File[] {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  // 削除した画像をもう一度選べるように、選択値を空に戻す
  input.value = '';
  return files;
}

function onReferencesChange(event: Event) {
  emit('addReferences', takeFiles(event));
}

function onFrameChange(position: FramePosition, event: Event) {
  const [file] = takeFiles(event);
  if (file) emit('selectFrame', position, file);
}

const draggedKey = ref<string | null>(null);
const dropTargetKey = ref<string | null>(null);

function onDragStart(key: string, event: DragEvent) {
  draggedKey.value = key;
  // Firefox はデータがないとドラッグを開始しない
  event.dataTransfer?.setData('text/plain', key);
}

function onDragOver(key: string, event: DragEvent) {
  // 画面外からのファイルのドラッグは、入れ替えの対象にしない
  if (!draggedKey.value || draggedKey.value === key) return;
  event.preventDefault();
  dropTargetKey.value = key;
}

function onDragLeave(key: string, event: DragEvent) {
  // 子要素へ移っただけなら、まだ重なっている
  const item = event.currentTarget as HTMLElement;
  if (item.contains(event.relatedTarget as Node | null)) return;
  if (dropTargetKey.value === key) dropTargetKey.value = null;
}

function onDrop(key: string, event: DragEvent) {
  if (!draggedKey.value) return;
  event.preventDefault();
  emit('swapReferences', draggedKey.value, key);
  resetDrag();
}

function resetDrag() {
  draggedKey.value = null;
  dropTargetKey.value = null;
}
</script>

<style scoped>
.thumbnails {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-md);
  margin: 0;
  padding: 0;
  list-style: none;
}

.thumbnail {
  display: grid;
  justify-items: center;
  align-content: start;
  gap: var(--space-xs);
}

.image-area {
  padding: var(--space-sm);
  /* 枠の内側の余白を外へ出して、画像の左端を他の欄にそろえる */
  margin-inline: calc(-1 * (var(--space-sm) + var(--input-border-width)));
  margin-top: calc(-1 * var(--space-sm));
  border: var(--input-border-width) solid transparent;
  border-radius: var(--thumbnail-radius);
}

.image-area.has-error,
.picker.has-error {
  border-color: var(--field-error-border-color);
}

.error {
  margin: var(--space-xs) 0 0;
  color: var(--field-error-text);
  font: var(--field-hint-font);
}

.preview {
  position: relative;
}

.draggable {
  cursor: grab;
}

/* 入れ替え先には白い幕をかける */
.preview::after {
  position: absolute;
  inset: 0;
  background: var(--drop-screen-background);
  border-radius: var(--thumbnail-radius);
  opacity: 0;
  pointer-events: none;
  content: '';
  transition: opacity var(--transition-feedback);
}

.preview.is-drop-target::after {
  opacity: var(--drop-screen-opacity);
}

.preview img {
  display: block;
  width: var(--thumbnail-size);
  height: var(--thumbnail-size);
  object-fit: cover;
  border-radius: var(--thumbnail-radius);
}

.picker {
  /* 隠したファイル入力がスクロール領域の外へはみ出さないようにする */
  position: relative;
  display: grid;
  place-items: center;
  width: var(--thumbnail-size);
  height: var(--thumbnail-size);
  color: var(--field-hint-text);
  font: var(--field-hint-font);
  border: var(--input-border-width) dashed var(--control-border-color);
  border-radius: var(--thumbnail-radius);
  cursor: pointer;
  transition:
    background-color var(--transition-feedback),
    border-color var(--transition-feedback);
}

.picker:hover:not(:has(input:disabled)) {
  background: var(--quiet-background-hover);
}

/* エラーの赤枠はホバーで上書きしない */
.picker:not(.has-error):hover:not(:has(input:disabled)) {
  border-color: var(--input-border-color-hover);
}

.picker:active:not(:has(input:disabled)) {
  background: var(--quiet-background-pressed);
}

.picker:focus-within {
  outline: var(--focus-ring);
}

.picker:has(input:disabled) {
  opacity: 0.5;
  cursor: not-allowed;
}

.picker input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.hint {
  color: var(--field-hint-text);
  font: var(--field-hint-font);
}

.remove {
  position: absolute;
  top: var(--remove-button-offset);
  right: var(--remove-button-offset);
  display: grid;
  place-items: center;
  width: var(--remove-button-size);
  height: var(--remove-button-size);
  padding: 0;
  background: var(--remove-button-background);
  color: var(--remove-button-icon);
  border: 0;
  border-radius: var(--radius-pill);
  cursor: pointer;
  transition: scale var(--transition-shape);
}

.remove:hover {
  scale: var(--remove-button-scale-hover);
}

.remove:focus-visible {
  outline: var(--focus-ring);
}

.remove svg {
  width: 60%;
  height: 60%;
}
</style>
