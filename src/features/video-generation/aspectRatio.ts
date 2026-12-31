/** API の `settings.aspect_ratio` に指定できる値 */
export const ASPECT_RATIOS = [
  { value: 'adaptive', label: '自動' },
  { value: '21:9', label: '21:9' },
  { value: '16:9', label: '16:9' },
  { value: '4:3', label: '4:3' },
  { value: '1:1', label: '1:1' },
  { value: '3:4', label: '3:4' },
  { value: '9:16', label: '9:16' },
];

/** 指定が無視されるときに、欄へ表示するだけの選択肢。API には送らない */
export const FRAME_RATIO_OPTION = { value: 'first-frame', label: '開始フレームの比率' };
