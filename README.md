# Zunda Code

Phase 5の設定と品質改善を実装中です。VS Codeの設定で `Zunda Code` を検索すると、キャラクター、アニメーション、セリフ、発話頻度、睡眠、休憩提案などを変更できます。設定一覧は `docs/settings.md` を参照してください。ローカルVSIXは `pnpm package` で生成できます。キャラクター素材の配布条件は未確認のため、本人によるローカル検証に限ってください。GUIとVSIXの実機確認が済むまでPhase 5は完了扱いにしません。

ずんだもんと、ちょっと楽しい開発時間を。

Zunda Codeは、ずんだもんの世界観をモチーフにしたVisual Studio Code拡張機能です。ダークカラーテーマ「Zunda Dark」と、Explorer内の「Zunda Room」を提供します。非公式のファンプロジェクトであり、公式プロジェクトではありません。

## 開発環境

- Node.js 24以上、pnpm 12、Visual Studio Code 1.96以上
- `pnpm install` で依存関係をインストール
- `pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm build`、`pnpm format:check` で検証
- `pnpm dev` で拡張機能とWebviewを監視ビルド

## Development Hostで確認する

1. このフォルダーをVS Codeで開き、`pnpm install`を実行します。
2. F5キーで「Run Zunda Code」を起動します。起動前にビルドします。
3. 新しいHostで「Preferences: Color Theme」から「Zunda Dark」を選択します。テーマは自動適用されません。
4. Explorerの「Zunda Room」を展開します。Viewが表示中だけ開発イベントを検知します。
5. 開発モードではコマンドパレットの「Zunda Code: Preview Character State」から状態、セリフ、時間帯の背景、RESETを選べます。Viewが表示されているときだけ動作します。

編集、保存、新しいエラー、VS Codeタスク終了、10分の簡易アイドル判定に応じてキャラクターが変化します。状態に応じた短いセリフ、クリックでの交流、Extension Hostのローカル時刻に応じた背景、控えめな休憩の提案もあります。詳細な検知範囲と手動確認は`docs/testing.md`を参照してください。カラーテーマはZunda Roomと独立して利用できます。

## 開発状況

Phase 1〜4のコードを実装しました。各PhaseのGUI確認は未完了です。INTERACTING専用スプライト、詳細設定、公開は未実装です。進捗は`docs/roadmap.md`を参照してください。

ソースコードのライセンスは未決定です。スプライトの公開・再配布条件も未確認です。`docs/asset-licenses.md`を参照してください。
