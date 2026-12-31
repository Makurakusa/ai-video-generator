/** 解像度の選択肢と、その料金 */
export interface ResolutionSpec {
  value: string;
  label: string;
  /** 動画1秒あたりの消費ユニット */
  unitsPerSecond: number;
}

/** 画像の入力条件 */
export interface ImageSpec {
  /** エラー文に出す形式名 */
  formatLabel: string;
  extensions: string[];
  mimeTypes: string[];
  maxBytes: number;
  maxReferences: number;
}

/** モデルごとに異なる値とルール。モデルを足すときは、この定義を1つ追加する */
export interface ModelSpec {
  id: string;
  label: string;
  resolutions: ResolutionSpec[];
  defaultResolution: string;
  duration: { min: number; max: number; default: number };
  /** 指定できる縦横比。自動（adaptive）を含める */
  aspectRatios: string[];
  /** 自動で、プロンプトにも指定がないときの比率 */
  fallbackAspectRatio: string;
  /** 英字だけ、英字以外だけの場合の上限 */
  prompt: { maxEnglish: number; maxOther: number };
  image: ImageSpec;
  rules: {
    /** フレーム指定と参照画像を同時に送れる */
    framesWithReferences: boolean;
    /** 開始フレームがあっても縦横比を指定できる */
    aspectRatioWithFrames: boolean;
  };
  /** Draft Mode に対応しない場合は null */
  draft: { finalResolution: string } | null;
}
