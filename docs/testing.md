> Phase 6の公開前確認では `docs/release.md` のチェックリストも参照してください。

# Phase 1・Phase 2の検証

## Phase 5の設定・品質確認

`pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm format:check` を実行します。設定の初期値、不正値、発話頻度、Viewのwhen clauseは自動テスト対象です。`pnpm audit --json` と `pnpm licenses list --json` で依存関係を確認します。

F5でDevelopment Hostを起動し、VS Codeの設定で `Zunda Code` を検索します。CharacterをオフにしたらViewが隠れ、再オンでIDLEから復帰することを確認します。Animationオフで全状態が静止し、OSのReduced Motionも優先されることを確認します。Dialogue、Rare、Reactions、Interaction、Time of Day、Sleep (0と1分)、Break Reminderの各設定を切り替え、停止・再開を確認します。quiet/normal/chattyの発話間隔は実時間または開発者ツールで確認します。small/medium/large/autoはViewを狭く・低くして確認します。Zoomと高コントラストテーマ、キーボードのフォーカス表示も確認します。Viewの折りたたみ・再表示と設定変更を繰り返し、Developer: Show Running ExtensionsとプロセスエクスプローラーでCPU・メモリを比較します。

`pnpm package` の後、`unzip -Z1 zunda-code-0.1.0.vsix` で配布ファイル一覧を確認し、VS Codeの「Install from VSIX...」で本人の環境へローカルインストールします。テーマ、View、設定の反映を確認し、開発プレビューが通常モードで実行できないことを確認します。Webview開発者ツールでCSP違反とZunda Code由来の外部通信を確認します。Restricted Mode、Remote SSH、Dev Containers、WSL、Windows、Linuxは未検証です。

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
2. 64×64px・横4フレームの新素材が十分なViewサイズでは128×128pxで表示され、約5秒周期でmanifestどおりに動くことを確認します。影は素材内の1つだけで、足元が跳ねないことを確認します。左端に黒い帯がなく、背景と床が左右の端まで届き、キャラクターが中央にあることも確認します。サイドバーを狭くするかViewを低くすると画像が連続的に縮小され、横スクロールが出ないことを確認します。
3. Viewを折りたたむと描画が停止し、再度開くと待機アニメーションが再開することを確認します。Viewの移動・非表示・再表示も試します。
4. Zunda Dark以外のライト・ダーク・ハイコントラストテーマで背景とキャラクターの見え方を確認します。OSの「視差効果を減らす」などのreduced-motion設定を有効にした場合、静止フレームになることを確認します。
5. 「Developer: Open Webview Developer Tools」でCSP違反、JavaScriptエラー、外部通信がないことを確認します。Zunda Darkが引き続き選択できることも確認します。

Webviewには状態切り替え用の最小限のJavaScriptがあります。ユニットテストはView登録、manifestの再生順序と時間、PNGの寸法、CSSの基本レイアウト、CSP、メッセージ形式、表示・非表示と破棄時の処理を確認します。GUIでの見え方と実際のCSP違反の有無は目視で確認してください。

## VSIXをローカルにインストールして確認

```bash
pnpm package
```

プロジェクト直下に `zunda-code-0.1.0.vsix` が生成されます。拡張機能ビューのメニューから「Install from VSIX...」を選び、このファイルを指定してください。インストール後は別のフォルダーを開き、テーマ一覧から「Zunda Dark」を選んでください。目視検証にはこのプロジェクトの `fixtures/theme-preview/` を開いても構いません。

`publisher` は正式IDの `k-lab` です。旧Beta版 `zunda-code-local.zunda-code` とは別の拡張機能として扱われます。`pnpm package` はVSIXを生成するだけで、Marketplaceへの公開は行いません。配布物には `fixtures/`、テスト、開発設定を含めません。生成したVSIXはGitの管理対象から除外しています。

