# Phase 5 設定

設定は VS Code 標準の Settings UI で `Zunda Code` を検索して変更します。すべて `application` scope で、個人の表示・動作設定です。ワークスペースの `.vscode/settings.json` からは変更できません。不正な値は実行時に初期値へ戻して扱い、保存済みの設定は書き換えません。

| 設定                            | 初期値 | 内容                                                      |
| ------------------------------- | ------ | --------------------------------------------------------- |
| `character.enabled`             | true   | Viewと関連処理を停止・再開                                |
| `animation.enabled`             | true   | 動きを停止し、状態ごとの静止フレームを表示                |
| `appearance.spriteSize`         | auto   | auto/medium: 128px、small: 96px、large: 192pxを上限とする |
| `dialogue.enabled`              | true   | 吹き出し・発話タイマーを停止                              |
| `dialogue.frequency`            | normal | quiet/normal/chatty の発話間隔                            |
| `dialogue.rare.enabled`         | true   | レアセリフを制御                                          |
| `reactions.enabled`             | true   | 編集・保存・診断・タスクの反応を制御                      |
| `interaction.enabled`           | true   | クリック・キーボード操作を制御                            |
| `appearance.timeOfDay.enabled`  | true   | 時間帯背景と挨拶を制御                                    |
| `idle.sleepAfterMinutes`        | 10     | 0で睡眠を無効、1〜120分                                   |
| `breakReminder.enabled`         | true   | 休憩提案を制御                                            |
| `breakReminder.intervalMinutes` | 30     | 15〜120分                                                 |

表のキーにはすべて `zundaCode.` が付きます。旧設計文書の `appearance.spriteScale`、`appearance.background` は実装済み設定ではなく、移行対象のユーザー値はありません。`medium` と `auto` の通常時の目標サイズは同じで、両方ともViewに収まるよう縮小します。

コマンドパレットには Open Room、Toggle Character、Toggle Animation、Toggle Dialogue、Open Settings、Reset Settings を登録しました。Reset Settings は確認ダイアログ後に、この拡張の**ユーザー設定**だけを既定値に戻します。ワークスペース設定や他の拡張の設定は変更しません。

OSのReduced Motionはアニメーション設定より優先します。Viewが小さい場合は希望サイズより縮小し、極端に小さい場合は吹き出しを隠します。
