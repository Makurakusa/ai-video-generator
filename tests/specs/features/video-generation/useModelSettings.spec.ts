import { describe, expect, it } from 'vitest';
import { effectScope } from 'vue';
import { useModelSettings } from '@/features/video-generation/composables/useModelSettings';
import { KLING_45_PREVIEW } from '@/features/video-generation/models/kling45Preview';
import { TEST_MODEL } from '@tests/helpers/testModel';

function setup() {
  return effectScope().run(() => useModelSettings([KLING_45_PREVIEW, TEST_MODEL]))!;
}

describe('useModelSettings', () => {
  it('先頭のモデルの初期値で始まる', () => {
    // Arrange: 2つのモデルを渡す
    const settings = setup();

    // Act: 何も操作せずに値を読む
    const values = [settings.resolution.value, settings.durationSeconds.value];

    // Assert: 先頭のモデルの初期値になっている
    expect(values).toEqual(['480p', 5]);
  });

  it('新しいモデルで指定できない値は、そのモデルの初期値に戻す', () => {
    // Arrange: 切り替え先の範囲外になる値を選んでおく
    const settings = setup();
    settings.durationSeconds.value = 45;
    settings.aspectRatio.value = '9:16';

    // Act: モデルを切り替える
    settings.selectedModelId.value = TEST_MODEL.id;

    // Assert: 解像度、秒数、縦横比がすべて初期値になる
    expect(settings.resolution.value).toBe('720p');
    expect(settings.durationSeconds.value).toBe(10);
    expect(settings.aspectRatio.value).toBe('adaptive');
  });

  it('新しいモデルでも指定できる値は、そのまま残す', () => {
    // Arrange: 両方のモデルで指定できる値を選んでおく
    const settings = setup();
    settings.resolution.value = '1080p';
    settings.durationSeconds.value = 20;
    settings.aspectRatio.value = '16:9';

    // Act: モデルを切り替える
    settings.selectedModelId.value = TEST_MODEL.id;

    // Assert: 選んだ値は失われない
    expect(settings.resolution.value).toBe('1080p');
    expect(settings.durationSeconds.value).toBe(20);
    expect(settings.aspectRatio.value).toBe('16:9');
  });
});
