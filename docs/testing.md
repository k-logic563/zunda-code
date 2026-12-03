# Phase 1・Phase 2の検証

この手順はZunda Darkの配色確認用です。`fixtures/theme-preview/` のファイルは実行やビルドを目的としません。

## 自動テスト

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm format:check
pnpm audit
```

`tests/theme.test.ts` はテーマJSONの読み込み、拡張機能への登録、必須キー、色値の形式、Semantic Highlighting、主要な文字色と背景色のコントラストを確認します。実際のVS Code画面の表示や各言語の文法解析は自動テストの対象外です。

## Extension Development Hostでの目視検証

1. このプロジェクトをVS Codeで開き、F5キーで「Run Zunda Code」を起動します。起動前に `pnpm build` が実行されます。
2. 起動したExtension Development Hostで「Preferences: Color Theme」を開き、「Zunda Dark」を選びます。テーマが自動適用されないことも確認します。
3. `fixtures/theme-preview/` を開き、TypeScript、JavaScript、PHP、HTML、CSS、Vue、JSON、Markdown、YAML、SQL、Shell Scriptの各ファイルを順に表示します。
4. 文字列、数値、キーワード、コメント、演算子、関数、クラス、型、変数、引数、プロパティの見分けやすさを確認します。検索・選択・カーソル行・エラーや警告の表示も確認します。
5. `sample.ts` と `sample.js` では「Developer: Inspect Editor Tokens and Scopes」でTextMateとSemantic Tokenの適用状態を確認します。Semantic Highlightingは対応言語サービスの解析後に現れます。
6. Explorer、タブ、ステータスバー、パネル、ターミナル、設定UI、検索結果、Quick Pick、通知などの背景・文字・選択状態を確認します。

Vue、PHP、YAML、SQLなどの配色は、利用中の言語拡張機能とその文法・Semantic Token対応状況によって変わります。必要な言語モードが表示されない場合は、VS Codeの言語モードを確認してください。検証用ファイルの実行は不要です。

## Zunda Roomの目視検証

1. Extension Development HostのExplorerに「Zunda Room」が表示されることを確認し、展開します。強制的な通知やエディター上のオーバーレイがないことも確認します。
2. 64×64px・横4フレームの新素材が通常は128×128pxで表示され、約5秒周期でmanifestどおりに動くことを確認します。影は素材内の1つだけで、足元が跳ねないことを確認します。左端に黒い帯がなく、背景と床が左右の端まで届き、キャラクターが中央にあることも確認します。サイドバーを狭くするかViewを低くすると64×64pxに切り替わり、画像がぼやけず、横スクロールが出ないことを確認します。
3. Viewを折りたたむと描画が停止し、再度開くと待機アニメーションが再開することを確認します。Viewの移動・非表示・再表示も試します。
4. Zunda Dark以外のライト・ダーク・ハイコントラストテーマで背景とキャラクターの見え方を確認します。OSの「視差効果を減らす」などのreduced-motion設定を有効にした場合、静止フレームになることを確認します。
5. 「Developer: Open Webview Developer Tools」でCSP違反、JavaScriptエラー、外部通信がないことを確認します。Zunda Darkが引き続き選択できることも確認します。

Webview内にはJavaScriptやメッセージ通信を置いていません。ユニットテストはView登録、manifestの再生順序と時間、PNGの寸法と足元位置、CSSの基本レイアウト、CSP、表示・非表示と破棄時の処理を確認します。GUIでの見え方と実際のCSP違反の有無は目視で確認してください。

## VSIXをローカルにインストールして確認

```bash
pnpm package
```

プロジェクト直下に `zunda-code-0.0.1.vsix` が生成されます。拡張機能ビューのメニューから「Install from VSIX...」を選び、このファイルを指定してください。インストール後は別のフォルダーを開き、テーマ一覧から「Zunda Dark」を選んでください。目視検証にはこのプロジェクトの `fixtures/theme-preview/` を開いても構いません。

`publisher` の `zunda-code-local` はローカル検証に必要な仮IDです。正式な公開IDではありません。`pnpm package` はVSIXを生成するだけで、Marketplaceへの公開は行いません。配布物には `fixtures/`、テスト、開発設定を含めません。生成したVSIXはGitの管理対象から除外しています。

`unzip -Z1 zunda-code-0.0.1.vsix` で配布内容を確認できます。Phase 2.5では `extension/dist/webview/style.css`、`extension/assets/sprites/zundamon/idle.png`、`extension/assets/sprites/zundamon/manifest.json` が含まれ、旧仮素材が含まれないことを確認してください。

ライセンスとリポジトリURLは未決定のため、パッケージ時はその確認を明示的に省略しています。`@vscode/vsce` の推移依存にある `minimatch` は、既知の脆弱性を避けるため修正版へ固定しています。公開準備時には正式な情報と依存関係を再確認します。
