# API 仕様

Kling API のうち、本アプリに関係する範囲をまとめる。2027-01-01（日本時間）に公式ドキュメントと照合した。実際の API 呼び出しによる動作確認は行っていない。Kling 4.5 Preview はベータ版のため、変更される可能性がある。

## オムニリファレンスへの対応

**Kling 4.5 Preview はオムニリファレンスに対応していない**。公式の[機能対応表](https://kling.ai/document-api/guides/capability-map/video)で「Not Supported」とされている。4.5 Preview で使えるのは、画像だけを参照する「複数画像参照」である。動画、エレメント、音声も参照する場合は Kling 4.0 の Omni Video を使う。

| 項目 | 4.5 Preview の複数画像参照 | 4.0 のオムニリファレンス |
|---|---|---|
| パス | `POST /image-to-video/kling-4.5-preview` | `POST /omni-video/kling-4.0` |
| 参照画像 | 1〜9 枚 | 最大 10 枚（フレーム指定を含む） |
| 参照動画・動画編集 | 不可 | 最大 5 本（編集対象は 1 本まで） |
| エレメント | 不可 | 最大 7 個 |
| 音声（voice）の参照 | 不可 | 最大 3 個 |
| 参照の合計 | 9 枚 | 15 個 |
| フレーム指定との併用 | 不可 | 可 |
| 長さ | 3〜45 秒 | 3〜30 秒 |
| 解像度 | 480p, 1080p | 720p, 1080p, 4K |
| Draft Mode | 対応 | 対応する記載なし |

エレメントは、人物や物などの被写体を事前に登録し、ID で参照する仕組みである。

## 共通仕様

- ベース URL: `https://api-singapore.klingai.com`
- 認証: `Authorization: Bearer <API Key>`
- リクエスト形式: `Content-Type: application/json`
- 生成は非同期。タスクを作成し、完了後に結果を取得する
- API キーは作成時に一度だけ表示される。キーごとに IP アドレスの許可リストを設定できる

| 用途 | メソッド / パス |
|---|---|
| Text to Video | `POST /text-to-video/kling-4.5-preview` |
| Image to Video（フレーム指定、複数画像参照） | `POST /image-to-video/kling-4.5-preview` |
| ドラフトから 1080p を生成 | `POST /draft-to-video/kling-4.5-preview` |
| オムニリファレンス（4.0） | `POST /omni-video/kling-4.0` |
| タスク照会（ID 指定） | `GET /tasks` |
| タスク一覧 | `POST /tasks` |

### 共通の `options`

いずれも任意。

| 項目 | 型 | 既定値 | 内容 |
|---|---|---|---|
| `callback_url` | string | - | 状態が変わったときの通知先 URL |
| `external_task_id` | string | - | 独自のタスク ID。アカウント内で一意にする。照会に使える |
| `watermark_info.enabled` | boolean | `false` | 透かし入りの動画も生成するか |

### タスク作成のレスポンス

3 つの 4.5 Preview の生成 API と 4.0 の Omni Video は、同じ新形式の API である。

| 項目 | 型 | 内容 |
|---|---|---|
| `code` | int | `0` は成功。それ以外は[エラーコード](#エラーコード)を参照 |
| `message` | string | エラー情報 |
| `request_id` | string | リクエスト ID |
| `data.id` | string | Kling が発行するタスク ID |
| `data.status` | string | `submitted`, `processing`, `succeeded`, `failed` |
| `data.create_time`, `data.update_time` | long | Unix 時刻（ミリ秒） |
| `data.external_id` | string | 指定した `external_task_id` |

## Kling 4.5 Preview

### 生成パラメータ（`settings`）

Text to Video と Image to Video で共通。いずれも任意。

| 項目 | 型 | 値 | 既定値 |
|---|---|---|---|
| `resolution` | string | `480p`（ドラフト）, `1080p` | `1080p` |
| `duration` | int | 3〜45 の整数（秒） | プロンプト内の指定、なければ 30 |
| `aspect_ratio` | string | `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, `9:16`, `adaptive` | `adaptive`（プロンプト内の指定、なければ 16:9） |
| `prompt_mode` | string | `director`, `precision`（許可された法人ユーザーのみ） | `director` |

- `duration` と `aspect_ratio` は、設定するとプロンプト内の指定より優先される（`adaptive` を除く）
- `resolution` は必ずこの項目で指定する。プロンプトに書いても反映されない
- 開始・終了フレームを使う場合、`aspect_ratio` は無視され、開始フレームの比率になる
- 音声付きの動画生成に対応するが、音声を切り替える設定項目は記載されていない

### プロンプト

- 英字数を E、英字以外の文字数（日本語など）を N として $E/52000 + N/22000 \le 1$
- 含めたい内容と避けたい内容の両方を書ける

### Text to Video

| 項目 | 型 | 必須 | 内容 |
|---|---|---|---|
| `prompt` | string | はい | プロンプト |
| `settings` | object | いいえ | [生成パラメータ](#生成パラメータsettings) |
| `options` | object | いいえ | [共通の `options`](#共通の-options) |

```json
{
  "prompt": "A single drop of water falls from a leaf, macro cinematography.",
  "settings": {
    "duration": 5,
    "resolution": "480p",
    "aspect_ratio": "16:9"
  },
  "options": {
    "external_task_id": "local-0001"
  }
}
```

### Image to Video

`contents`（必須の配列）にプロンプトと画像を入れる。`settings` と `options` は Text to Video と同じ。

| `type` | 項目 | 内容 |
|---|---|---|
| `prompt` | `text` | プロンプト |
| `first_frame` | `url`, `id` | 開始フレーム。1 枚 |
| `last_frame` | `url`, `id` | 終了フレーム。1 枚。単独では指定できない |
| `refer_image` | `url`, `id` | 参照画像。1〜9 枚。`id` は必須 |

画像の条件:

- `url` に URL または Base64 を指定する
- `.jpg` / `.jpeg` / `.png`、30MB 以下
- 幅・高さは 300px 以上、縦横比は 2:5〜5:2

#### 開始・終了フレーム

開始フレームだけ、または開始と終了の両方を指定する。両方の場合は、開始、終了の順に並べる。

```json
{
  "contents": [
    { "type": "prompt", "text": "The camera slowly moves forward." },
    { "type": "first_frame", "url": "https://example.com/start.png" },
    { "type": "last_frame", "url": "https://example.com/end.png" }
  ],
  "settings": { "duration": 5, "resolution": "480p" }
}
```

#### 複数画像参照

- `refer_image` は `first_frame` / `last_frame` と併用できない
- プロンプトは必須。各画像を `@id` で参照し、役割を説明する
- 画像は参照する順に並べる
- `aspect_ratio` を指定できる

```json
{
  "contents": [
    {
      "type": "prompt",
      "text": "@image_1 is the main character. @image_2 is the location. The character walks through the location."
    },
    { "type": "refer_image", "url": "https://example.com/character.png", "id": "image_1" },
    { "type": "refer_image", "url": "https://example.com/location.png", "id": "image_2" }
  ],
  "settings": { "duration": 5, "resolution": "480p", "aspect_ratio": "16:9" }
}
```

動画の冒頭に参照画像の一覧が一瞬表示されることがある。対処には公式の [Video Intro Optimization Skill](https://kling.ai/document-api/api/get-started/kling-skills#intro-trim-skill) が利用できる。

### Draft Mode

1. `resolution: "480p"` で生成する
2. タスク照会で `data[].outputs[].id` を取得する（これが `draft_id`）
3. 内容を確認し、`draft_id` を Draft to Video に送る

| 項目 | 型 | 必須 | 内容 |
|---|---|---|---|
| `draft_id` | string | はい | 成功した 480p タスクの出力 ID。同じアカウントのものに限る |
| `settings.resolution` | string | いいえ | `1080p` のみ |
| `options` | object | いいえ | [共通の `options`](#共通の-options) |

```json
{ "draft_id": "<draft_id>", "settings": { "resolution": "1080p" } }
```

- 変換期限はドラフト成功から 14 日（`outputs[].expires_at`）。ドラフト動画自体は 30 日間保存される
- 変換時にプロンプト、入力画像、長さ、アスペクト比は変更できない
- 変換するたびに 1080p の料金がかかる

## Kling 4.0 Omni Video（オムニリファレンス）

`POST /omni-video/kling-4.0`

### 入力（`contents`）

`prompt` は必須。参照する素材に `id` を付け、プロンプト内で `@id` として役割を説明する。

| `type` | 項目 | 用途 |
|---|---|---|
| `prompt` | `text` | プロンプト |
| `first_frame`, `middle_frame`, `last_frame` | `url`, `id` | 開始、途中、終了のフレーム |
| `refer_image` | `url`, `id` | 参照画像（場面、画風など） |
| `feature_video` | `url`, `id` | 特徴を参照する動画 |
| `base_video` | `url`, `id` | 編集対象の動画 |
| `element` | `element_id`, `id` | 登録済みのエレメント |
| `voice` | `voice_id`, `id` | 登録済み、または公式の音声 |

`id` は `element` と `voice` で必須。`middle_frame` または `refer_image` が複数ある場合も必須。動画では任意。

### 入力の制限

- プロンプト: $E/26000 + N/11000 \le 1$
- 画像: 最大 10 枚。形式、容量、寸法の条件は 4.5 Preview と同じ
- 動画:
  - URL で指定。`.mp4` / `.mov`、300MB 以下、24〜60fps
  - 各動画の長さと合計は、どちらも 3〜30 秒。合計には動画から作ったエレメントを含む
  - 幅・高さは 700〜4553px、総画素数は 8,294,400 以下、縦横比は 2:5〜5:2
  - `feature_video` と `base_video` は合計 5 本まで、`base_video` は 1 本まで
- エレメント: 最大 7 個。うち動画から作ったものは 3 個まで。これと参照動画の合計は 5 個まで
- 音声: 最大 3 個
- 画像、動画、エレメント、音声の合計は 15 個まで
- `first_frame`、`last_frame`、`refer_image` を併用する場合、画像の並びは開始フレームを最初、終了フレームを最後にする

### 生成パラメータ（`settings`）

| 項目 | 値 | 既定値 |
|---|---|---|
| `resolution` | `720p`, `1080p`, `4k` | `1080p` |
| `duration` | 3〜30 の整数（秒） | プロンプト内の指定、`base_video` の長さ、10 の順 |
| `aspect_ratio` | 4.5 Preview と同じ | `adaptive`（プロンプト内の指定、入力素材の比率、16:9 の順） |
| `audio` | `native`（音声を生成）, `original`（入力動画の音声を維持） | `native` |
| `dynamic_range` | `sdr`, `hdr`（1080p と 4K のみ） | `sdr` |

`audio: "original"` には `base_video` または `feature_video` が必要で、`voice` とは併用できない。

### リクエスト例

```json
{
  "contents": [
    {
      "type": "prompt",
      "text": "The person in @image_1 walks through a park. Follow the camera movement of @video_1."
    },
    { "type": "refer_image", "url": "https://example.com/person.png", "id": "image_1" },
    { "type": "feature_video", "url": "https://example.com/camera.mp4", "id": "video_1" }
  ],
  "settings": { "duration": 5, "resolution": "720p", "aspect_ratio": "16:9" }
}
```

エレメントと音声の登録方法は、公式の [Element Management](https://kling.ai/document-api/api/video/4-0/elements) と [Voice Management](https://kling.ai/document-api/api/video/4-0/voice-customization) を参照。

## タスクの照会

### ID を指定する

`GET /tasks?task_ids=<id>` または `GET /tasks?external_task_ids=<id>`

- カンマ区切りで複数指定できる
- 2 つのパラメータは併用できない

| 項目 | 内容 |
|---|---|
| `data[].id`, `data[].external_id` | タスク ID、独自のタスク ID |
| `data[].status` | `submitted`, `processing`, `succeeded`, `failed` |
| `data[].message` | 失敗時の理由 |
| `data[].create_time`, `data[].update_time` | Unix 時刻（ミリ秒） |
| `data[].outputs[].type` | 動画の場合は `video` |
| `data[].outputs[].id` | 動画 ID。480p の場合は `draft_id` |
| `data[].outputs[].url` | 動画の URL |
| `data[].outputs[].watermark_url` | 透かし入り動画の URL |
| `data[].outputs[].duration` | 動画ファイルの実際の長さ（秒、文字列） |
| `data[].outputs[].expires_at` | ドラフトの変換期限（Unix 時刻、ミリ秒）。480p のみ |
| `data[].usage.output_duration` | 課金対象の出力秒数（文字列） |
| `data[].usage.input_duration` | 入力動画の合計秒数（文字列） |
| `data[].billing[].charge_type` | `unit`（リソースパッケージ）, `cash`（残高） |
| `data[].billing[].amount` | 実際の消費量または金額（文字列） |

出力ファイルは 30 日後に削除されるため、完了後すぐに保存する。

### 一覧を取得する

`POST /tasks`

| 項目 | 内容 | 既定値 |
|---|---|---|
| `start_time`, `end_time` | 作成日時の範囲（Unix 時刻、ミリ秒） | 直近 30 日 |
| `limit` | 件数。最大 500 | 100 |
| `cursor` | 前回の `data.next_cursor`。指定すると日時の範囲は無視される | - |
| `filters[]` | `key` と `values`。`key` は `status` または `product_type`（`video` など） | - |

結果は `data.result[]` に入る。`data.has_more` が `true` なら続きがある。

## エラーコード

| HTTP | コード | 内容 | 対応 |
|---|---|---|---|
| 401 | 1000〜1004 | 認証の失敗 | API キーと `Authorization` を確認する |
| 429 | 1100 | アカウントの異常 | アカウントの設定を確認する |
| 429 | 1101 | 残高不足（後払い） | 残高を追加する |
| 429 | 1102 | リソースパッケージの残量切れ、期限切れ | パッケージを購入する |
| 403 | 1103 | API やモデルを使う権限がない | アカウントの権限を確認する |
| 400 | 1200, 1201 | パラメータが不正 | `message` を確認して修正する |
| 404 | 1202, 1203 | メソッドが不正、またはモデルなどが存在しない | リクエスト先を確認する |
| 400 | 1300, 1301 | ポリシー、コンテンツ審査による拒否 | 入力内容を修正する |
| 429 | 1302 | リクエストが多すぎる | 間隔を空けて再試行する |
| 429 | 1303 | 同時実行数の上限を超過 | 他のタスクの完了を待ち、間隔を延ばしながら再試行する |
| 429 | 1304 | IP 許可リストのポリシーに抵触 | サポートに問い合わせる |
| 403 | 1305 | IP アドレスが許可リストにない | API キーの許可リストを確認する |
| 500, 503, 504 | 5000〜5002 | サーバー側の障害、メンテナンス、混雑 | 時間をおいて再試行する |

`failed` になったタスクの理由は、HTTP のエラーではなく照会結果の `message` に入る。

## 同時実行

- 上限はアカウント、モデル、パッケージの種類ごとに決まり、すべての API キーで共有する
- 動画タスクは 1 件につき 1 枠を使い、`submitted` から完了または失敗まで占有する
- 照会は枠を使わない

## 料金

金額は定価。

### Kling 4.5 Preview

消費量 = 1 秒あたりの単価 × 出力秒数

| 種類 | 1 秒あたり | 5 秒の場合 | 30 秒の場合 |
|---|---|---|---|
| 480p | 0.42 ユニット（$0.066） | 2.1 ユニット | 12.6 ユニット |
| 1080p（直接生成、ドラフトからの変換） | 1.57 ユニット（$0.246） | 7.85 ユニット | 47.1 ユニット |

ドラフトと変換は別々に課金される。

### Kling 4.0

| 条件 | 課金対象の秒数 | 720p | 1080p | 4K |
|---|---|---|---|---|
| 入力動画なし | 出力 | 1.0 | 1.5 | 3.5 |
| 入力動画あり（入力 ≤ 出力） | 出力 × 2 | 0.6 | 0.9 | 2.1 |
| 入力動画あり（入力 > 出力） | 入力 + 出力 | 0.6 | 0.9 | 2.1 |

単位はユニット / 秒。入力動画には、参照動画、編集対象の動画、動画から作ったエレメントを含む。HDR は出力 1 秒あたり、1080p で 0.3、4K で 0.5 ユニットを加算する。

### トライアルパッケージ

4.5 Preview と 4.0 に使えるのは「Flagship (Trial Package)」。「Advanced (Trial Package)」は対象外である。

| 項目 | 内容 |
|---|---|
| 価格 | $9（定価 $10、初回購入 10% 引き） |
| ユニット数 | 64 |
| 有効期限 | 30 日（延長、繰り越し不可） |
| 同時実行数 | 5 |
| 購入回数 | 最大 5 回 |

価格は変わる可能性があるため、購入前に[購入ページ](https://kling.ai/dev/pricing?scrollTo=video)を確認する。

## アプリでの扱い

- `external_task_id` を送信前に発行して保存する。送信がタイムアウトした場合は、この ID で照会してから再送を判断し、二重課金を防ぐ
- `duration` は常に指定する。省略すると 30 秒で課金される場合がある
- 見積もりは `duration` から計算し、完了後に `billing` の実際の消費量を保存する

## 参照した公式ドキュメント

- [機能対応表](https://kling.ai/document-api/guides/capability-map/video)
- [認証](https://kling.ai/document-api/api/get-started/authentication)
- [Text to Video（4.5 Preview）](https://kling.ai/document-api/api/video/4-5-preview/text-to-video)
- [Image to Video（4.5 Preview）](https://kling.ai/document-api/api/video/4-5-preview/image-to-video)
- [Draft to Video（4.5 Preview）](https://kling.ai/document-api/api/video/4-5-preview/draft-to-video)
- [Omni Video Generation（4.0）](https://kling.ai/document-api/api/video/4-0/video-omni)
- [エラーコード](https://kling.ai/document-api/api/get-started/error-codes)
- [同時実行ルール](https://kling.ai/document-api/api/get-started/concurrency-rules)
- [料金](https://kling.ai/document-api/pricing/base/video)
- [API の更新履歴](https://kling.ai/document-api/updates/api)
