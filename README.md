# Zunda Code

ずんだもんと、ちょっと楽しい開発時間を。

Zunda Codeは、ずんだもんの世界観をモチーフにしたVisual Studio Code拡張機能です。現在は、日常的な開発に使えるダークカラーテーマ「Zunda Dark」のみを提供します。非公式のファンプロジェクトであり、公式プロジェクトではありません。

## 開発環境

- Node.js 24以上、pnpm 12、Visual Studio Code 1.96以上
- `pnpm install` で依存関係をインストール
- `pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm build`、`pnpm format:check` で検証
- `pnpm dev` で拡張機能のコードを監視してビルド

## Development Hostで確認する

1. このフォルダーをVS Codeで開きます。
2. `pnpm install` を実行します。
3. F5キーを押し、「Run Zunda Code」を選択します。起動前にビルドが実行されます。
4. 新しいExtension Development Hostで「Preferences: Color Theme」を開き、「Zunda Dark」を選択します。macOSでは `⌘K ⌘T` でも開けます。
5. エディター、Explorer、ターミナル、設定画面などの表示を確認します。

各言語のプレビューとVSIXのローカル確認は `docs/testing.md` を参照してください。

テーマは拡張機能の起動処理なしで利用できます。設定を変更したり、テーマを自動適用したりしません。

## 開発状況

Phase 1の開発基盤とZunda Darkを実装中です。GUI上の表示確認が完了するまでPhase 1は未完了です。Zunda Room、キャラクター、アニメーションなどは未実装です。進捗は `docs/roadmap.md` を参照してください。

ソースコードのライセンスは未決定です。キャラクター素材は含まれていません。