`unzip -Z1 zunda-code-0.1.0.vsix` で配布内容を確認できます。Phase 3では `extension/dist/webview/style.css`、`main.js`、5種類のPNG、`manifest.json` が含まれ、旧仮素材が含まれないことを確認してください。

MITを独自ソフトウェアに適用し、キャラクター画像を対象外とします。リポジトリURLとREADME画像の公開HTTPS参照先は未設定です。現在のVSIXは相対画像参照を残すローカル検証用候補で、Marketplace公開前に画像URLと権利を確定して再生成します。`@vscode/vsce` の推移依存にある `minimatch` は、既知の脆弱性を避けるため修正版へ固定しています。公開準備時には正式な情報と依存関係を再確認します。

## Phase 3の目視検証

1. `pnpm build`後にF5でExtension Development Hostを起動し、ExplorerのZunda Roomを展開します。正式な5種の素材が使われ、背景・床・中央配置・影・ピクセル表示が維持されているか確認します。サイドバーを狭くしても黒い左余白や横スクロールが出ないか確認します。
2. コマンドパレットで「Zunda Code: Preview Character State」を実行し、IDLE、WORKING、HAPPY、ERROR、SLEEPINGを順に選びます。RESETで通常動作へ戻します。SLEEPINGは1→2→3→2のループ、HAPPY/ERRORは1回再生後の最終フレーム維持を確認します。
3. エディターを編集するとWORKING、編集を止めて3秒後にIDLE、保存で約1.5秒HAPPYになるか確認します。短時間に連続保存しても繰り返し過ぎないか確認します。
4. アクティブ文書で新しいエラーを1つ増やすとERROR、既存エラーに再反応しないことを確認します。エディターを切り替えた直後の既存エラーは基準値です。件数が同じまま入れ替わったエラーは検出対象外です。
5. VS Codeの「Tasks: Run Task」で成功するタスクと失敗するタスクを実行し、それぞれHAPPY/ERRORになるか確認します。通常のターミナルコマンドは対象外です。
6. Viewを開いたまま対象操作を10分止め、SLEEPINGを確認します。エディター切替や選択変更でIDLE、編集でWORKINGへ戻ることを確認します。Viewを折りたたみ再展開するとIDLEから始まることも確認します。
7. OSのreduced-motionを有効にして各状態が静止するか確認します。ライト/ダーク/ハイコントラストテーマでも見え方を確認します。
8. 「Developer: Open Webview Developer Tools」でCSP違反、JavaScriptエラー、外部通信がないか確認します。Zunda Darkも引き続き選択できるか確認します。

自動テストは状態遷移、クールダウン、manifest、PNG寸法、CSP、Webviewメッセージを検証します。実際の描画、VS Codeイベント、CSP違反の有無は上記のGUI確認が必要です。プレビューコマンドはDevelopment Host以外では実行できず、通常のVSIXではコマンドパレットに表示されません。

## Phase 3のVSIX確認

`pnpm package`でローカルVSIXを作成し、`unzip -Z1 zunda-code-0.1.0.vsix`で`extension/assets/sprites/zundamon/`の5 PNGと`manifest.json`、`extension/dist/webview/main.js`、`style.css`、テーマが入っていることを確認します。VS Codeの拡張機能ビューから「Install from VSIX...」を選び、ローカルの別のHostで表示とイベント連動を確認してください。公開・他者への配布条件は未確認です。Marketplaceへは公開しません。

## Phase 4の手動確認

