# リリース記録と手順

## v0.1.0 正式リリース

2026-12-12に[GitHub Release v0.1.0](https://github.com/k-logic563/zunda-code/releases/tag/v0.1.0)が公開されました。[Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=k-lab.zunda-code)への公開と、公開後の主要機能に問題がなかったことは所有者からの報告です。Marketplace掲載ページは本作業の環境から直接取得できず、独立には確認できていません。

| 項目                  | 記録                                                                                                                  |
| --------------------- | --------------------------------------------------------------------------------------------------------------------- |
| ID / 版               | `k-lab.zunda-code` / `0.1.0`                                                                                          |
| タグ / 公開時コミット | [`v0.1.0`](https://github.com/k-logic563/zunda-code/releases/tag/v0.1.0) / `a96ad6683ca47af434881ca4983f09760b3c7a36` |
| VSIX                  | `zunda-code-0.1.0.vsix`、740,791 bytes、SHA-256 `4be87bec9e2c7be022021b4e60322e99b94fb5ddb168e6d479e67bf5fc5ff800`    |
| 検証                  | GitHub APIでRelease公開、タグの参照先、添付assetのサイズとSHA-256を確認。ローカルVSIXのサイズとSHA-256も一致。        |

公開前の最終検証では`pnpm install --frozen-lockfile`、lint、typecheck、36件のtest、build、format:check、audit、package、`git diff --check`が成功しました。配布物の静的検査で必要なビルド成果物・テーマ・素材・権利情報の収録と、開発用依存や認証情報の非同梱を確認しました。これは実行時の通信や性能を保証するものではありません。ユーザーは正式Publisher版の主要機能と一部設定、公開後の基本動作を確認しました。全設定、CSP違反・実行時通信、CPU・メモリ、Windows・Linux・Remote環境などは未検証です。

機能実装と公開工程は完了し、プロジェクトはMaintenance運用に移行します。初期開発全体の形式上の完了判定は、Phase 5の性能・リソースリーク確認まで保留します。不具合と改善要望は[GitHub Issues](https://github.com/k-logic563/zunda-code/issues)で管理します。重大な不具合や脆弱性は必要に応じて修正し、新機能は別途計画・承認します。次期版の開発は開始していません。

## Beta版からの移行

旧Beta版 `zunda-code-local.zunda-code` と正式Publisher版 `k-lab.zunda-code` は別の拡張機能です。旧版を先に無効化またはアンインストールし、正式版VSIXを「Install from VSIX...」でインストールしてください。両方を有効にするとZunda DarkとZunda Roomが重複する可能性があります。設定キーは変更していませんが、プロファイルや同期状況により適用状態を確認してください。既存のユーザー設定を自動削除・変更しません。

## README画像と公開用素材

`assets/marketplace/icon.png`は256×256 PNGで、公式の最低128×128 PNG要件を満たします。`assets/marketplace/zunda-dark.png`は2048×1152 PNGの実画面で、README上部に相対参照で掲載しています。[公式手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)に従い、実際のGit remote `k-logic563/zunda-code` を`repository`に設定しました。VSIX内で画像リンクが`https://github.com/k-logic563/zunda-code/raw/HEAD/assets/marketplace/zunda-dark.png`、LICENSEリンクが`https://github.com/k-logic563/zunda-code/blob/HEAD/LICENSE`へ変換されたことを確認しました。Marketplace上の表示は本作業環境から独立に確認できていません。

追加のZunda Room、状態別、設定画面、GIFは将来の任意素材です。アイコンと既存画像は加工しません。

`private: true`はnpmへの誤公開を防ぐ設定であり、Marketplaceへの公開を止める仕組みではありません。VSIXの`extension.vsixmanifest`には`GalleryFlags`が`Public`と記録されます。素材の制作経緯と利用条件は`docs/asset-licenses.md`に記録しています。

## 今後のバージョンアップ手順（所有者が実施）

1. 変更内容、権利・ライセンス、Git管理対象と著作者情報を確認し、CHANGELOGと版を更新します。
2. `pnpm install --frozen-lockfile`、lint、typecheck、test、build、format:check、audit、packageを実行します。VSIXの収録物、README画像・LICENSEリンク、ハッシュを確認します。
3. 正式Publisher版を実機確認し、重大な未解決事項がないことを確認します。
4. [Publisher管理画面](https://marketplace.visualstudio.com/manage)で`k-lab`の拡張機能を選び、新版VSIXをアップロードします。管理画面と掲載ページでID、版、無料表示、ライセンス、README、画像を確認します。操作時は[VS Code公式公開手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)を参照します。
5. 公開したソースと一致するタグ・GitHub Releaseを作り、Marketplaceからの新規インストールとIssue導線を確認します。

不具合報告はGitHub Issuesで受け、軽微な修正は0.1.1以降、新機能は0.2.0以降の候補とします。キャラクター素材の権利に関する問い合わせと重大なセキュリティ問題は優先対応します。

## バージョンアップと公開停止

次版ではSemVer、CHANGELOG、権利、全テスト、VSIX収録物を再確認し、管理画面に新しいVSIXを手動アップロードします。重大な問題があれば所有者が「More Actions > Unpublish」で新規ダウンロードを停止します。公式文書によるとUnpublish後も既存参照や統計は残り得ます。「Remove」は不可逆で拡張機能名を再利用できないため、影響を確認してから判断します。公開停止操作も本作業では行いません。

## 残余リスク

- Marketplace上の画像・リンク表示は本環境から独立には確認できていません。
- 全設定、実行時通信・CSP、CPU・メモリ、他OS・Remote環境の実機検証は未実施です。
- 旧SHA・キャッシュ・fork・cloneに旧メールが残る可能性は継続して記録する。旧履歴を再pushしない。

## Gitメールアドレスの対策状況

[GitHub公式のメール設定手順](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address)に沿い、所有者が確認したnoreplyアドレスをリポジトリ単位の`user.email`に設定しています。グローバルGit設定は変更していません。旧履歴の7コミットのauthor・committerのメールのみを置換し、名前、日時、メッセージ、ツリーの同一性を検証しました。GitHubの公開対象履歴のauthor・committerはnoreplyで、履歴移行時点の公開参照は`main`のみで、署名付きコミットはありませんでした。現在は`v0.1.0`タグが公開コミットを参照します。開発ディレクトリは書き換え後の履歴へ移行済みです。旧ディレクトリとバックアップは非公開で保全します。バックアップの個人的な保存先は公開文書に記載しません。

旧コミットSHAやキャッシュがGitHubに残る可能性があり、[GitHub公式の履歴削除手順](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)に従い、必要に応じてSupportへ相談します。forkや第三者cloneに残るコピーはGitHubの参照更新だけでは消えません。画像素材の制作経緯と、無料・非商用の公開条件に基づく判断は`docs/asset-licenses.md`を参照してください。

## 開発用署名パッケージのライセンス

Phase 5のライセンス一覧で`Unknown`となった2件を、ロックファイルとインストール済みの`package.json`・`LICENSE.txt`で確認しました。

| パッケージ                       | 固定バージョン | 公式リポジトリ                                                              | 実際の条件                                                                   | 位置づけ                               |
| -------------------------------- | -------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------- |
| `@vscode/vsce-sign`              | 2.1.1          | [microsoft/node-vsce-sign](https://github.com/microsoft/node-vsce-sign)     | 同梱の`LICENSE.txt`はMicrosoft VSCE-SIGN Software License Terms。MITではない | `@vscode/vsce`から入る開発時の推移依存 |
| `@vscode/vsce-sign-darwin-arm64` | 2.0.8          | [microsoft/node-vscode-sign](https://github.com/microsoft/node-vscode-sign) | 同梱の`LICENSE.txt`は同じMicrosoft VSCE-SIGN Software License Terms          | macOS arm64用の開発時の任意依存        |

両パッケージのライセンスは、Visual Studio関連製品・サービスとともにアプリを開発・テストするための使用権を定め、ソフトウェア自体の共有・公開等を制限します。Zunda Codeの実行時依存ではなく、VSIXには同梱されません。`Unknown`はライセンス不在ではなく、機械的なライセンス分類ができなかった結果です。Microsoftのツールを再配布する判断には使用しません。
