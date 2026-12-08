# Phase 5 セキュリティ確認

実行時コードとビルド成果物を静的確認しました。Zunda Codeの実行時には外部通信、テレメトリー、ソースコード・ファイル名・Diagnostic本文・ターミナル出力の保存や送信、任意コマンド実行を追加していません。編集判定ではアクティブ文書との一時的な参照比較と変更件数のみ、診断ではエラー件数のみを使います。開発用ビルドとVSIX生成の `scripts/build.mjs` と `@vscode/vsce` は拡張機能の実行時処理ではありません。

WebviewのCSPは `default-src 'none'`、`connect-src 'none'`、`object-src 'none'`、`base-uri 'none'`、`form-action 'none'` を維持します。ローカルのCSS・画像とnonce付きスクリプトのみ許可し、`localResourceRoots` はビルド済みWebviewとスプライトに限定します。メッセージは実行時に型・値・キー数を検証し、セリフは `textContent` で描画します。設定値によってCSPを変更しません。

設定は `application` scopeで、ワークスペース設定による変更を許可しません。Restricted Modeではワークスペースの内容を読み取らず、任意コードを実行しない構成として `untrustedWorkspaces.supported: true` を宣言しました。Restricted ModeでのGUI実機確認は未実施です。

`package.json` の直接の実行時依存は0件です。`pnpm audit --json` の集計は `dependencies: 1`（ルートパッケージを含む）、`devDependencies: 312`、`optionalDependencies: 92`、合計329件で、報告された脆弱性は0件でした。これは監査データベースの範囲内の結果であり、安全性の完全な保証ではありません。依存ライセンス一覧は `pnpm licenses list --json` で取得できます。結果のうち開発用 `@vscode/vsce-sign` とそのmacOS用バイナリの2件は `Unknown` と表示されたため、公開前にライセンスを個別確認します。ソースコードとキャラクター素材の利用条件は別管理です。素材の第三者配布条件は未確認です。

## Phase 6の公開前再確認

実行時ソースとビルド成果物を再走査し、VSIXの収録ファイルを列挙して確認します。静的確認は実際のネットワーク通信の不存在を証明しないため、実機のWebview開発者ツールで再確認します。素材の公開権利と、開発用署名パッケージの利用条件は `docs/asset-licenses.md` と `docs/release.md` を参照してください。
