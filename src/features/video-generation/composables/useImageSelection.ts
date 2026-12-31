import { computed, onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter } from 'vue';
import type { ImageSpec } from '../models';
import type { FramePosition, ImageField, ImageMode, SelectedImage } from '../types';

const BYTES_PER_MB = 1024 * 1024;

function noErrors(): Record<ImageField, string> {
  return { reference: '', first: '', last: '' };
}

/**
 * 参照画像をプロンプト内で `@id` として指す名前を返す。番号は並び順を表す。
 *
 * @param index 参照画像の位置（0 始まり）
 * @returns 1 始まりの番号を付けた id
 */
export function toReferenceId(index: number): string {
  return `image_${index + 1}`;
}

/**
 * 動画生成に使う画像の選択状態と、API の入力制約を管理する。
 *
 * @param imageSpec 選択中のモデルの画像条件
 * @returns 選択状態と、状態を変更する関数
 */
export function useImageSelection(imageSpec: MaybeRefOrGetter<ImageSpec>) {
  const mode = ref<ImageMode>('reference');
  const references = ref<SelectedImage[]>([]);
  const frames = {
    first: ref<SelectedImage | null>(null),
    last: ref<SelectedImage | null>(null),
  };
  const errorMessages = ref(noErrors());
  let lastKeyNumber = 0;

  function createImage(file: File): SelectedImage {
    lastKeyNumber += 1;
    return { key: `image-${lastKeyNumber}`, name: file.name, url: URL.createObjectURL(file) };
  }

  function releaseImage(image: SelectedImage | null) {
    if (image) URL.revokeObjectURL(image.url);
  }

  function isAccepted(file: File): boolean {
    const { mimeTypes, maxBytes } = toValue(imageSpec);
    return mimeTypes.includes(file.type) && file.size <= maxBytes;
  }

  function rejectedFileMessage(): string {
    const { formatLabel, maxBytes } = toValue(imageSpec);
    return `${formatLabel}、${maxBytes / BYTES_PER_MB}MB以下の画像を選んでください。`;
  }

  function limitMessage(): string {
    return `参照画像は${toValue(imageSpec).maxReferences}枚までです。`;
  }

  // モデルの切り替えで上限を超えても画像は消さず、削除を促す
  const isOverReferenceLimit = computed(
    () => references.value.length > toValue(imageSpec).maxReferences,
  );
  const displayedErrors = computed(() => ({
    ...errorMessages.value,
    reference: isOverReferenceLimit.value
      ? `${limitMessage()}超えた分を削除してください。`
      : errorMessages.value.reference,
  }));

  // 別のタブでの失敗を持ち越さない
  watch(mode, () => (errorMessages.value = noErrors()), { flush: 'sync' });

  /**
   * 参照画像を追加する。条件に合わないファイルと、上限を超えた分は追加しない。
   *
   * @param files 追加するファイル
   */
  function addReferences(files: File[]) {
    const accepted = files.filter(isAccepted);
    // 上限を超えているときに負の数で slice しないようにする
    const remainingSlots = Math.max(0, toValue(imageSpec).maxReferences - references.value.length);
    const messages = [];
    if (accepted.length < files.length) messages.push(rejectedFileMessage());
    if (accepted.length > remainingSlots) messages.push(limitMessage());
    errorMessages.value.reference = messages.join(' ');

    const added = accepted.slice(0, remainingSlots).map(createImage);
    references.value = [...references.value, ...added];
  }

  /**
   * 参照画像を削除する。後ろの画像は繰り上がる。
   *
   * @param key 削除する画像の識別子
   */
  function removeReference(key: string) {
    releaseImage(references.value.find((image) => image.key === key) ?? null);
    references.value = references.value.filter((image) => image.key !== key);
    errorMessages.value.reference = '';
  }

  /**
   * 2枚の参照画像の位置を入れ替える。どちらかが存在しなければ何もしない。
   *
   * @param firstKey 入れ替える画像の識別子
   * @param secondKey 入れ替え先の画像の識別子
   */
  function swapReferences(firstKey: string, secondKey: string) {
    const first = references.value.findIndex((image) => image.key === firstKey);
    const second = references.value.findIndex((image) => image.key === secondKey);
    if (first < 0 || second < 0) return;

    const swapped = [...references.value];
    [swapped[first], swapped[second]] = [swapped[second], swapped[first]];
    references.value = swapped;
  }

  /**
   * 開始または終了フレームを設定する。開始フレームがない間、終了フレームは設定できない。
   *
   * @param position 設定する位置
   * @param file 画像ファイル
   */
  function selectFrame(position: FramePosition, file: File) {
    if (position === 'last' && !frames.first.value) return;

    errorMessages.value[position] = isAccepted(file) ? '' : rejectedFileMessage();
    if (!isAccepted(file)) return;

    releaseImage(frames[position].value);
    frames[position].value = createImage(file);
  }

  /**
   * フレームを削除する。開始フレームを削除すると、終了フレームも削除する。
   *
   * @param position 削除する位置
   */
  function removeFrame(position: FramePosition) {
    // API は終了フレームだけの指定を受け付けない
    if (position === 'first') removeFrame('last');

    releaseImage(frames[position].value);
    frames[position].value = null;
    errorMessages.value[position] = '';
  }

  onScopeDispose(() => {
    [...references.value, frames.first.value, frames.last.value].forEach(releaseImage);
  });

  return {
    mode,
    references,
    firstFrame: frames.first,
    lastFrame: frames.last,
    errorMessages: displayedErrors,
    isOverReferenceLimit,
    addReferences,
    removeReference,
    swapReferences,
    selectFrame,
    removeFrame,
  };
}
