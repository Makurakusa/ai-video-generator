# ai-video-generator
AIビデオジェネレータ

## 概要

Kling 4.5 Preview API を、ローカルでビルドしたアプリケーションから利用するためのシステム。

アプリケーションはローカルで動作するが、動画生成は Kling のクラウド上で実行される（インターネット接続、API キー、利用残高またはリソースパックが必要）。

> API 仕様は 2027-01-01 時点の公式ドキュメントに基づく。Preview（ベータ）版のため、変更される可能性がある。

## 動作を試す

今の版は画面の確認用で、Kling API にはまだ接続していない。**API キーは不要**で、料金も発生しない。

### 必要なもの

- [Git](https://git-scm.com/)
- [mise](https://mise.jdx.dev/)。Node.js と pnpm を `mise.toml` のバージョンで用意する。Windows は `winget install jdx.mise` で入る（インストール後はターミナルを開き直す）

### 手順

アプリは `feature/ui-to-mock` ブランチにあるため、ブランチを指定してクローンする。

```powershell
git clone -b feature/ui-to-mock https://github.com/Makurakusa/ai-video-generator.git
cd ai-video-generator
mise install
mise exec -- pnpm install
mise exec -- pnpm dev
```

mise を shell に有効化している場合は、`mise exec --` を省略できる。

ターミナルに表示される URL（通常は http://127.0.0.1:5173/ ）をブラウザで開く。終了するときは、ターミナルで `Ctrl + C` を押す。

### 試せること

- プロンプトの入力と、文字数・使用率の表示
- 参照画像（9枚まで）の追加、削除、ドラッグでの入れ替え
- 最初・最後のフレームの指定
- 縦横比、解像度、動画時間の設定と、消費ユニットの見積もり
- 左右の幅の調整
- 「生成」を押して確認ダイアログを表示（プロンプトの入力が必要）

次の機能は未実装。

- 動画の生成と、結果の表示
- 過去の動画の一覧
- ドラフトから 1080p への変換

### うまく動かないとき

- 画面が真っ白になる場合は、`Ctrl + C` で止めて `pnpm dev` を実行し直す。
- Node.js や pnpm のバージョンが合わない場合は、`mise install` を実行する。

## 開発時の確認コマンド

| コマンド | 内容 |
|---|---|
| `pnpm test` | テスト |
| `pnpm lint` | 静的検査 |
| `pnpm format:check` | 整形漏れの確認（`pnpm format` で整形） |
| `pnpm build` | 型チェックとビルド |

mise を有効化していない場合は、各コマンドの前に `mise exec --` を付ける。

## ドキュメント

- [API 仕様・料金](docs/api-specs.md)