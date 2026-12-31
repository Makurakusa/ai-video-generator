/**
 * テスト用の画像ファイルを作る。
 *
 * @param name ファイル名
 * @param options MIME タイプと、見かけ上のサイズ（バイト）
 * @returns 中身がダミーのファイル
 */
export function createImageFile(
  name: string,
  { type = 'image/png', size }: { type?: string; size?: number } = {},
): File {
  const file = new File(['x'], name, { type });
  // 上限のテストのために、大きなデータを確保せずサイズだけ差し替える
  if (size !== undefined) Object.defineProperty(file, 'size', { value: size });
  return file;
}
