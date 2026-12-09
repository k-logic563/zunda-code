# v0.1.0 公開準備

確認日: 2026-12-09。公開操作は実施していません。以下は[VS Code公式の公開手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)に基づきます。現在のVSIXは本人のローカル検証専用です。

## 公開前チェックリスト

- [x] Publisher `k-lab`、拡張機能名 `zunda-code`、版 `0.1.0`、無料表示、アイコンをmanifestに設定。
- [x] MITを独自ソフトウェアに採用し、キャラクター画像と第三者権利を対象外と明記。
- [x] アイコン256×256 PNGとメイン画像2048×1152 PNGを確認。設定画面、状態別画像、GIFは初回公開の必須条件としない。
- [x] MIT著作権者表記 `Copyright (c) 2026 k-lab` を所有者が正式承認。
- [ ] 生成時の入力・参照素材、第三者権利、Marketplaceへの画像同梱・世界向け無料配布権限を所有者が確認する。
- [ ] 紹介画像の原寸での写り込みを所有者が確認する。
- [x] 実在するGit remoteを`repository`・`homepage`・`bugs`に反映し、`vsce`によるREADME画像・LICENSEリンクのHTTPS変換を確認。
- [x] 既存GitHubリポジトリはPublic。README画像・LICENSE・Issuesの未ログイン表示は別途確認する。
- [ ] 旧メールを含む7コミットの書き換えをリモートに反映し、旧参照・キャッシュ等の残存を確認する。独立したローカルコピーでの書き換えと照合は完了。
- [ ] `k-lab.zunda-code`の登録可能性とPublisher管理権限を管理画面で確認する。
- [x] ユーザーは正式Publisher版の主要機能と一部設定を確認。旧Beta版の併存により設定が見えない事象を把握。
- [ ] 全設定、CSPと実行時通信、性能、Windows・Linux・Remote環境を確認する（未確認の範囲は公開後の既知の制約として扱う）。
- [ ] 管理画面で画像、README、価格、ライセンス表示を確認してから公開判断を行う。

## Beta版からの移行

旧Beta版 `zunda-code-local.zunda-code` と正式Publisher版 `k-lab.zunda-code` は別の拡張機能です。旧版を先に無効化またはアンインストールし、正式版VSIXを「Install from VSIX...」でインストールしてください。両方を有効にするとZunda DarkとZunda Roomが重複する可能性があります。設定キーは変更していませんが、プロファイルや同期状況により適用状態を確認してください。既存のユーザー設定を自動削除・変更しません。

## README画像と公開用素材

`assets/marketplace/icon.png`は256×256 PNGで、公式の最低128×128 PNG要件を満たします。`assets/marketplace/zunda-dark.png`は2048×1152 PNGの実画面で、README上部に相対参照で掲載しています。[公式手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)に従い、実際のGit remote `k-logic563/zunda-code` を`repository`に設定しました。VSIX内で画像リンクが`https://github.com/k-logic563/zunda-code/raw/HEAD/assets/marketplace/zunda-dark.png`、LICENSEリンクが`https://github.com/k-logic563/zunda-code/blob/HEAD/LICENSE`へ変換されたことを確認しました。GitHubはPublicですが、README画像とLICENSEリンクの未ログイン表示およびMarketplace表示は別途確認します。

追加のZunda Room、状態別、設定画面、GIFは将来の任意素材です。アイコンと既存画像は加工しません。

`private: true`はnpmへの誤公開を防ぐ設定であり、Marketplaceへの公開を止める仕組みではありません。VSIXの`extension.vsixmanifest`には`GalleryFlags`が`Public`と記録されます。公開前の権利確認と管理画面操作は別に必要です。

## 公開手順（所有者が実施）

