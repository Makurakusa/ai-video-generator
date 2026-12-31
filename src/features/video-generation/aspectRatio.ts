/** API に縦横比の判断を任せる値 */
export const AUTO_ASPECT_RATIO = 'adaptive';

/**
 * API の縦横比の値から、プルダウンの選択肢を作る。
 *
 * @param ratios モデルで指定できる縦横比
 * @returns 自動だけ表示名を置き換えた選択肢
 */
export function toAspectRatioOptions(ratios: string[]) {
  return ratios.map((value) => ({ value, label: value === AUTO_ASPECT_RATIO ? '自動' : value }));
}

/** 指定が無視されるときに、欄へ表示するだけの選択肢。API には送らない */
export const FRAME_RATIO_OPTION = { value: 'first-frame', label: '開始フレームの比率' };
