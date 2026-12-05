# 変更履歴

## 0.0.1 - 開発中

- TypeScript、pnpm、esbuild、ESLint、Prettier、Vitestの開発基盤を追加。
- ダークカラーテーマ「Zunda Dark」を追加。
- Extension Development Hostの起動設定と開発ドキュメントを追加。
- 主要11言語の配色確認用ファイルと検証手順、ローカルVSIX生成コマンドを追加。
- Explorer内のZunda Room、独自の仮スプライト、CSS待機アニメーション、Webviewのセキュリティと表示状態の管理を追加。
- Zunda RoomのWebview既定余白を解消し、仮スプライトを48×48pxの丸みのある4フレームに更新。
- ユーザー提供の64×64pxスプライトへ差し替え、manifestに従うCSS待機アニメーションをビルド時に生成。旧仮素材と二重の影を除去。
- Phase 3の5状態ステートマシン、編集・保存・診断・タスク・簡易アイドル検知を追加。
- 5種類のユーザー提供スプライトをmanifest駆動のCSSアニメーションで切り替え、開発用プレビューとWebviewの型付き状態通知を追加。
- Phase 4のローカルセリフ、発話制御、クリック交流、時間帯の背景、レアセリフ、控えめな休憩提案、開発プレビューを追加。INTERACTINGはHAPPYスプライトで代替。
- Zunda Roomの吹き出しを専用の上段へ移し、長いセリフや低いViewで上端が見切れる問題を修正。
