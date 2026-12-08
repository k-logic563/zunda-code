# v0.1.0 公開準備

確認日: 2026-12-08。公開操作は実施していません。以下は[VS Code公式の公開手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)に基づきます。現在のVSIXは本人のローカル検証専用です。

## 公開前チェックリスト

- [x] 5枚のスプライトが本プロジェクトのためにChatGPT画像生成を基に制作・加工され、第三者の公開済みスプライトを直接流用していないことをユーザーから確認し、`docs/asset-licenses.md`へ記録した。
- [ ] 画像生成時の参照・入力素材と第三者権利、生成時に適用されたサービス条件、VSIX同梱・世界向け無料配布の最終的な権限を確認する。
- [ ] ソースコードのMIT採用について所有者の承認を得る。承認後に正しい著作権者名で`LICENSE`を作成し、`package.json`の`license`を設定する。画像は別条件と明記する。承認前には`--skip-license`を外さない。
- [ ] 公開用Publisher IDを所有者が選び、Marketplace管理画面で取得する。現在の`zunda-code-local`は仮ID。`private: true`は公開操作のガードとして残しているため、公開直前に意図的に見直す。
- [ ] Marketplaceで拡張機能名・表示名・Publisher IDを再検索し、登録可能性を確認する。検索結果だけで予約済みIDの有無は確定しない。
- [ ] 正式なリポジトリ・Issue URLが存在する場合だけ`repository`、`homepage`、`bugs`を設定する。
- [x] ユーザー制作の`assets/marketplace/icon.png`が256×256pxのPNGであることを確認し、`package.json`の`icon`へ登録した。公式文書の最低要件は128×128pxのPNG。
- [ ] アイコンの参照・入力素材、第三者権利、公開権限を最終確認する。`galleryBanner`はページの見え方を確認してから設定する。
- [ ] Zunda Dark、Zunda Room、5状態、設定画面の実画面スクリーンショットを制作・権利確認する。必要なら短いGIFを用意する。存在しない画像をREADMEへ参照しない。
- [ ] `pnpm install --frozen-lockfile`、`pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm build`、`pnpm format:check`、`pnpm audit`、`pnpm package`を再実行する。VSIXのファイル一覧・ハッシュを再確認する。
- [ ] 対応OSとVS Code版、通常インストール、Restricted Mode、Zunda Roomの全状態、他テーマ、CSP、外部通信、性能を実機で確認する。未確認環境は動作保証しない。
- [ ] `README.md`、`CHANGELOG.md`、素材表示、Marketplaceの利用規約を最終確認する。

## Publisher作成とアップロード（所有者が公開を承認した後）

