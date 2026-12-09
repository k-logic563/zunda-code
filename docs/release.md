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
- [ ] GitHubをPublic化し、未ログイン状態でREADME画像・LICENSE・Issuesへアクセスできることを確認する。
- [ ] 全7コミットのauthor/committerにある個人メールアドレスを公開前に処理する。所有者は公開しない方針。ローカル・GitHub上とも未処理。
- [ ] `k-lab.zunda-code`の登録可能性とPublisher管理権限を管理画面で確認する。
- [x] ユーザーは正式Publisher版の主要機能と一部設定を確認。旧Beta版の併存により設定が見えない事象を把握。
- [ ] 全設定、CSPと実行時通信、性能、Windows・Linux・Remote環境を確認する（未確認の範囲は公開後の既知の制約として扱う）。
- [ ] 管理画面で画像、README、価格、ライセンス表示を確認してから公開判断を行う。

## Beta版からの移行

旧Beta版 `zunda-code-local.zunda-code` と正式Publisher版 `k-lab.zunda-code` は別の拡張機能です。旧版を先に無効化またはアンインストールし、正式版VSIXを「Install from VSIX...」でインストールしてください。両方を有効にするとZunda DarkとZunda Roomが重複する可能性があります。設定キーは変更していませんが、プロファイルや同期状況により適用状態を確認してください。既存のユーザー設定を自動削除・変更しません。

## README画像と公開用素材

`assets/marketplace/icon.png`は256×256 PNGで、公式の最低128×128 PNG要件を満たします。`assets/marketplace/zunda-dark.png`は2048×1152 PNGの実画面で、README上部に相対参照で掲載しています。[公式手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)に従い、実際のGit remote `k-logic563/zunda-code` を`repository`に設定しました。VSIX内で画像リンクが`https://github.com/k-logic563/zunda-code/raw/HEAD/assets/marketplace/zunda-dark.png`、LICENSEリンクが`https://github.com/k-logic563/zunda-code/blob/HEAD/LICENSE`へ変換されたことを確認しました。GitHubがPrivateの間は外部からの取得とMarketplace表示は未確認です。Public化後に未ログインで再確認します。

追加のZunda Room、状態別、設定画面、GIFは将来の任意素材です。アイコンと既存画像は加工しません。

`private: true`はnpmへの誤公開を防ぐ設定であり、Marketplaceへの公開を止める仕組みではありません。VSIXの`extension.vsixmanifest`には`GalleryFlags`が`Public`と記録されます。公開前の権利確認と管理画面操作は別に必要です。

## 公開手順（所有者が実施）

