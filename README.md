# Zunda Code

ずんだもんと、ちょっと楽しい開発時間を。

Zunda Codeは、ずんだもんの世界観をモチーフにした無料のVisual Studio Code拡張機能です。日常的に使えるダークテーマ「Zunda Dark」と、Explorer内でドット絵が動く「Zunda Room」を提供します。**非公式の個人ファンプロジェクト**であり、東北ずん子・ずんだもんプロジェクトによる公式製品ではありません。

> **公開準備中:** v0.1.0はMarketplace未公開です。画像素材の配布権限、Git履歴のメールアドレス、公開リポジトリ上でのリンク表示を確認します。

![Zunda DarkのTypeScript画面と、キャラクターと吹き出しを表示したZunda Room](assets/marketplace/zunda-dark.png)

Marketplace上の画像表示は、GitHubリポジトリのPublic化とリンクの確認後に確定します。

## Features / 主な機能

- **Zunda Dark:** 暗い緑を基調とするカラーテーマ。Zunda Roomとは独立して使えます。
- **Zunda Room:** Explorerに表示される小さな部屋。5種類のスプライトで待機・作業・喜び・困り・睡眠を表現します。クリックまたはキーボードで交流できます。専用INTERACTING素材は未制作で、HAPPY素材を代用しています。
- **開発イベントとの連動:** アクティブな文書の編集、保存、新たなエラー件数の増加、VS Codeタスクの終了に反応します。通常のターミナルコマンドは検知しません。
- **セリフと交流:** ローカルの日本語セリフ、クリック・キーボード操作、低頻度のレアセリフがあります。
- **時間帯と休憩提案:** Extension Hostのローカル時刻による背景と挨拶、控えめな休憩提案があります。
- **設定:** VS Code標準の設定画面で、キャラクター、アニメーション、スプライトサイズ、セリフと頻度、レアセリフ、開発イベントへの反応、クリック、時間帯、睡眠、休憩提案を変更できます。設定では `zundaCode.character.enabled`、`zundaCode.animation.enabled`、`zundaCode.appearance.spriteSize`、`zundaCode.dialogue.enabled`、`zundaCode.dialogue.frequency`、`zundaCode.dialogue.rare.enabled`、`zundaCode.reactions.enabled`、`zundaCode.interaction.enabled`、`zundaCode.appearance.timeOfDay.enabled`、`zundaCode.idle.sleepAfterMinutes`、`zundaCode.breakReminder.enabled`、`zundaCode.breakReminder.intervalMinutes` を変更できます。

## Installation / インストールと利用

Marketplace公開前は本人によるローカル検証のみを想定しています。`pnpm package` でVSIXを生成し、VS Codeの拡張機能ビューのメニューから「Install from VSIX...」を選びます。旧Beta版 `zunda-code-local.zunda-code` は先に無効化またはアンインストールします。既存設定は無断で変更・削除しません。キャラクター素材の条件が確定するまで第三者にVSIXを配布しないでください。

インストール後、「Preferences: Color Theme」で **Zunda Dark** を選びます。テーマは自動適用されません。キャラクターはExplorerの **Zunda Room** を展開して表示します。設定は「Preferences: Open Settings」で `Zunda Code` を検索してください。キャラクターとセリフは個別に無効化できます。

## Configuration / 設定

VS Codeの標準設定画面で `Zunda Code` を検索します。12項目はすべてアプリケーション単位です。

