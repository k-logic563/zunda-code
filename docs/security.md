# セキュリティ確認

実行時コードとビルド成果物を静的確認しました。Zunda Codeの実行時には外部通信、テレメトリー、ソースコード・ファイル名・Diagnostic本文・ターミナル出力の保存や送信、任意コマンド実行を追加していません。編集判定ではアクティブ文書との一時的な参照比較と変更件数のみ、診断ではエラー件数のみを使います。開発用ビルドとVSIX生成の `scripts/build.mjs` と `@vscode/vsce` は拡張機能の実行時処理ではありません。

WebviewのCSPは `default-src 'none'`、`connect-src 'none'`、`object-src 'none'`、`base-uri 'none'`、`form-action 'none'` を維持します。ローカルのCSS・画像とnonce付きスクリプトのみ許可し、`localResourceRoots` はビルド済みWebviewとスプライトに限定します。メッセージは実行時に型・値・キー数を検証し、セリフは `textContent` で描画します。設定値によってCSPを変更しません。

設定は `application` scopeで、ワークスペース設定による変更を許可しません。Restricted Modeではワークスペースの内容を読み取らず、任意コードを実行しない構成として `untrustedWorkspaces.supported: true` を宣言しました。Restricted ModeでのGUI実機確認は未実施です。

`package.json` の直接の実行時依存は0件です。以前の`pnpm audit --json`の集計は`dependencies: 1`（ルートパッケージを含む）、`devDependencies: 312`、`optionalDependencies: 92`、合計329件で、報告された脆弱性は0件でした。これは監査データベースの範囲内の結果であり、安全性の完全な保証ではありません。依存ライセンス一覧は`pnpm licenses list --json`で取得できます。開発用`@vscode/vsce-sign`とそのmacOS用バイナリの2件は機械的には`Unknown`でしたが、同梱のMicrosoft独自条件を確認済みです。VSIXには同梱されません。ソースコードとキャラクター素材の利用条件は別管理です。

## v0.1.0の静的確認と残存する未検証事項

実行時ソースとビルド成果物を再走査し、VSIXの収録ファイルを列挙して確認しました。静的確認は実際のネットワーク通信の不存在を証明しないため、実機のWebview開発者ツールでの確認は残っています。素材の公開条件と、開発用署名パッケージの利用条件は `docs/asset-licenses.md` と `docs/release.md` を参照してください。

正式Publisher版の静的レビューでも、実行時の通信、テレメトリー、コード・入力内容・認証情報の収集、任意シェル実行をソースとビルド成果物の双方で点検しました。静的走査で見つからないことと、実機のNetwork・CSP・CPU・メモリで観測されないことは別の証拠です。ユーザーは公開後の主要機能に問題がないと報告しましたが、これらの実行時観測は未取得です。`docs/testing.md`に確認手順があります。

2026-12-09の再確認では`pnpm install --frozen-lockfile`が成功し、`pnpm audit`は既知の脆弱性0件を報告しました。直接の実行時依存は0件です。署名用の`@vscode/vsce-sign` 2.1.1とmacOS用2.0.8は開発時依存で、Microsoft独自条件の`LICENSE.txt`を確認済みです。20ファイルのVSIXには`node_modules`と署名パッケージを含みません。これらは監査範囲内の静的結果であり、実機の通信・CSP・リソース消費は未検証です。

公開履歴のプライバシー再確認では、所有者が確認したGitHub noreplyアドレスがリポジトリ単位の`user.email`に有効であることを確認しました。旧履歴の7コミットにあった個人メールは独立したローカルコピーで置換され、書き換え後の履歴がGitHubの`main`に反映されました。公開対象履歴のauthor・committerはnoreplyです。履歴移行時点でGitHubの公開参照は`main`のみで、ローカルで検証した書き換え後の最新SHAと一致しました。現在は`v0.1.0`タグも公開コミットを参照します。開発ディレクトリは新履歴のクリーンなcloneへ移行済みです。旧ディレクトリは非公開バックアップとして保全します。GitHub上の旧SHA、キャッシュ、fork、第三者cloneに旧メールが残る可能性があり、完全な削除は確認できません。バックアップの個人的な保存先は公開文書に記載しません。画像素材の制作経緯と公開条件は`docs/asset-licenses.md`に整理しています。

履歴移行時点にGitHub APIで確認できたリモート参照は`main`のみで、Pull Requestは0件でした。参照・PRの確認は取得時点の結果であり、将来の変更やGitHub内部キャッシュの不存在を示しません。`.gitignore`に`.env`、ログ、鍵ファイルの除外を追加済みです。VSIXに開発依存や個人パスは含まれません。

過去の環境ではオンラインの`pnpm audit`がネットワーク接続待ちで完了せず、`pnpm audit --offline`はローカル監査情報に基づき「No known vulnerabilities found」と報告しました。今回の`pnpm audit`も「No known vulnerabilities found」で終了しました。監査情報の範囲を超えた安全性は保証しません。正式Publisher版の主要機能と一部設定はユーザーが確認していますが、実行時Network・CSP違反・CPU・メモリは未確認です。
