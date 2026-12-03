# アーキテクチャ

## 現在（Phase 1）

- `themes/zunda-dark.json`: Workbench、TextMate、Semantic Tokenの色を定義する静的テーマ。
- `package.json`: `contributes.themes`でテーマを登録する。VSIX生成ツールが`main`とともに要求する`activationEvents`は空配列とし、起動イベントは登録しない。
- `src/extension.ts`: 将来の拡張用に最小のエントリーポイントを置く。現在はイベント購読、コマンド、設定変更を行わない。
- `scripts/build.mjs`: esbuildでExtension Host向けのCommonJSを生成する。テーマJSONは静的ファイルとして読み込まれる。
- `tests/theme.test.ts`: テーマ登録、色形式、主要な文字色のコントラストを検証する。

テーマの選択ではExtension Hostの起動を必要としません。外部通信やユーザーデータの処理はありません。

## 将来構想（未実装）

Phase 2以降でExtension、Core、Presentation、Assetの各レイヤーを必要に応じて追加します。Webview、状態管理、開発イベントの購読は現段階には含めません。
