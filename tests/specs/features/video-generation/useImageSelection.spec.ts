import { describe, expect, it } from 'vitest';
import { effectScope } from 'vue';
import { useImageSelection } from '@/features/video-generation/composables/useImageSelection';
import { createImageFile } from '@tests/helpers/createImageFile';

const MAX_BYTES = 30 * 1024 * 1024;

function setup() {
  const scope = effectScope();
  const selection = scope.run(() => useImageSelection())!;
  return { scope, ...selection };
}

function createImageFiles(count: number) {
  return Array.from({ length: count }, (_, index) => createImageFile(`${index + 1}.png`));
}

describe('useImageSelection', () => {
  describe('参照画像', () => {
    it('選んだ順に追加する', () => {
      // Arrange: 何も選んでいない状態を用意する
      const { references, addReferences } = setup();

      // Act: 2枚をまとめて追加する
      addReferences(createImageFiles(2));

      // Assert: 選んだ順に並ぶ
      expect(references.value.map(({ name }) => name)).toEqual(['1.png', '2.png']);
    });

    it('9枚を超えた分は追加せず、エラーを出す', () => {
      // Arrange: 何も選んでいない状態を用意する
      const { references, errorMessages, addReferences } = setup();

      // Act: 上限より1枚多ん10枚を追加する
      addReferences(createImageFiles(10));

      // Assert: 9枚で打ち切り、上限を知らせる
      expect(references.value).toHaveLength(9);
      expect(errorMessages.value.reference).toBe('参照画像は9枚までです。');
    });

    it.each(['image/jpeg', 'image/png'])('%s は追加できる', (type) => {
      // Arrange: 何も選んでいない状態を用意する
      const { references, addReferences } = setup();

      // Act: 対応している形式のファイルを追加する
      addReferences([createImageFile('image', { type })]);

      // Assert: 追加される
      expect(references.value).toHaveLength(1);
    });

    it.each([
      ['対応していない形式', { type: 'image/gif' }],
      ['30MB を超えるサイズ', { size: MAX_BYTES + 1 }],
    ])('%sは追加せず、エラーを出す', (_, options) => {
      // Arrange: 何も選んでいない状態を用意する
      const { references, errorMessages, addReferences } = setup();

      // Act: API の入力条件を満たさないファイルを追加する
      addReferences([createImageFile('rejected', options)]);

      // Assert: 追加せず、選べる条件を知らせる
      expect(references.value).toHaveLength(0);
      expect(errorMessages.value.reference).toBe('jpg / png、30MB以下の画像を選んでください。');
    });

    it('30MB ちょうどは追加できる', () => {
      // Arrange: 何も選んでいない状態を用意する
      const { references, addReferences } = setup();

      // Act: 上限ちょうどのサイズのファイルを追加する
      addReferences([createImageFile('max.png', { size: MAX_BYTES })]);

      // Assert: 境界値は許可される
      expect(references.value).toHaveLength(1);
    });

    it('削除すると URL を解放し、後ろの画像が繰り上がる', () => {
      // Arrange: 3枚追加し、削除する先頭を控える
      const { references, addReferences, removeReference } = setup();
      addReferences(createImageFiles(3));
      const removed = references.value[0];

      // Act: 先頭を削除する
      removeReference(removed.key);

      // Assert: URL が解放され、2枚目が先頭になる
      expect(URL.revokeObjectURL).toHaveBeenCalledWith(removed.url);
      expect(references.value.map(({ name }) => name)).toEqual(['2.png', '3.png']);
    });
  });

  describe('入れ替え', () => {
    it('2枚の位置だけを入れ替える', () => {
      // Arrange: 3枚追加する
      const { references, addReferences, swapReferences } = setup();
      addReferences(createImageFiles(3));
      const [first, , third] = references.value;

      // Act: 1枚目と3枚目を入れ替える
      swapReferences(first.key, third.key);

      // Assert: 両端が入れ替わり、真ん中は動かない
      expect(references.value.map(({ name }) => name)).toEqual(['3.png', '2.png', '1.png']);
    });

    it('存在しない画像を指定した場合は何もしない', () => {
      // Arrange: 2枚追加する
      const { references, addReferences, swapReferences } = setup();
      addReferences(createImageFiles(2));

      // Act: 存在しない識別子と入れ替える
      swapReferences(references.value[0].key, 'missing');

      // Assert: 並びは変わらない
      expect(references.value.map(({ name }) => name)).toEqual(['1.png', '2.png']);
    });
  });

  describe('開始・終了フレーム', () => {
    it('開始フレームがない間、終了フレームは設定できない', () => {
      // Arrange: 開始フレームがない状態を用意する
      const { lastFrame, selectFrame } = setup();

      // Act: 終了フレームだけを設定する
      selectFrame('last', createImageFile('last.png'));

      // Assert: API が受け付けない指定なので、設定されない
      expect(lastFrame.value).toBeNull();
    });

    it('開始フレームを削除すると、終了フレームも削除する', () => {
      // Arrange: 開始と終了の両方を設定する
      const { firstFrame, lastFrame, selectFrame, removeFrame } = setup();
      selectFrame('first', createImageFile('first.png'));
      selectFrame('last', createImageFile('last.png'));

      // Act: 開始フレームを削除する
      removeFrame('first');

      // Assert: 両方が消え、2つの URL が解放される
      expect(firstFrame.value).toBeNull();
      expect(lastFrame.value).toBeNull();
      expect(URL.revokeObjectURL).toHaveBeenCalledTimes(2);
    });
  });

  describe('エラー', () => {
    it('フレームのエラーは、選んだ欄にだけ設定する', () => {
      // Arrange: 何も選んでいない状態を用意する
      const { errorMessages, selectFrame } = setup();

      // Act: 開始フレームに対応していない形式を選ぶ
      selectFrame('first', createImageFile('a.gif', { type: 'image/gif' }));

      // Assert: 他の欄にはエラーを出さない
      expect(errorMessages.value.first).not.toBe('');
      expect(errorMessages.value.reference).toBe('');
      expect(errorMessages.value.last).toBe('');
    });

    it('画像を削除すると消える', () => {
      // Arrange: 上限エラーが出ている状態にする
      const { references, errorMessages, addReferences, removeReference } = setup();
      addReferences(createImageFiles(10));

      // Act: 1枚削除する
      removeReference(references.value[0].key);

      // Assert: 上限を下回ったのでエラーは残らない
      expect(errorMessages.value.reference).toBe('');
    });

    it('タブを切り替えると消える', () => {
      // Arrange: 参照画像のタブでエラーを出す
      const { mode, errorMessages, addReferences } = setup();
      addReferences([createImageFile('a.gif', { type: 'image/gif' })]);

      // Act: フレーム指定に切り替える
      mode.value = 'frames';

      // Assert: 前のタブのエラーは持ち越さない
      expect(errorMessages.value.reference).toBe('');
    });
  });

  it('破棄するときに、すべての URL を解放する', () => {
    // Arrange: 参照画像2枚と開始フレーム1枚を持たせる
    const { scope, addReferences, selectFrame } = setup();
    addReferences(createImageFiles(2));
    selectFrame('first', createImageFile('first.png'));

    // Act: composable を使う側のスコープを破棄する
    scope.stop();

    // Assert: 持っていた3つの URL がすべて解放される
    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(3);
  });
});
