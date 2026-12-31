// 単価は購入プランで変わる。未設定の間はユニット数で表示する
const USD_PER_UNIT: number | null = null;

/**
 * 生成にかかるコストの表示文字列を作る。
 *
 * @param unitsPerSecond 動画1秒あたりの消費ユニット
 * @param seconds 動画の長さ（秒）
 * @returns 単価が設定済みならドル、未設定ならユニット数
 */
export function formatCost(unitsPerSecond: number, seconds: number): string {
  const units = unitsPerSecond * seconds;
  return USD_PER_UNIT === null
    ? `${units.toFixed(2)} ユニット`
    : `$${(units * USD_PER_UNIT).toFixed(2)}`;
}