1. **公開前確認:** Git管理対象、未追跡ファイル、全Git履歴と著作者情報を確認します。画像生成時の入力・参照素材とキャラクター素材のGitHub公開・Marketplace同梱権限を確認します。承認済みのMIT著作権者表記を維持し、履歴メールアドレスの処理方針を決めてから差分を最終レビューします。
2. **GitHub公開:** 所有者がコミット・プッシュし、既存の`k-logic563/zunda-code`をPublicにします。未ログイン状態でリポジトリ、README画像、LICENSE、Issuesの表示を確認します。今回の作業では実施しません。
3. **Marketplace公開準備:** Public化後に`pnpm package`を再実行し、VSIX内のREADME画像・LICENSEリンクのHTTPS変換、収録物、正式Publisher版の主要機能を確認します。重大な未解決事項がないことを確認します。
4. **Marketplace公開:** [Publisher管理画面](https://marketplace.visualstudio.com/manage)へサインインし、`k-lab`を選び、`New extension`から`Visual Studio Code`を選択して最終VSIXをアップロードします。管理画面と掲載ページでID、版、無料表示、ライセンス、README、画像を確認します。[公式公開手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)の手動アップロード方式です。PATは作成しません。
5. **公開後:** Marketplace検索・新規インストールでZunda DarkとZunda Roomを確認し、README画像・LICENSE・GitHub Issuesの導線を確認します。公開したソースに一致する`v0.1.0`タグとGitHub Releaseを所有者が作成し、ロードマップを更新します。

不具合報告はGitHub Issuesで受け、軽微な修正は0.1.1以降、新機能は0.2.0以降の候補とします。キャラクター素材の権利に関する問い合わせと重大なセキュリティ問題は優先対応します。

## バージョンアップと公開停止

次版ではSemVer、CHANGELOG、権利、全テスト、VSIX収録物を再確認し、管理画面に新しいVSIXを手動アップロードします。重大な問題があれば所有者が「More Actions > Unpublish」で新規ダウンロードを停止します。公式文書によるとUnpublish後も既存参照や統計は残り得ます。「Remove」は不可逆で拡張機能名を再利用できないため、影響を確認してから判断します。公開停止操作も本作業では行いません。

## 公開を妨げる残課題

- 画像生成時の入力・参照素材と第三者権利、キャラクター素材・アイコン・紹介画像のGitHub公開およびMarketplace配布権限。
- Git履歴にある個人メールアドレスの公開防止。所有者は非公開を希望しており、履歴処理は未実施。
- Public化後のREADME画像・LICENSE参照の未ログイン確認と、公開後のMarketplace表示確認。

## Gitメールアドレスの公開前対策

[GitHub公式のメール設定手順](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address)に従い、所有者が[GitHubのEmails設定](https://github.com/settings/emails)で自分のnoreplyアドレスを確認し、メールの非公開と個人メールを露出するコマンドラインpushのブロックを検討します。確認した正確なアドレスを、このリポジトリ内でのみ `git config user.email "確認したnoreplyアドレス"` と設定します。必要なら `git config user.name` もこのリポジトリだけで設定します。グローバル設定は変更しません。設定変更は既存コミットのメールを変えません。

| 方法                                                        | 利点                                                                                                          | 不利な点と履歴への影響                                                                                                                                                                                        | バックアップ・復旧                                                                                                                              |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| A. `git-filter-repo`等でauthor・committerを置換             | 7コミットの順序や変更履歴を維持し、既存リポジトリURLを使える                                                  | 全対象コミットと子孫のSHAが変わる。全ブランチ・タグ、署名、既存のPR差分・コメント、他のclone、リモート参照への影響を調査し、通常は協調した強制pushが必要。旧SHAやPR参照・キャッシュ・forkにはメールが残り得る | 作業前にmirror clone等で全参照を退避し、公開しない場所に保管。失敗時は退避したcloneから復元し、リモートを変更した場合は参照ごと復旧計画を立てる |
| B. 現在のファイルから履歴のない新しい公開用リポジトリを作る | 新しい公開リポジトリに旧コミットを持ち込まず、過去メールの露出を避けやすい。初回公開前で履歴が7件のため現実的 | 既存の履歴・SHA・ブランチ・タグ・PRを引き継がない。公開URLが変わり、`repository`、README画像、Issues、VSIXのリンクを更新する必要がある。既存PrivateリポジトリをPublic化してはいけない                         | 元のPrivateリポジトリと全参照を非公開で保持。新リポジトリを公開する前なら作り直せる。公開後は取り消しても取得済みコピーを消せない               |

本件は**Bを推奨**します。初回公開前で旧履歴を公開する必要がなく、個人メールを公開しない目的に合います。ただし既存の`k-logic563/zunda-code`をPublic化する方針やURLを維持したい場合はAを選び、リモート参照・PR・キャッシュを別途処理する必要があります。どちらも未実施です。GitHub上のPR・追加参照・キャッシュは未確認で、ローカル履歴の書き換えだけでは消えません。[GitHub公式の履歴削除手順](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)によると、旧SHA、PR、fork、cloneに残る可能性があり、必要に応じてGitHub Supportへの相談が必要です。

## 開発用署名パッケージのライセンス

Phase 5のライセンス一覧で`Unknown`となった2件を、ロックファイルとインストール済みの`package.json`・`LICENSE.txt`で確認しました。

| パッケージ                       | 固定バージョン | 公式リポジトリ                                                              | 実際の条件                                                                   | 位置づけ                               |
| -------------------------------- | -------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------- |
| `@vscode/vsce-sign`              | 2.1.1          | [microsoft/node-vsce-sign](https://github.com/microsoft/node-vsce-sign)     | 同梱の`LICENSE.txt`はMicrosoft VSCE-SIGN Software License Terms。MITではない | `@vscode/vsce`から入る開発時の推移依存 |
| `@vscode/vsce-sign-darwin-arm64` | 2.0.8          | [microsoft/node-vscode-sign](https://github.com/microsoft/node-vscode-sign) | 同梱の`LICENSE.txt`は同じMicrosoft VSCE-SIGN Software License Terms          | macOS arm64用の開発時の任意依存        |

両パッケージのライセンスは、Visual Studio関連製品・サービスとともにアプリを開発・テストするための使用権を定め、ソフトウェア自体の共有・公開等を制限します。Zunda Codeの実行時依存ではなく、VSIXには同梱されません。`Unknown`はライセンス不在ではなく、機械的なライセンス分類ができなかった結果です。Microsoftのツールを再配布する判断には使用しません。
