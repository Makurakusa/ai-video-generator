/** プルダウン、ラジオボタン、タブで使う選択肢 */
export interface ChoiceOption {
  /** 選択されたときに v-model へ入る値 */
  value: string;
  /** 画面に表示する文字列 */
  label: string;
}
