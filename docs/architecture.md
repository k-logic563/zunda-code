# アーキテクチャ

## 現在（Phase 1〜3）

- `themes/zunda-dark.json` は静的テーマで、Zunda Roomの起動を必要としません。
- `src/extension.ts` はView Providerを登録します。開発モードのみプレビューコマンドを登録します。Viewは自動で開きません。
- `src/providers/zunda-room-provider.ts` はWebview、CSP、可視状態、ready同期、連番付き状態通知を管理します。隠れたViewのHTMLと状態を破棄します。
- `src/core/state-machine.ts` は基本状態（IDLE、WORKING、SLEEPING）と一時反応（HAPPY、ERROR）を分離します。優先順位はERROR、HAPPY、基本状態です。古い反応はキューに貯めません。
- `src/core/idle-detector.ts` は10分の単発タイマーを管理します。`src/core/vscode-events.ts` はView可視中だけ公式APIを購読し、非表示時に全購読とタイマーを破棄します。
- `src/core/events.ts` は保存と診断のクールダウン、タスク終了コードの判定を純粋なロジックに分離します。
- `src/shared/messages.ts` は双方向メッセージを実行時に検証します。Hostからは状態名と連番のみ、Webviewからは`ready`のみです。
- `src/webview/main.ts` は受信状態に応じて画像とCSSアニメーションを切り替えます。画像を一度だけ先読みし、読み込み失敗時はIDLEへ戻します。IDLEも失敗した場合は画像を隠します。
- `src/webview/animation.mts` はmanifestを検証し、各状態のCSSキーフレームを生成します。`scripts/build.mjs` はHost、CSS、Webviewスクリプトを別ビルドします。

```mermaid
stateDiagram-v2
  [*] --> IDLE
  IDLE --> WORKING: 編集
  WORKING --> IDLE: 最終編集から3秒
  IDLE --> SLEEPING: 最終対象イベントから10分
  WORKING --> SLEEPING: 最終対象イベントから10分
  SLEEPING --> IDLE: 選択・切替・フォーカス復帰など
  SLEEPING --> WORKING: 編集
  IDLE --> HAPPY: 保存・タスク成功
  WORKING --> HAPPY: 保存・タスク成功
  IDLE --> ERROR: 新規エラー・タスク失敗
  WORKING --> ERROR: 新規エラー・タスク失敗
  HAPPY --> ERROR: 新規エラー・タスク失敗
  HAPPY --> IDLE: 終了時の基本状態
  ERROR --> IDLE: 終了時の基本状態
```

反応終了時は図中のIDLE固定ではなく、その時点の基本状態へ戻ります。上図の戻り先は代表例です。

## イベントと制約

- 編集: アクティブ文書の`contentChanges.length`が正のときだけWORKING。変更テキストは読みません。編集イベントは直接入力以外でも発生します。
- 保存: アクティブ文書の保存でHAPPYを1.5秒表示。5秒のクールダウンを設け、自動保存の過剰反応を抑えます。保存をビルド成功とは扱いません。
- 診断: アクティブ文書のError件数のみ比較。初回とエディター切替時は基準値です。350msのdebounceと5秒のクールダウンを使います。同数のエラーの入れ替わりは検知しません。
- タスク: VS Code Taskの`exitCode`が0ならHAPPY、他の数値ならERRORを3秒表示。`undefined`は無視します。通常ターミナルのコマンドは対象外です。
- アイドル: 選択変更、エディター切替、フォーカス復帰、編集、保存、タスク結果から10分後にSLEEPING。OS全体やVS Codeの全操作は監視しません。View非表示中の操作履歴は保持しません。

## スプライトと通信

`assets/sprites/zundamon/manifest.json` は既存形式を維持しました。共通の`frameWidth`、`frameHeight`、`columns`、`rows`と、`animations.<state>`の`src`、`loop`、`frames[].index`、`frames[].durationMs`を使用します。5画像は256×64px、4列、1フレーム64×64pxです。通常128×128px、狭いViewでは64×64pxで描画します。影は素材内のみです。SLEEPINGはmanifestの1→2→3→2をループし、入眠フレーム0を繰り返しません。HAPPY/ERRORは1回再生後、状態管理の終了通知まで最終フレームを維持します。`prefers-reduced-motion`時は各状態の静止フレームです。

Webviewは`default-src 'none'`、ローカル画像・CSS、nonce付きローカルスクリプトのみ許可します。外部通信、`unsafe-inline`、`unsafe-eval`、コマンドURIを許可しません。ファイル名、パス、コード、診断本文はメッセージへ含めません。

## 今後（未実装）

セリフ、クリック反応、設定、追加テーマ、公開準備は後のPhaseで扱います。Phase 3のGUIでの表示・通信確認は未実施です。