1. F5でDevelopment Hostを起動し、ExplorerのZunda Roomを初めて開きます。現在の時間帯に応じた挨拶が吹き出しに現れ、約4秒で消えることを確認します。折りたたんで再表示しても挨拶は繰り返さないことを確認します。
2. キャラクターをクリックし、続いてTabキーでボタンへフォーカスしてEnterまたはSpaceキーでも反応することを確認します。連打でアニメーションが再起動しないこと、ERROR/HAPPY中は割り込まないことを確認します。
3. 開発用「Zunda Code: Preview Character State」で`State: INTERACTING`、`Dialogue: RARE`、`Dialogue: BREAK`、`Atmosphere: MORNING`などを選びます。各状態、全セリフカテゴリー、4時間帯の背景を確認できます。`RESET`で通常動作に戻します。10分や30分待つ必要はありません。
4. 編集・保存・VS Code Taskの成功・失敗・新規エラー時に対応するセリフが出て、数秒後に消えるか確認します。60〜120秒のIDLE発話、90〜180秒のWORKING発話、30分継続後の休憩提案は実時間で確認する場合のみ待ちます。プレビューは見た目の確認用です。
5. サイドバー幅変更、低いView、ライト／ダーク／ハイコントラストテーマ、OSのreduced-motion設定で吹き出し、背景、スプライト、フォーカス表示を確認します。黒い左余白、横スクロール、キャラクターの位置ずれ、CSP違反、外部通信、JavaScriptエラーがないことをWebview開発者ツールで確認します。
6. `pnpm package`で作ったVSIXをローカルのVS Codeへインストールし、`unzip -Z1 zunda-code-0.1.0.vsix`で`extension/assets/dialogues/ja.json`と5 PNG、manifest、Webview JS/CSSが入ることを確認します。通常のVSIXでは開発用プレビューコマンドが実行できないことも確認します。

自動テストではセリフ選択、優先度と表示時間、INTERACTING、時間境界、休憩判定、メッセージ検証を確認します。実際のアニメーション速度、背景の見え方、キーボード操作、WebviewのCSP動作はGUI確認が必要です。INTERACTING専用スプライトは未制作で、HAPPY素材を一時利用しています。

### 吹き出しのレイアウト確認

開発用プレビューで短い`Dialogue: SLEEPING`と長い`Dialogue: RARE`を表示し、2行以上に折り返しても上端・左右が切れないことを確認します。IDLE、WORKING、HAPPY、ERROR、SLEEPING、INTERACTINGの各状態で吹き出しを表示し、特にHAPPYのジャンプ中も吹き出しとキャラクターが重ならないことを確認します。サイドバーを狭め、Zunda Roomの高さを順に300px、240px、160px、100px、80px程度へ縮め、VS Codeのズーム倍率も変更してください。幅と高さを同時に縮めた場合も確認します。吹き出しはViewの高さ・幅に応じて文字や余白が縮み、キャラクターも段階的な半減なしに縮むことを確認します。高さまたは幅が88px以下では吹き出しが一時的に隠れ、キャラクターが優先されます。部屋全体に横・縦スクロールバーが出ず、フェードイン・フェードアウト中もキャラクターの座標が動かないことを確認します。

通常サイズでは128pxのキャラクターと13px前後の文字、コンパクト時は10〜11pxの文字を目安に確認します。長いセリフで吹き出し内だけにスクロールが出る場合は全文を読めること、吹き出しの上端に4〜8px程度の安全余白が残ることを確認します。床ラインと足元の位置も各サイズで確認してください。

## 正式Publisher版リリース候補の実機確認

旧Beta版を無効化またはアンインストールし、`k-lab.zunda-code` のVSIXを「Install from VSIX...」で導入します。Zunda Darkを選び、ExplorerのZunda Roomを開いてIDLE、編集時WORKING、保存時HAPPY、新規エラー時ERROR、無操作時SLEEPINGを確認します。セリフ、クリックとキーボード操作、12項目の設定、狭いViewでの文字とキャラクターのバランスを確認します。Viewを折りたたみ、再表示後の復帰を確認します。Webview開発者ツールでCSP違反、JavaScriptエラー、Zunda Code由来の外部通信を確認します。通常モードで開発用プレビューが実行できないことも確認します。CPU・メモリは「Developer: Show Running Extensions」とプロセスエクスプローラーで表示前後と繰り返し開閉後を比較します。Beta版の日常利用で問題が報告されていないことと、この候補版の結果を混同しません。GUI結果とMarketplace上のREADME画像表示は未検証です。