| 設定キー                                  | 初期値   | 内容                                  |
| ----------------------------------------- | -------- | ------------------------------------- |
| `zundaCode.character.enabled`             | `true`   | キャラクター表示                      |
| `zundaCode.animation.enabled`             | `true`   | アニメーション                        |
| `zundaCode.appearance.spriteSize`         | `auto`   | `auto` / `small` / `medium` / `large` |
| `zundaCode.dialogue.enabled`              | `true`   | セリフ表示                            |
| `zundaCode.dialogue.frequency`            | `normal` | `quiet` / `normal` / `chatty`         |
| `zundaCode.dialogue.rare.enabled`         | `true`   | レアセリフ                            |
| `zundaCode.reactions.enabled`             | `true`   | 開発イベントへの反応                  |
| `zundaCode.interaction.enabled`           | `true`   | キャラクター操作                      |
| `zundaCode.appearance.timeOfDay.enabled`  | `true`   | 時間帯の演出                          |
| `zundaCode.idle.sleepAfterMinutes`        | `10`     | 睡眠までの分数。`0`で無効、最大`120`  |
| `zundaCode.breakReminder.enabled`         | `true`   | 休憩の提案                            |
| `zundaCode.breakReminder.intervalMinutes` | `30`     | 提案までの分数。`15`〜`120`           |

## Privacy & Security / プライバシーとセキュリティ

拡張機能の実行時に外部通信やテレメトリーを行う処理は実装していません。コードや入力内容は収集・保存しません。Webviewはローカル素材のみを読み込み、制限したCSPを使います。反応判定には変更件数、エラー件数、タスクの終了コードなどを一時的にメモリ上で使います。静的レビューと実機確認の範囲は `docs/security.md` を参照してください。

## Compatibility / 対応環境

VS Code 1.96以降を対象とします。開発環境はNode.js 24以上とpnpm 12です。macOS arm64上で自動検証を行いました。正式Publisher版ではユーザーが主要機能と一部設定を確認しました。Windows、Linux、Remote SSH、Dev Containers、WSL、Restricted Mode、全設定、実行時通信・性能は未検証です。Web版VS Codeは対象外です。

既知の制約: Diagnosticsはエラー件数の増加のみ検知し、同数のエラーの入れ替わりには反応しません。時間帯はExtension Hostのタイムゾーンで判定するためRemote環境では端末と異なる場合があります。非表示のViewはイベントを収集しません。音声やAIチャットはありません。

## License / ライセンス

本プロジェクト独自のソースコード、HTML、CSS、カラーテーマ、キャラクター制御ロジックは [MIT License](LICENSE) を適用します。著作権者表記は `Copyright (c) 2026 k-lab` と確定しています。**5種類のキャラクタースプライトPNG、Marketplace用アイコン、紹介スクリーンショット、ずんだもんの名称・デザイン等の第三者の権利はMITの対象外**です。第三者の依存パッケージには各自の利用条件が適用されます。画像素材の公開・配布権限は別途確認中です。

## Character & Asset Credits / 素材と権利

ずんだもんのキャラクター権利は権利者に帰属します。ユーザー提供情報によると、5種類のスプライトとアイコンは本プロジェクト用にChatGPT画像生成を用いて制作され、公開済みの第三者スプライトを直接流用していません。画像生成時の入力・参照素材とMarketplaceへの配布権限は最終確認が必要です。詳細は `docs/asset-licenses.md` を参照してください。

## Disclaimer / 免責と連絡方法

本拡張機能は非公式で、公式プロジェクトとの提携・公認を示すものではありません。

公開後の不具合報告・機能要望は [GitHub Issues](https://github.com/k-logic563/zunda-code/issues) で受け付けます。VS Code版・OS・再現手順・期待結果・実際の結果を記載し、ソースコード、私的なファイル名、認証情報は含めないでください。公開前はリポジトリがPrivateのため、Issuesへ外部からアクセスできることは未確認です。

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

Zunda Code is an **unofficial, free, noncommercial fan project** for Visual Studio Code. It combines the practical **Zunda Dark** theme with **Zunda Room**, a pixel-art companion in Explorer. The character reacts to edits, saves, increases in diagnostic errors and VS Code task results. Local Japanese dialogue, click and keyboard interaction, time-of-day atmosphere, optional break suggestions and configurable motion are included. The theme works independently of the character view. The extension implements no telemetry, source-code collection or runtime network requests. The MIT license covers original software and the theme, but excludes character images, the Marketplace icon, screenshot and third-party rights. Marketplace release is pending final asset rights and public repository checks.
