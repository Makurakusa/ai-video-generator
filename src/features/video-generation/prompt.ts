import type { ModelSpec } from './models';

// 公式に定義がないため、半角の英数字・記号・空白類（ASCII）を英字として数える
// eslint-disable-next-line no-control-regex
const ENGLISH_CHAR = /^[\x00-\x7F]$/;

/** この使用率を超えたら警告する（%） */
const WARNING_PERCENT = 95;

export type UsageLevel = 'normal' | 'warning' | 'over';

export interface PromptLength {
  /** 送信する文字数 */
  total: number;
  english: number;
  other: number;
  /** 上限に対する使用率（%）。小数第1位で切り上げ */
  percent: number;
  level: UsageLevel;
}

/**
 * 入力欄の文字列を、API へ送る形に整える。文字数の計算と送信で同じ値を使う。
 *
 * @param input 入力欄の文字列
 * @returns 前後の空白と改行を除いた文字列
 */
export function toRequestPrompt(input: string): string {
  return input.trim();
}

/**
 * プロンプトの文字数と、API の上限に対する使用率を調べる。
 *
 * @param prompt 送信する文字列
 * @param limits モデルの上限。混在時は E / maxEnglish + N / maxOther <= 1
 * @returns 文字数の内訳、使用率、警告の段階
 */
export function measurePrompt(prompt: string, limits: ModelSpec['prompt']): PromptLength {
  // 絵文字などを 2 文字と数えないように、コードポイント単位で分ける
  const characters = [...prompt];
  const total = characters.length;
  const english = characters.filter((character) => ENGLISH_CHAR.test(character)).length;
  const other = total - english;

  // 小数の誤差を避けるため、両辺に 2 つの上限を掛けて整数で比べる
  const used = english * limits.maxOther + other * limits.maxEnglish;
  const limit = limits.maxEnglish * limits.maxOther;

  let level: UsageLevel = 'normal';
  if (used > limit) level = 'over';
  else if (used * 100 > limit * WARNING_PERCENT) level = 'warning';

  // 切り上げることで、超過しているのに 100.0% と表示されないようにする
  return { total, english, other, percent: Math.ceil((used * 1000) / limit) / 10, level };
}
