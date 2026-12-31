import { describe, expect, it } from 'vitest';
import { KLING_45_PREVIEW } from '@/features/video-generation/models/kling45Preview';
import { measurePrompt, toRequestPrompt } from '@/features/video-generation/prompt';

const LIMITS = KLING_45_PREVIEW.prompt;

describe('toRequestPrompt', () => {
  it('前後の空白と改行は送らない', () => {
    // Arrange: 前後に空白と改行がある入力を用意する
    const input = '\n  猫が歩く\nゆっくり  \n';

    // Act: 送信する形に整える
    const prompt = toRequestPrompt(input);

    // Assert: 前後だけが除かれ、途中の改行は残る
    expect(prompt).toBe('猫が歩く\nゆっくり');
  });
});

describe('measurePrompt', () => {
  it('半角の文字と空白類は英字、それ以外は英字以外として数える', () => {
    // Arrange: 半角7文字（空白と改行を含む）と全角3文字を用意する
    const prompt = 'a 1,\nb!猫　。';

    // Act: 文字数を調べる
    const length = measurePrompt(prompt, LIMITS);

    // Assert: 全角の空白と句点は英字以外に入る
    expect(length).toMatchObject({ total: 10, english: 7, other: 3 });
  });

  it('絵文字は1文字と数える', () => {
    // Arrange: UTF-16 では2単位になる絵文字を用意する
    const prompt = '🐈';

    // Act: 文字数を調べる
    const length = measurePrompt(prompt, LIMITS);

    // Assert: コードポイント単位で数える
    expect(length.total).toBe(1);
  });

  it.each([
    ['未入力', '', 0, 'normal'],
    ['1文字', 'あ', 0.1, 'normal'],
    ['英字以外でちょうど 95%', 'あ'.repeat(20_900), 95, 'normal'],
    ['95% を超える', 'あ'.repeat(20_901), 95.1, 'warning'],
    ['英字以外でちょうど 100%', 'あ'.repeat(22_000), 100, 'warning'],
    ['英字以外で 1 文字超過', 'あ'.repeat(22_001), 100.1, 'over'],
    ['英字でちょうど 100%', 'a'.repeat(52_000), 100, 'warning'],
    ['英字で 1 文字超過', 'a'.repeat(52_001), 100.1, 'over'],
    ['混在でちょうど 100%', 'a'.repeat(26_000) + 'あ'.repeat(11_000), 100, 'warning'],
    ['混在で 1 文字超過', 'a'.repeat(26_001) + 'あ'.repeat(11_000), 100.1, 'over'],
  ])('%sの使用率と段階は正しい', (_, prompt, percent, level) => {
    // Arrange: 境界値の文字列は一覧から受け取る
    const input = prompt;

    // Act: 文字数を調べる
    const length = measurePrompt(input, LIMITS);

    // Assert: 公式の式に対する使用率と、色を切り替える段階が一致する
    expect(length).toMatchObject({ percent, level });
  });
});