1. [Marketplace Publisher管理画面](https://marketplace.visualstudio.com/manage/publishers/)へMicrosoftアカウントでサインインする。
2. 「Create publisher」で一意のIDと表示名を入力する。Publisher IDは作成後に変更できないため、所有者が決定する。候補の`k-lab`が利用可能かも管理画面で確認する。ここではアカウントやトークンを作成しない。
3. 確定したIDを`package.json`へ反映し、仮IDを除去する。ソフトウェア・素材の権利と公開画像が確定してから、公開用VSIXを再生成する。
4. [公式手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)の手動方式を使う場合、Publisher管理画面で拡張機能を追加し、再生成したVSIXをアップロードする。CLIの`vsce publish`は使わない。公式文書は2026-12-01にAzure DevOpsのグローバルPATが廃止されたと注記し、自動公開には連携IDを推奨している。認証方式は実際の管理画面で最新状況を確認する。
5. 管理画面の審査・公開状態を確認する。アップロード前にMarketplaceの利用規約と画像・二次創作の配布条件が両立するか所有者が確認する。

## 公開後の確認

Marketplaceページの名前、Publisher、説明、ライセンス表示、画像、価格表示、リンクを確認する。クリーンなVS Code環境でMarketplaceからインストールし、Zunda Dark、Zunda Room、設定、CSP、プレビューコマンドの本番制限を確認する。報告先をREADMEに明記する。

## バージョンアップ

変更内容を確認してSemVerの次版を決め、`package.json`と`CHANGELOG.md`を更新する。全検証と権利確認を再実施し、VSIXを再生成して管理画面へアップロードする。公式文書によると`vsce publish`はGitのバージョンコミットとタグを作ることがあるため、現在の「タグを作らない」制約の下では使用しない。

## 重大な不具合が見つかった場合

まず所有者がMarketplace管理画面で当該版の公開状態と利用者への影響を確認する。[公式文書](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)にある「Unpublish」は新規ダウンロードを停止するが、既存の参照や統計が残る場合があります。「Remove」は不可逆で名前も再利用できないため、安易に実行しません。必要な場合は所有者が対応を決定し、修正版・周知文・再公開計画を作成します。この文書は公開停止を自動実行しません。

## 紹介画像の配置案

アイコンは`assets/marketplace/icon.png`へ配置済みです。残る紹介画像は所有者が別途制作し、権利と実画面を確認してから同じディレクトリへ配置します。以下のスクリーンショット寸法は制作上の目安であり、Marketplaceの必須寸法ではありません。VS Code公式の[公開手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)によるアイコンの最低要件は128×128pxのPNGです。

| 予定ファイル     | 内容                       | 推奨サイズ・形式                                                          |
| ---------------- | -------------------------- | ------------------------------------------------------------------------- |
| `icon.png`       | 拡張機能アイコン           | 256×256px PNG、正方形。既存スプライトを無断加工しない                     |
| `zunda-dark.png` | テーマと主要UI             | 幅1280px以上、PNG。実際のVS Code画面を撮影                                |
| `zunda-room.png` | Explorerの部屋             | 幅1280px以上、PNG。部屋の視認性を優先                                     |
| `states.png`     | 状態別アニメーションの紹介 | 幅1280px以上、PNG。実際の状態表示を組み合わせる場合は制作方法と権利を確認 |
| `settings.png`   | 標準Settings UI            | 幅1280px以上、PNG。個人設定や他拡張の情報を隠す                           |
| `animation.gif`  | 任意の動作紹介             | 幅800px程度、GIF。短時間・低容量・点滅を避ける                            |

アイコン以外の紹介画像はまだ存在せず、READMEから参照していません。撮影時はコード、ファイル名、アカウント情報の写り込みを確認します。README画像は`vsce`の要件に沿ってHTTPSで解決可能なURLへ配置し、公開リポジトリ等が確定してから参照します。

## 公開を妨げる残課題

1. 生成時の参照・入力素材、適用サービス条件、第三者権利を確認し、5枚のスプライトとアイコンをMarketplaceへ同梱する権限を所有者が最終判断する。OpenAIの生成物の条件とキャラクター利用条件は別です。
2. ソースコードのMIT採用を所有者が正式承認し、画像と第三者権利を除外する表示を確定する。現時点ではライセンス設定を変更しません。
3. 公開用Publisher IDと拡張機能名の利用可能性を管理画面で確認する。仮IDは維持します。
4. 残る紹介画像を制作し、アイコンを含む画像の権利・写り込みを確認する。
5. VSIXインストール、対応環境、CSP、外部通信、性能の未実施の実機確認を行い、結果に応じて公開可否を判断する。

公開方針は個人・非公式・無料・非商用、広告なし、課金なし、テレメトリーなし、実行時の外部通信なしです。方針が変わる場合はキャラクター規約と公開条件を再確認します。

## 開発用署名パッケージのライセンス

Phase 5のライセンス一覧で`Unknown`となった2件を、ロックファイルとインストール済みの`package.json`・`LICENSE.txt`で確認しました。

| パッケージ                       | 固定バージョン | 公式リポジトリ                                                              | 実際の条件                                                                   | 位置づけ                               |
| -------------------------------- | -------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------- |
| `@vscode/vsce-sign`              | 2.1.1          | [microsoft/node-vsce-sign](https://github.com/microsoft/node-vsce-sign)     | 同梱の`LICENSE.txt`はMicrosoft VSCE-SIGN Software License Terms。MITではない | `@vscode/vsce`から入る開発時の推移依存 |
| `@vscode/vsce-sign-darwin-arm64` | 2.0.8          | [microsoft/node-vscode-sign](https://github.com/microsoft/node-vscode-sign) | 同梱の`LICENSE.txt`は同じMicrosoft VSCE-SIGN Software License Terms          | macOS arm64用の開発時の任意依存        |

両パッケージのライセンスは、Visual Studio関連製品・サービスとともにアプリを開発・テストするための使用権を定め、ソフトウェア自体の共有・公開等を制限します。Zunda Codeの実行時依存ではなく、VSIXには同梱されません。`Unknown`はライセンス不在ではなく、機械的なライセンス分類ができなかった結果です。Microsoftのツールを再配布する判断には使用しません。
