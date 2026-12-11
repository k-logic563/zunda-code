# v0.1.0 公開準備

確認日: 2026-12-11。公開操作は実施していません。以下は[VS Code公式の公開手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)に基づきます。公開前のリリース候補VSIXを生成します。

## 公開前チェックリスト

- [x] Publisher `k-lab`、拡張機能名 `zunda-code`、版 `0.1.0`、無料表示、アイコンをmanifestに設定。
- [x] MITを独自ソフトウェアに採用し、キャラクター画像と第三者権利を対象外と明記。
- [x] アイコン256×256 PNGとメイン画像2048×1152 PNGを確認。設定画面、状態別画像、GIFは初回公開の必須条件としない。
- [x] MIT著作権者表記 `Copyright (c) 2026 k-lab` を所有者が正式承認。
- [x] ユーザーは第三者イラスト・立ち絵を生成時に入力せず、第三者の公開スプライトを流用していないと確認。無料・非商用の二次創作として公開条件を整理。
- [x] 所有者が紹介画像を原寸で確認し、個人情報・業務情報・認証情報・権利未確認の第三者素材が写っていないと申告。画像生成には個人契約のChatGPT Plusを使用し、個人向け利用規約が適用されたと確認。
- [x] 実在するGit remoteを`repository`・`homepage`・`bugs`に反映し、`vsce`によるREADME画像・LICENSEリンクのHTTPS変換を確認。
- [x] 既存GitHubリポジトリはPublic。README画像・LICENSE・Issuesの公開リンクを確認する。
- [x] 旧メールを含む7コミットを書き換え、`main`へ反映。公開対象履歴のauthor・committerはnoreply。ローカル開発ディレクトリも新履歴へ移行済み。旧SHA・キャッシュ等の残存は別途扱う。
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

1. **公開前確認:** Git管理対象、未追跡ファイル、全Git履歴と著作者情報を確認します。ユーザー申告の制作経緯と無料・非商用の公開条件を維持します。承認済みのMIT著作権者表記を維持し、書き換え済み履歴の反映結果と旧SHAの残存リスクを確認してから差分を最終レビューします。
2. **GitHub公開:** 既存のPublicリポジトリの`main`には書き換え済み履歴が反映されています。未ログイン状態でリポジトリ、README画像、LICENSE、Issuesを確認します。
3. **Marketplace公開準備:** `pnpm package`を実行し、VSIX内のREADME画像・LICENSEリンクのHTTPS変換、収録物、正式Publisher版の主要機能を確認します。重大な未解決事項がないことを確認します。
4. **Marketplace公開:** [Publisher管理画面](https://marketplace.visualstudio.com/manage)へサインインし、`k-lab`を選び、`New extension`から`Visual Studio Code`を選択して最終VSIXをアップロードします。管理画面と掲載ページでID、版、無料表示、ライセンス、README、画像を確認します。[公式公開手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)の手動アップロード方式です。PATは作成しません。
5. **公開後:** Marketplace検索・新規インストールでZunda DarkとZunda Roomを確認し、README画像・LICENSE・GitHub Issuesの導線を確認します。公開したソースに一致する`v0.1.0`タグとGitHub Releaseを所有者が作成し、ロードマップを更新します。

不具合報告はGitHub Issuesで受け、軽微な修正は0.1.1以降、新機能は0.2.0以降の候補とします。キャラクター素材の権利に関する問い合わせと重大なセキュリティ問題は優先対応します。

## バージョンアップと公開停止

次版ではSemVer、CHANGELOG、権利、全テスト、VSIX収録物を再確認し、管理画面に新しいVSIXを手動アップロードします。重大な問題があれば所有者が「More Actions > Unpublish」で新規ダウンロードを停止します。公式文書によるとUnpublish後も既存参照や統計は残り得ます。「Remove」は不可逆で拡張機能名を再利用できないため、影響を確認してから判断します。公開停止操作も本作業では行いません。

## 公開前確認と残余リスク

- 管理画面でのPublisher権限、公開IDの登録可能性、Marketplace上の画像・リンク表示確認。
- 公開ソースと最終VSIXの内容・コミットSHAを照合する。
- 旧SHA・キャッシュ・fork・cloneに旧メールが残る可能性は継続して記録する。旧履歴を再pushしない。

## Gitメールアドレスの対策状況

[GitHub公式のメール設定手順](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address)に沿い、所有者が確認したnoreplyアドレスをリポジトリ単位の`user.email`に設定しています。グローバルGit設定は変更していません。旧履歴の7コミットのauthor・committerのメールのみを置換し、名前、日時、メッセージ、ツリーの同一性を検証しました。GitHubの公開対象履歴のauthor・committerはnoreplyで、公開参照は`main`のみです。タグと署名付きコミットはありません。開発ディレクトリは書き換え後の履歴へ移行済みです。旧ディレクトリとバックアップは非公開で保全します。バックアップの個人的な保存先は公開文書に記載しません。

旧コミットSHAやキャッシュがGitHubに残る可能性があり、[GitHub公式の履歴削除手順](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)に従い、必要に応じてSupportへ相談します。forkや第三者cloneに残るコピーはGitHubの参照更新だけでは消えません。画像素材の制作経緯に関する追加のユーザー確認と、無料・非商用の公開条件に基づく判断は`docs/asset-licenses.md`を参照してください。

## 開発用署名パッケージのライセンス

Phase 5のライセンス一覧で`Unknown`となった2件を、ロックファイルとインストール済みの`package.json`・`LICENSE.txt`で確認しました。

| パッケージ                       | 固定バージョン | 公式リポジトリ                                                              | 実際の条件                                                                   | 位置づけ                               |
| -------------------------------- | -------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------- |
| `@vscode/vsce-sign`              | 2.1.1          | [microsoft/node-vsce-sign](https://github.com/microsoft/node-vsce-sign)     | 同梱の`LICENSE.txt`はMicrosoft VSCE-SIGN Software License Terms。MITではない | `@vscode/vsce`から入る開発時の推移依存 |
| `@vscode/vsce-sign-darwin-arm64` | 2.0.8          | [microsoft/node-vscode-sign](https://github.com/microsoft/node-vscode-sign) | 同梱の`LICENSE.txt`は同じMicrosoft VSCE-SIGN Software License Terms          | macOS arm64用の開発時の任意依存        |

両パッケージのライセンスは、Visual Studio関連製品・サービスとともにアプリを開発・テストするための使用権を定め、ソフトウェア自体の共有・公開等を制限します。Zunda Codeの実行時依存ではなく、VSIXには同梱されません。`Unknown`はライセンス不在ではなく、機械的なライセンス分類ができなかった結果です。Microsoftのツールを再配布する判断には使用しません。
