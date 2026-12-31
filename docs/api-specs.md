## API 仕様

- ベース URL: `https://api-singapore.klingai.com`
- 認証: `Authorization: Bearer <API Key>`
- 生成は非同期。タスクを作成し、完了後に結果を取得する

| 用途 | メソッド / パス |
|---|---|
| Text to Video | `POST /text-to-video/kling-4.5-preview` |
| Image to Video | `POST /image-to-video/kling-4.5-preview` |
| ドラフトから 1080p を生成 | `POST /draft-to-video/kling-4.5-preview` |
| タスク照会 | `GET /tasks?task_ids=<id>` |

### 生成パラメータ（`settings`）

| 項目 | 値 | 既定値 |
|---|---|---|
| `resolution` | `480p`（ドラフト）, `1080p` | `1080p` |
| `duration` | 3〜45 の整数（秒） | プロンプト内の指定、なければ 30 |
| `aspect_ratio` | `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, `9:16`, `adaptive` | `adaptive`（プロンプト内の指定、なければ 16:9） |
| `prompt_mode` | `director`, `precision`（許可された法人ユーザーのみ） | `director` |

開始・終了フレームを使う場合、`aspect_ratio` は無視され、開始フレームの比率になる。

### 入力

- プロンプトの指定先
  - Text to Video: `prompt`
  - Image to Video: `contents` 内の `{"type": "prompt", "text": "..."}`
- プロンプト長: 英字数を E、英字以外の文字数（日本語など）を N として $E/52000 + N/22000 \le 1$
- 画像
  - URL または Base64
  - `.jpg` / `.jpeg` / `.png`、30MB 以下
  - 幅・高さは 300px 以上、縦横比は 2:5〜5:2
- 画像の `type`
  - `first_frame`, `last_frame`: 終了フレームのみの指定は不可
  - `refer_image`: 1〜9 枚。各画像に `id` を付け、プロンプト内で `@id` として参照する
  - フレーム指定と `refer_image` は併用不可

複数画像参照では、動画の冒頭に参照画像の一覧が一瞬表示されることがある。対処には公式の [Video Intro Optimization Skill](https://kling.ai/document-api/api/get-started/kling-skills#intro-trim-skill) が利用できる。

### リクエスト例

```json
{
  "prompt": "A single drop of water falls from a leaf, macro cinematography.",
  "settings": {
    "duration": 5,
    "resolution": "480p",
    "aspect_ratio": "16:9"
  }
}
```

### タスクと出力

- 状態: `submitted` → `processing` → `succeeded` / `failed`
- 動画の URL: `data[].outputs[].url`
- 出力ファイルは 30 日後に削除されるため、完了後すぐに保存する

### Draft Mode

1. `resolution: "480p"` で生成する
2. タスク照会で `data[].outputs[].id` を取得する（これが `draft_id`）
3. 内容を確認し、`{"draft_id": "..."}` を Draft to Video に送る

- 変換期限はドラフト成功から 14 日（`outputs[].expires_at`）
- 変換時にプロンプト、入力画像、長さ、アスペクト比は変更できない

## 料金

| 種類 | 消費ユニット / 秒 | 5 秒の場合 | 30 秒の場合 |
|---|---|---|---|
| 480p | 0.42 | 2.1 | 12.6 |
| 1080p（直接生成、ドラフトからの変換） | 1.57 | 7.85 | 47.1 |

ドラフトと変換は別々に課金される。最新の料金は[料金ページ](https://kling.ai/document-api/pricing/base/video)を参照。