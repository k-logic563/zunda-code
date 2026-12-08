# Zunda Code

ずんだもんと、ちょっと楽しい開発時間を。

Zunda Codeは、ずんだもんの世界観をモチーフにした無料のVisual Studio Code拡張機能です。日常的に使えるダークテーマ「Zunda Dark」と、Explorer内でドット絵が動く「Zunda Room」を提供します。**非公式の個人ファンプロジェクト**であり、東北ずん子・ずんだもんプロジェクトによる公式製品ではありません。

> **公開準備中:** v0.1.0のコードとローカル検証用VSIXを整備しています。Marketplaceには未公開です。キャラクター素材の制作経緯・配布条件、ソフトウェアライセンス、Publisher ID、公開用画像の最終確認が残っています。

## 主な機能

- **Zunda Dark:** 暗い緑を基調とするカラーテーマ。Zunda Roomとは独立して使えます。
- **Zunda Room:** Explorerに表示される小さな部屋。5種類のスプライトで待機・作業・喜び・困り・睡眠を表現します。クリックまたはキーボードで交流できます。専用INTERACTING素材は未制作で、HAPPY素材を代用しています。
- **開発イベントとの連動:** アクティブな文書の編集、保存、新たなエラー件数の増加、VS Codeタスクの終了に反応します。通常のターミナルコマンドは検知しません。
- **セリフと背景:** ローカルの日本語セリフ、控えめな休憩提案、Extension Hostのローカル時刻による部屋の背景があります。
- **設定:** VS Code標準の設定画面で、キャラクター、アニメーション、スプライトサイズ、セリフと頻度、レアセリフ、開発イベントへの反応、クリック、時間帯、睡眠、休憩提案を変更できます。設定では `zundaCode.character.enabled`、`zundaCode.animation.enabled`、`zundaCode.appearance.spriteSize`、`zundaCode.dialogue.enabled`、`zundaCode.dialogue.frequency`、`zundaCode.dialogue.rare.enabled`、`zundaCode.reactions.enabled`、`zundaCode.interaction.enabled`、`zundaCode.appearance.timeOfDay.enabled`、`zundaCode.idle.sleepAfterMinutes`、`zundaCode.breakReminder.enabled`、`zundaCode.breakReminder.intervalMinutes` を変更できます。

## インストールと利用

Marketplace公開前は本人によるローカル検証のみを想定しています。`pnpm package` でVSIXを生成し、VS Codeの拡張機能ビューのメニューから「Install from VSIX...」を選びます。キャラクター素材の条件が確定するまで第三者にVSIXを配布しないでください。

インストール後、「Preferences: Color Theme」で **Zunda Dark** を選びます。テーマは自動適用されません。キャラクターはExplorerの **Zunda Room** を展開して表示します。設定は「Preferences: Open Settings」で `Zunda Code` を検索してください。キャラクターとセリフは個別に無効化できます。

## プライバシーと対応環境

実行時の外部通信、テレメトリー、コードや入力内容の収集・保存は行いません。Webviewはローカル素材のみを読み込み、厳格なCSPを使います。反応判定には変更件数、エラー件数、タスクの終了コードなど最小限の情報をメモリ上で使います。詳細は `docs/security.md` を参照してください。

VS Code 1.96以降を対象とします。開発環境はNode.js 24以上とpnpm 12です。macOS arm64上で自動検証を行いました。Windows、Linux、Remote SSH、Dev Containers、WSL、Restricted Mode、VSIXからの実機動作は未検証です。Web版VS Codeは対象外です。

既知の制約: Diagnosticsはエラー件数の増加のみ検知し、同数のエラーの入れ替わりには反応しません。時間帯はExtension Hostのタイムゾーンで判定するためRemote環境では端末と異なる場合があります。非表示のViewはイベントを収集しません。音声やAIチャットはありません。

## 権利と不具合報告

ずんだもんのキャラクター権利は権利者に帰属します。ソースコードのMITライセンスは候補段階で、ユーザーの承認前に適用しません。将来ソースコードにMITを適用しても、キャラクター権利やスプライト素材を再許諾するものではありません。素材とガイドラインの確認状況は `docs/asset-licenses.md` を参照してください。

公開用のIssue URLはまだありません。不具合を確認した場合は、VS Code版・OS・再現手順・期待結果・実際の結果を記録し、プロジェクト所有者へ直接伝えてください。ソースコード、ファイル名、認証情報を報告に含めないでください。公開後は正式な報告先を追記します。

## 開発

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm format:check
pnpm package
```

F5でExtension Development Hostを起動できます。開発モードのみ「Zunda Code: Preview Character State」で全状態・セリフ・時間帯を確認できます。ソースリポジトリ内の `docs/testing.md` に詳しい手順があります。

## English overview

Zunda Code is an **unofficial, free fan project** for Visual Studio Code. It combines the practical **Zunda Dark** color theme with **Zunda Room**, a small animated pixel-art companion in Explorer. The character reacts to edits, saves, new diagnostic errors and VS Code task results. Local Japanese dialogue, click interaction, time-of-day atmosphere and configurable motion are included. The theme works independently of the character view. No telemetry, source-code collection or runtime network requests are implemented. Marketplace release is pending rights, license, publisher and asset checks.
