/** 画像の指定方法。参照画像とフレーム指定は併用できない */
export type ImageMode = 'reference' | 'frames';

export type FramePosition = 'first' | 'last';

/** 画像の入力欄。エラーは欄ごとに持つ */
export type ImageField = 'reference' | FramePosition;

export interface SelectedImage {
  /** 並べ替えても変わらない、画面内での識別子 */
  key: string;
  name: string;
  /** プレビュー用の Object URL */
  url: string;
}
