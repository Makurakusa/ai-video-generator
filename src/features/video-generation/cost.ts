export type Resolution = '480p' | '1080p';

const UNITS_PER_SECOND: Record<Resolution, number> = { '480p': 0.42, '1080p': 1.57 };

// 単価は購入プランで変わる。未設定の間はユニット数で表示する
const USD_PER_UNIT: number | null = null;

/**
 * 生成にかかるコストの表示文字列を作る。
 *
 * @param resolution 出力解像度
 * @param seconds 動画の長さ（秒）
 * @returns 単価が設定済みならドル、未設定ならユニット数
 */
export function formatCost(resolution: Resolution, seconds: number): string {
  const units = UNITS_PER_SECOND[resolution] * seconds;
  return USD_PER_UNIT === null
    ? `${units.toFixed(2)} ユニット`
    : `$${(units * USD_PER_UNIT).toFixed(2)}`;
}