1. **公開前確認:** Git管理対象、未追跡ファイル、全Git履歴と著作者情報を確認します。画像生成時の入力・参照素材とキャラクター素材のGitHub公開・Marketplace同梱権限を確認します。承認済みのMIT著作権者表記を維持し、書き換え済み履歴のリモート反映方法と残存リスクを確認してから差分を最終レビューします。
2. **GitHub公開:** 既存のPublicリポジトリに、承認後に書き換え済み履歴を反映します。未ログイン状態でリポジトリ、README画像、LICENSE、Issuesを確認します。今回の作業ではpushしません。
3. **Marketplace公開準備:** 履歴反映と画像素材の権利確認後に`pnpm package`を再実行し、VSIX内のREADME画像・LICENSEリンクのHTTPS変換、収録物、正式Publisher版の主要機能を確認します。重大な未解決事項がないことを確認します。
4. **Marketplace公開:** [Publisher管理画面](https://marketplace.visualstudio.com/manage)へサインインし、`k-lab`を選び、`New extension`から`Visual Studio Code`を選択して最終VSIXをアップロードします。管理画面と掲載ページでID、版、無料表示、ライセンス、README、画像を確認します。[公式公開手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)の手動アップロード方式です。PATは作成しません。
5. **公開後:** Marketplace検索・新規インストールでZunda DarkとZunda Roomを確認し、README画像・LICENSE・GitHub Issuesの導線を確認します。公開したソースに一致する`v0.1.0`タグとGitHub Releaseを所有者が作成し、ロードマップを更新します。

不具合報告はGitHub Issuesで受け、軽微な修正は0.1.1以降、新機能は0.2.0以降の候補とします。キャラクター素材の権利に関する問い合わせと重大なセキュリティ問題は優先対応します。

## バージョンアップと公開停止

次版ではSemVer、CHANGELOG、権利、全テスト、VSIX収録物を再確認し、管理画面に新しいVSIXを手動アップロードします。重大な問題があれば所有者が「More Actions > Unpublish」で新規ダウンロードを停止します。公式文書によるとUnpublish後も既存参照や統計は残り得ます。「Remove」は不可逆で拡張機能名を再利用できないため、影響を確認してから判断します。公開停止操作も本作業では行いません。

## 公開を妨げる残課題

- 画像生成時の入力・参照素材と第三者権利、キャラクター素材・アイコン・紹介画像のGitHub公開およびMarketplace配布権限。
- 書き換え済みの履歴をGitHubへ反映し、旧参照・キャッシュ・fork・cloneに残る個人メールの扱いを確認する。
- README画像・LICENSE参照の未ログイン確認と、公開後のMarketplace表示確認。

## Gitメールアドレスの対策状況

[GitHub公式のメール設定手順](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address)に沿い、所有者が確認したnoreplyアドレスがリポジトリ単位の`user.email`に設定されています。グローバルGit設定は変更していません。元の作業ディレクトリとGitHubの`main`は個人メールを含む旧履歴のままです。ローカルの独立コピーでは8コミット中7件のauthor・committerのメールだけを書き換え、コミットツリー、名前、日時、メッセージを照合しました。タグと署名付きコミットはありません。`git-filter-repo`は環境にないため、Git付属の`filter-branch`を独立コピーにのみ使用しました。バックアップと書き換え済みコピーは公開リポジトリ外に保管し、保存先は公開文書に含めません。

リモートの`main`を再確認し、予期しない更新があれば停止します。所有者による明示的な承認後、期待する旧SHAを指定した`--force-with-lease`で`main`のみ反映します。旧履歴を持つ元の作業ディレクトリからpushしません。GitHub上に旧SHAやキャッシュが残る可能性があり、[GitHub公式の履歴削除手順](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)に従い、必要に応じてSupportへ相談します。forkや第三者cloneに残るコピーはGitHub上の参照更新だけでは消えません。画像素材の公開・配布権限は引き続き未確認です。

## 開発用署名パッケージのライセンス

Phase 5のライセンス一覧で`Unknown`となった2件を、ロックファイルとインストール済みの`package.json`・`LICENSE.txt`で確認しました。

| パッケージ                       | 固定バージョン | 公式リポジトリ                                                              | 実際の条件                                                                   | 位置づけ                               |
| -------------------------------- | -------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------- |
| `@vscode/vsce-sign`              | 2.1.1          | [microsoft/node-vsce-sign](https://github.com/microsoft/node-vsce-sign)     | 同梱の`LICENSE.txt`はMicrosoft VSCE-SIGN Software License Terms。MITではない | `@vscode/vsce`から入る開発時の推移依存 |
| `@vscode/vsce-sign-darwin-arm64` | 2.0.8          | [microsoft/node-vscode-sign](https://github.com/microsoft/node-vscode-sign) | 同梱の`LICENSE.txt`は同じMicrosoft VSCE-SIGN Software License Terms          | macOS arm64用の開発時の任意依存        |

両パッケージのライセンスは、Visual Studio関連製品・サービスとともにアプリを開発・テストするための使用権を定め、ソフトウェア自体の共有・公開等を制限します。Zunda Codeの実行時依存ではなく、VSIXには同梱されません。`Unknown`はライセンス不在ではなく、機械的なライセンス分類ができなかった結果です。Microsoftのツールを再配布する判断には使用しません。
