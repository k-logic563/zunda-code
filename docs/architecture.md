# アーキテクチャ

## 現在（Phase 1・Phase 2）

- `themes/zunda-dark.json`: Workbench、TextMate、Semantic Tokenの色を定義する静的テーマ。Viewとは独立して利用できる。
- `package.json`: `contributes.themes`と`contributes.views.explorer`を登録する。VS Code 1.96ではView表示時の起動イベントが自動推論されるため、`activationEvents`は空配列のままとする。
- `src/extension.ts`: Extension Hostの起動時にZunda RoomのProviderを1回登録し、DisposableをExtensionContextへ登録する。起動時の通知や設定変更は行わない。
- `src/providers/zunda-room-provider.ts`: Webview ViewのHTML、CSP、ローカルリソース制限と表示状態を管理する。非表示時にHTMLを空にし、再表示時に生成し直す。
- `src/webview/style.css`: Webview既定のbody余白をリセットし、部屋の背景、床、スプライトを描画する。VS Codeのテーマ変数を使用し、Viewのサイズに応じて64pxまたは128pxで表示する。
- `src/webview/animation.mts`: スプライトのmanifestを検証し、再生順序と表示時間に従ったCSSアニメーションを生成する。
- `assets/sprites/zundamon/idle.png` と `manifest.json`: 64×64pxを横4フレームに並べた透過PNGと再生定義。影は素材内に含む。
- `scripts/build.mjs`: Extension Host用CommonJSとWebview用CSSを別々にビルドする。CSSビルド時にmanifestからアニメーションを生成し、manifestの変更もwatchする。

Webview内のJavaScript、メッセージ通信、タイマー、外部通信はありません。`retainContextWhenHidden`は無効です。テーマの選択だけではView用Providerは起動しません。

## 将来構想（未実装）

Phase 3以降でCore Layerの状態管理と開発イベント連携を追加します。セリフ、操作への反応、正式なキャラクター素材はさらに後のPhaseで扱います。
