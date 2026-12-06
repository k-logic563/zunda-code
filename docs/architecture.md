# アーキテクチャ

## 現在（Phase 1〜5）

`src/config/settings.ts` が設定の初期値・正規化・影響判定を一元管理します。設定は `application` scopeで、Extension Hostの設定変更イベントで更新します。Viewの表示は `config.zundaCode.character.enabled` のwhen clauseに従い、Providerも非表示時・無効時に購読とタイマーを停止します。発話頻度・睡眠時間・休憩間隔は各Controllerへ渡し、Webviewには表示に必要なアニメーション可否、操作可否、希望スプライトサイズだけを送信します。サイズはCSSのコンテナ相対単位でViewの幅・高さに制限されます。設定でセキュリティ制限は変更されません。

- `themes/zunda-dark.json` は静的テーマで、Zunda Roomの起動を必要としません。
- `src/extension.ts` はView Provider、ユーザー向けコマンド、設定変更購読を登録します。開発モードのみプレビューコマンドを登録します。Viewは自動で開きません。
- `src/providers/zunda-room-provider.ts` はWebview、CSP、可視状態、ready同期、連番付き状態通知を管理します。隠れたViewのHTMLと状態を破棄します。
- `src/core/state-machine.ts` は基本状態（IDLE、WORKING、SLEEPING）と一時反応（HAPPY、ERROR、INTERACTING）を分離します。優先順位はERROR、HAPPY、INTERACTING、基本状態です。古い反応はキューに貯めません。
- `src/core/idle-detector.ts` は設定可能な単発タイマーを管理します。初期値は10分で、0なら停止します。`src/core/vscode-events.ts` はView可視中だけ必要な公式APIを購読し、非表示時に全購読とタイマーを破棄します。
- `src/core/events.ts` は保存と診断のクールダウン、タスク終了コードの判定を純粋なロジックに分離します。
- `src/shared/messages.ts` は双方向メッセージを実行時に検証します。Hostからは状態・セリフ・時間帯・表示設定と連番、Webviewからは`ready`と`characterClicked`のみです。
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

`assets/sprites/zundamon/manifest.json` は既存形式を維持しました。共通の`frameWidth`、`frameHeight`、`columns`、`rows`と、`animations.<state>`の`src`、`loop`、`frames[].index`、`frames[].durationMs`を使用します。5画像は256×64px、4列、1フレーム64×64pxです。最大128×128pxで描画し、小さいViewでは縦横の空きに合わせて縮小します。影は素材内のみです。SLEEPINGはmanifestの1→2→3→2をループし、入眠フレーム0を繰り返しません。HAPPY/ERRORは1回再生後、状態管理の終了通知まで最終フレームを維持します。`prefers-reduced-motion`時は各状態の静止フレームです。

Webviewは`default-src 'none'`、ローカル画像・CSS、nonce付きローカルスクリプトのみ許可します。外部通信、`unsafe-inline`、`unsafe-eval`、コマンドURIを許可しません。ファイル名、パス、コード、診断本文はメッセージへ含めません。

## Phase 4の発話と時間帯

- `assets/dialogues/ja.json`にローカルのセリフを置き、`src/core/dialogue.ts`が直近3件を避けて選びます。未知のカテゴリーはIDLE、空のカテゴリーは非表示です。保存とタスク成功は別カテゴリーです。
- `src/core/dialogue-controller.ts`は吹き出しの4秒表示、通常の60〜120秒／90〜180秒間隔、15秒の通常発話間隔、保存30秒・クリック1.5秒のクールダウンを管理します。ERROR > HAPPY_SUCCESS > INTERACTING・WAKE_UP > HAPPY_SAVE > 挨拶 > BREAK > 通常・RAREの優先順で、待ち行列は持ちません。RAREはIDLE・WORKINGの通常発話時に3%、発生後15分は抑制します。
- `src/core/break-reminder.ts`はView表示中の対象イベントを使い、5分以上の空白で作業セッションをリセットします。30分継続後の候補を吹き出しだけで示し、再提案は30分以上空けます。履歴は保存しません。
- `src/core/time-of-day.ts`はExtension Hostのローカル時刻で05〜10時を朝、11〜16時を昼、17〜19時を夕方、20〜04時を夜とします。次の境界だけにタイマーを置き、View非表示時は停止します。Remote SSHではHostと端末のタイムゾーンが異なる場合があります。
- 初回のWebview `ready`でセッション中一度だけ挨拶します。再表示時はIDLEから再開し、古いセリフを復元しません。INTERACTING専用画像は未制作のためHAPPY画像を一時利用します。
- Webviewの吹き出しは`textContent`で描画します。部屋の高さを発話領域40%、キャラクター領域60%に分け、床は背面の描画レイヤーに置きます。吹き出しは上端に4〜8pxの余白を保って下寄せにし、文字はViewの縦横に応じて10〜13px、内部余白としっぽも連動させます。スプライトの一辺は`min(128px, View高さの54%, View幅−12px)`で決め、キャラクター領域の下端を足元の基準とします。高さまたは幅が88px以下では吹き出しを一時的に隠し、キャラクター領域を全高にします。セリフの折り返しやフェードでキャラクターの位置が動かず、収まらないセリフは吹き出し内だけでスクロールできます。キャラクターはEnter／Spaceでも操作できるボタンです。時間帯で壁の色だけを控えめに変え、スプライトやVS Code全体のテーマは変更しません。

```mermaid
stateDiagram-v2
  [*] --> IDLE
  IDLE --> INTERACTING: クリック
  SLEEPING --> INTERACTING: クリック・起床
  INTERACTING --> IDLE: 2秒後の基本状態
  WORKING --> HAPPY: 保存・タスク成功
  WORKING --> ERROR: 新規エラー・タスク失敗
  INTERACTING --> HAPPY: 成功
  INTERACTING --> ERROR: エラー
  HAPPY --> ERROR: エラー優先
```

## 今後（未実装）

詳細設定、INTERACTING専用スプライト、追加テーマ、公開準備は後のPhaseで扱います。Phase 3・4のGUIでの表示・通信確認は未実施です。
