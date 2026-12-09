# AGENTS.md

## 1. Project Overview

### プロジェクト名

Zunda Code

### キャッチコピー

ずんだもんと、ちょっと楽しい開発時間を。

### プロジェクト概要

Zunda Codeは、ずんだもんの世界観をモチーフにしたカラーテーマと、ドット絵のアニメーションキャラクターを組み合わせたVisual Studio Code拡張機能である。

開発者の日常的なコーディング環境に、小さな楽しさと癒やしを提供することを目的とする。

単なるカラーテーマやデスクトップペットではなく、配色・キャラクター・アニメーション・インタラクションを統一した開発環境を提供する。

本プロジェクトは非公式のファンプロジェクトとして開発する。

## 2. Core Concept

- ずんだもんの世界観を開発環境に取り入れる
- 日常的に使用できる実用的なカラーテーマ
- ドット絵によるレトロで親しみやすい表現
- 開発状況に応じた自然なリアクション
- コーディングを妨げない控えめな存在感
- 軽量かつセキュアな設計
- 完全ローカルで動作する拡張機能

便利だから使うだけではなく、好きだから使い続けられる開発環境を目指す。

## 3. Design Principles

### Minimal

不要な機能や装飾を追加しない。

操作性、視認性、余白、配色のバランスを重視する。

### Playful

実用性を損なわない範囲で遊び心を取り入れる。

キャラクターの動きや表情によって、日常の開発体験に変化を与える。

### Non-Intrusive

開発者の集中を妨げない。

- 強制的な通知を表示しない
- エディター領域を不必要に占有しない
- 音声を自動再生しない
- 過剰なアニメーションを避ける
- ユーザーが演出を無効化できるようにする

### Privacy First

プライバシーとセキュリティを最優先とする。

外部サービスやユーザー情報の収集に依存しない。

## 4. Technical Stack

| 項目 | 技術 |
|---|---|
| Language | TypeScript |
| Runtime | VS Code Extension Host |
| Package Manager | pnpm |
| Build | esbuild |
| Extension API | VS Code Extension API |
| Character View | Webview View API |
| UI | HTML / CSS / Vanilla TypeScript |
| Animation | CSS / Sprite Sheets |
| Theme | VS Code Color Theme JSON |
| Storage | VS Code ExtensionContext / Configuration |
| Unit Testing | Vitest |
| Integration Testing | @vscode/test-electron |
| Lint | ESLint |
| Formatter | Prettier |
| Distribution | VSIX / Visual Studio Marketplace |

### 技術選定方針

- React、VueなどのUIフレームワークは原則使用しない
- 外部依存パッケージを必要最小限にする
- VS Codeの公式APIを優先する
- 非公開APIや内部DOMへのアクセスを行わない
- データベースおよびバックエンドサーバーを使用しない
- 外部APIとの通信を行わない
- 拡張機能の互換性は実装時に公式ドキュメントを確認する

## 5. Architecture

Zunda Codeは以下のレイヤーで構成する。

### Theme Layer

VS Codeのカラーテーマを管理する。

拡張機能のキャラクター表示とは独立して利用可能とする。

### Extension Layer

VS Codeとの連携を担当する。

- 拡張機能の初期化
- コマンドの登録
- Webview Viewの登録
- イベント購読
- 設定の読み込み
- リソースの破棄

### Core Layer

キャラクターの状態とリアクションを管理する。

可能な限りVS Code APIに依存しない純粋なロジックとして実装する。

- 状態管理
- 状態遷移
- イベント判定
- アイドル判定
- セリフの選択
- リアクションの優先順位

### Presentation Layer

Webview内の描画とインタラクションを担当する。

- キャラクターの表示
- アニメーション
- セリフの表示
- 背景の描画
- クリックイベント
- 表示状態の管理

### Asset Layer

静的素材を管理する。

- キャラクタースプライト
- 背景画像
- アイコン
- ライセンス情報

## 6. Directory Structure

```text
zunda-code/
├── src/
│   ├── extension.ts
│   ├── commands/
│   ├── config/
│   │   └── settings.ts
│   ├── core/
│   │   ├── character-state.ts
│   │   ├── state-machine.ts
│   │   ├── events.ts
│   │   ├── idle-detector.ts
│   │   └── dialogue.ts
│   ├── providers/
│   │   └── zunda-room-provider.ts
│   ├── shared/
│   │   └── messages.ts
│   └── webview/
│       ├── main.ts
│       ├── style.css
│       └── animation.ts
├── themes/
│   ├── zunda-dark.json
│   └── zunda-light.json
├── assets/
│   ├── sprites/
│   ├── backgrounds/
│   └── icons/
├── tests/
│   ├── unit/
│   └── integration/
├── docs/
│   ├── concept.md
│   ├── architecture.md
│   ├── roadmap.md
│   └── asset-licenses.md
├── scripts/
│   └── build.mjs
├── .vscode/
│   ├── launch.json
│   └── tasks.json
├── .vscodeignore
├── .gitignore
├── AGENTS.md
├── README.md
├── CHANGELOG.md
├── LICENSE
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
└── vitest.config.ts
```

上記は最終的な構成案である。

各Phaseに必要なファイルのみ作成し、未実装機能のための空ファイルや不要な抽象化は行わない。

## 7. Color Theme

### Zunda Dark

深緑がかった暗色をベースにしたダークテーマ。

日常的なコーディングにおける視認性と疲れにくさを重視する。

初期カラーパレット：

| 用途 | カラー |
|---|---|
| Editor Background | #191F1A |
| Sidebar Background | #202820 |
| Surface | #252D25 |
| Primary Accent | #9CCC65 |
| Secondary Accent | #D5E6A2 |
| Foreground | #DFE7D7 |
| Muted Foreground | #9BAA95 |
| Comment | #82977C |
| String | #E8D69F |
| Error | #D77878 |

上記は初期案とし、実際の表示およびコントラストを確認したうえで調整する。

### Zunda Light

ずんだ餅をイメージしたクリーム色と若草色を基調とするライトテーマ。

Zunda Darkの完成後に実装を検討する。

### Zunda Midnight

黒に近い背景と緑のアクセントを組み合わせたテーマ。

将来的な追加候補とする。

### テーマ設計ルール

- キャラクターの配色をそのまま適用するのではなく、開発環境向けに最適化する
- シンタックスハイライトの識別性を確保する
- エラー・警告・成功状態を明確に区別する
- TextMate TokenとSemantic Tokenの両方を考慮する
- 色だけに依存した情報伝達を避ける
- 主要な言語およびUIコンポーネントで表示を確認する

## 8. Zunda Room

Zunda Roomは、ずんだもんが存在する専用の表示領域である。

VS CodeのWebview View APIを利用して実装する。

### 表示位置

初期状態ではExplorer内の独立したViewとして提供することを想定する。

ユーザーによる表示位置の変更、折りたたみ、非表示を尊重する。

### 基本構成

- ドット絵のずんだもん
- シンプルな背景
- 控えめなセリフ表示
- 状態に応じたアニメーション

### 表示ルール

- エディター領域に強制的なオーバーレイを表示しない
- Viewのサイズに応じて柔軟に表示する
- 狭い領域でも破綻しない
- ドット絵の描画にはimage-rendering: pixelatedを使用する
- Viewが非表示の場合はアニメーションを停止する
- 他のカラーテーマを使用していても利用できるようにする

## 9. Character Design

### 基本方針

ずんだもんをモチーフにしたドット絵を使用する。

- レトロゲーム風の表現
- 視認性の高いシルエット
- 少ない色数
- 控えめで自然なアニメーション
- 全状態でキャラクターデザインを統一する

### Sprite Specification

- 初期サイズ候補：32 × 32px または 48 × 48px
- PNG形式
- 透過背景
- スプライトシート方式
- 整数倍での拡大表示を基本とする
- 状態ごとに必要なフレームを管理する

正式な素材が完成するまでは、仮素材を使用して動作検証を行う。

第三者が制作した素材を無断で流用しない。

## 10. Character States

キャラクターの状態はステートマシンで管理する。

| State | 内容 |
|---|---|
| IDLE | 通常の待機状態 |
| WORKING | コーディング中 |
| HAPPY | 成功・達成時 |
| ERROR | エラー検知時 |
| SLEEPING | 長時間操作がない状態 |
| INTERACTING | クリックなどの操作に反応する状態 |

### IDLE

- まばたき
- 耳や髪の小さな動き
- 自然な待機アニメーション

### WORKING

- キーボードを叩く動作
- コーディングしているような表現

### HAPPY

- 小さなジャンプ
- 喜ぶ表情
- 「やったのだ！」

### ERROR

- 困った表情
- 控えめな汗の演出
- 「むむ、エラーなのだ…」

### SLEEPING

- 眠っている表情
- 小さな睡眠アニメーション

### INTERACTING

- クリック時のリアクション
- 短いセリフの表示

## 11. State Management

### 状態遷移の基本ルール

- 初期状態はIDLEとする
- 編集イベントに応じてWORKINGへ遷移する
- 一定時間編集がなければIDLEへ戻る
- 長時間操作がなければSLEEPINGへ遷移する
- 操作が再開された場合はSLEEPINGを解除する
- 一時的なリアクション終了後は通常状態へ戻る

### 状態の優先順位

一時的なリアクションを通常状態より優先する。

```text
ERROR
  ↓
HAPPY
  ↓
INTERACTING
  ↓
WORKING
  ↓
SLEEPING / IDLE
```

優先順位は初期案とし、実際の操作感を確認して調整する。

### イベント制御

- debounceおよびthrottleを適切に使用する
- 短時間に発生するイベントを集約する
- 同一リアクションを過剰に繰り返さない
- 状態遷移のルールを一元管理する
- タイマーの重複登録を防ぐ
- 不要になったタイマーを破棄する

## 12. VS Code Integration

以下の公式APIを利用して開発状況を検知する。

| イベント | API・検知方法 |
|---|---|
| ドキュメント編集 | workspace.onDidChangeTextDocument |
| ファイル保存 | workspace.onDidSaveTextDocument |
| エディター切替 | window.onDidChangeActiveTextEditor |
| エラー検知 | languages.onDidChangeDiagnostics |
| タスク終了 | tasks.onDidEndTaskProcess |
| ウィンドウ状態 | window.onDidChangeWindowState |
| View表示状態 | WebviewView.onDidChangeVisibility |
| 設定変更 | workspace.onDidChangeConfiguration |

### 検知ルール

- コードの変更内容そのものを読み取らない
- ファイルの内容やファイル名をWebviewへ送信しない
- Diagnosticのメッセージ本文を取得・保存しない
- エラー判定には必要最小限の重大度や件数を利用する
- 既存のエラーに対して繰り返しリアクションしない
- ファイル保存をビルド成功として扱わない
- タスク成功は終了コードなど、公式APIで確認可能な情報に基づいて判定する
- 取得できない情報を推測で成功・失敗扱いしない

Git連携やターミナル連携については、公式APIで安全に取得可能な情報を確認したうえで将来的に検討する。

## 13. Dialogue

ずんだもんの世界観に沿った短いセリフを表示する。

### セリフ例

- 「今日も頑張るのだ！」
- 「カタカタするのだ」
- 「保存できたのだ！」
- 「やったのだ！」
- 「むむ、エラーなのだ…」
- 「ちょっと休憩するのだ」
- 「眠くなってきたのだ…」

### セリフ設計ルール

- ユーザーを責めない
- 過度に励ましたり、作業を強制したりしない
- セリフは短くする
- 同一セリフの連続表示を避ける
- セリフ表示を設定から無効化できるようにする
- 音声合成や生成AIは使用しない

## 14. Extension Commands

以下のコマンドを段階的に実装する。

| Command | 内容 |
|---|---|
| zundaCode.openRoom | Zunda Roomを開く |
| zundaCode.toggleAnimation | アニメーションの切り替え |
| zundaCode.toggleDialogue | セリフ表示の切り替え |
| zundaCode.interact | キャラクターと交流する |
| zundaCode.resetSettings | Zunda Codeの設定を初期化する |

コマンド名はZunda Codeの名前空間で統一する。

未実装のコマンドは登録しない。

## 15. Extension Settings

| 設定キー | 初期値 |
|---|---|
| zundaCode.character.enabled | true |
| zundaCode.animation.enabled | true |
| zundaCode.dialogue.enabled | true |
| zundaCode.reactions.enabled | true |
| zundaCode.idle.sleepAfterMinutes | 10 |
| zundaCode.appearance.spriteScale | 2 |
| zundaCode.appearance.background | default |

設定値の初期案であり、実装Phaseに合わせて追加する。

### 設定管理ルール

- VS Code標準のSettings UIを利用する
- 独自の設定画面を必要以上に作成しない
- 設定変更を可能な限り即時反映する
- 不正な設定値を適切に処理する
- ユーザーの設定を無断で上書きしない
- プロジェクトファイルへ設定を強制的に書き込まない

## 16. Security and Privacy

セキュリティおよびプライバシーを最優先事項とする。

### 禁止事項

- 外部サーバーへの通信
- テレメトリーおよびアクセス解析
- ユーザー情報の収集
- ソースコードの収集・保存・送信
- ファイルパスやファイル名の収集
- ターミナル出力の収集
- 認証情報や環境変数の収集
- 外部CDNの使用
- リモートスクリプトの読み込み
- 任意のシェルコマンド実行
- ワークスペースファイルの無断変更
- evalやnew Functionの使用

### Webview Security

- 厳格なContent Security Policyを適用する
- default-srcは原則としてnoneとする
- スクリプトの実行にはnonceなどの適切な仕組みを使用する
- unsafe-inlineおよびunsafe-evalを使用しない
- localResourceRootsを必要最小限に制限する
- リソース参照にはwebview.asWebviewUriを利用する
- 外部URLへの通信を許可しない
- Extension HostとWebview間のメッセージを検証する
- 不明なメッセージや不正なデータを拒否する
- DOMへの描画時はtextContentなどの安全な方法を優先する

### Message Passing

Extension HostとWebview間の通信は型付きメッセージとして管理する。

TypeScriptの型定義だけに依存せず、実行時にもメッセージの形式を検証する。

必要最小限の状態情報のみ送信する。

### Dependency Security

- 不要な依存パッケージを追加しない
- pnpm-lock.yamlをコミットする
- 依存パッケージの脆弱性を確認する
- パッケージ追加時は目的と必要性を明確にする

## 17. Performance

軽量な動作を維持する。

- 拡張機能の遅延初期化を検討する
- テーマ利用のみに不要なキャラクター処理を起動しない
- Webviewが非表示の場合は不要な処理を停止する
- 常時ポーリングを原則行わない
- CSSアニメーションを優先する
- 編集イベントごとの重い処理を避ける
- イベント購読およびタイマーを適切に破棄する
- Webviewの再生成時に処理が重複しないようにする
- 拡張機能停止時にすべてのリソースを解放する

## 18. Accessibility

- アニメーションを無効化できるようにする
- prefers-reduced-motionを考慮する
- 過度な点滅を行わない
- キーボードで操作可能にする
- 必要に応じてARIA属性を利用する
- アニメーションや色だけに依存した情報伝達を避ける
- カラーテーマのコントラストを確認する

## 19. Non-Goals

以下は本プロジェクトの対象外とする。

- AIチャット機能
- コード補完機能
- コードレビュー機能
- 生産性の監視
- コーディング時間や入力文字数の収集
- 経験値・レベル・ランキング機能
- アカウント登録
- クラウド同期
- SNS機能
- 音声合成
- 広告および課金システム

新しい機能を追加する場合は、プロジェクトの目的に合致しているかを確認する。

## 20. Development Roadmap

### Phase 1 — Foundation & Theme

開発基盤とカラーテーマを構築する。

- TypeScriptプロジェクトの初期化
- pnpmおよびesbuildの設定
- VS Code拡張機能の基本設定
- Extension Development Hostの起動設定
- ESLint・Prettier・テスト環境の整備
- Zunda Darkの実装
- テーマの切り替え確認
- READMEおよび開発ドキュメントの整備

完了条件：

- 拡張機能をDevelopment Hostで起動できる
- Zunda Darkを選択できる
- 主要なエディターUIが正常に表示される
- lint・typecheck・test・buildが成功する

### Phase 2 — Zunda Room

キャラクターの表示基盤を構築する。

- Webview Viewの実装
- Explorer内へのView追加
- 仮スプライトの表示
- 待機アニメーション
- Webviewのセキュリティ対策
- 表示・非表示時のライフサイクル管理

完了条件：

- Zunda Roomが正常に表示される
- 仮キャラクターがアニメーションする
- 非表示時にアニメーションが停止する
- CSP違反や不要な外部通信が発生しない

### Phase 3 — Character Reactions

開発状況とキャラクターを連動させる。

- ステートマシンの実装
- 編集・保存イベントの連携
- Diagnosticの変化検知
- タスク終了イベントの連携
- アイドル判定
- 状態遷移のユニットテスト

完了条件：

- 開発イベントに応じて状態が変化する
- 過剰な状態遷移が発生しない
- 一時的なリアクション終了後に通常状態へ戻る

### Phase 4 — Character & World

キャラクターおよび世界観を完成させる。

- 正式なドット絵素材の制作・導入
- 各状態のアニメーション
- セリフの実装
- クリック時のリアクション
- 時間帯に応じた演出の検討
- 背景デザインの調整

完了条件：

- キャラクターのデザインが統一されている
- 状態に応じた演出が正常に動作する
- 開発の妨げにならない自然な表示となっている

### Phase 5 — Settings & Quality

設定機能と品質改善を行う。

- アニメーションの有効・無効
- セリフ表示の有効・無効
- キャラクター表示設定
- パフォーマンス検証
- アクセシビリティ対応
- セキュリティレビュー
- 必要に応じてZunda Lightを追加

完了条件：

- 設定が正常に反映される
- 不要なCPU・メモリ消費が発生しない
- リソースリークがない
- 各種テストが成功する

### Phase 6 — Release

公開に向けた準備を行う。

- キャラクター利用条件の確認
- 素材ライセンスの確認
- 拡張機能名および公開IDの重複確認
- READMEの完成
- 紹介画像の制作
- CHANGELOGの整備
- VSIXの生成
- VSIXインストールテスト
- Visual Studio Marketplaceへの公開準備

公開に必要な権利および利用条件が確認できない場合は、公開を行わない。

Marketplaceへの実際の公開はユーザーの明示的な承認を必要とする。

## 21. License and Character Rights

Zunda Codeは非公式のファンプロジェクトである。

ずんだもんおよび関連キャラクターの権利は、それぞれの権利者に帰属する。

公式ガイドライン：

https://zunko.jp/guideline.html

### 素材利用ルール

- キャラクター利用ガイドラインを遵守する
- 公開・配布・商用利用の条件を個別に確認する
- 第三者が制作したイラストやドット絵を無断使用しない
- 素材の出典、作者、利用条件を記録する
- ソースコードとキャラクター素材のライセンスを区別する
- OSSライセンスによって第三者のキャラクター権利を再許諾しない
- 公式プロジェクトと誤認させる表現を使用しない

ソースコードのMITライセンス採用はユーザーが承認済み。キャラクター画像・名称・デザインなど第三者の権利はMITの対象外とし、`LICENSE`と`docs/asset-licenses.md`で範囲を管理する。著作権者表記と素材の公開権限は公開前に最終確認する。

## 22. Development Rules for AI Agents

### 実装方針

- 実装開始前にAGENTS.mdと関連ドキュメントを確認する
- 現在のPhaseおよび既存実装を確認する
- 指示されたPhaseの範囲内で実装する
- 未承認のPhaseへ進まない
- 既存機能を不必要に変更しない
- 過剰な抽象化や将来を見越した不要な実装を避ける
- モジュールごとの責務を明確にする
- TypeScriptのstrictモードを使用する
- anyの使用を原則禁止する
- エラーを握りつぶさない
- 重要な設計変更は実装前にユーザーへ確認する

### 検証

変更後は、実装状況に応じて以下を実行する。

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

上記のスクリプトはPhase 1で整備する。

必要に応じてExtension Development Hostで動作を確認する。

実行していないテストを成功扱いしない。

手動確認が必要な場合は、確認手順をユーザーへ提示する。

### Git Rules

- ユーザーの既存変更を上書きしない
- 指示なくコミット・プッシュしない
- 指示なくブランチを作成・削除しない
- 破壊的なGit操作を行わない
- 秘密情報をコミットしない
- 公開処理を勝手に実行しない

### Documentation

- AGENTS.mdをプロジェクト全体の開発方針として扱う
- docs/roadmap.mdでPhaseの進捗を管理する
- docs/architecture.mdで設計の詳細を管理する
- docs/asset-licenses.mdで素材の利用条件を管理する
- 仕様変更時は関連ドキュメントも更新する
- 実装済みの内容と予定を明確に区別する

### Completion Report

各Phaseの作業完了時は以下を報告する。

1. 実装した内容
2. 変更したファイル
3. 実行したテストおよび結果
4. セキュリティ上の確認事項
5. 未検証事項
6. 残課題
7. ユーザーによる確認手順

完了条件を満たしていない場合は、Phaseを完了扱いにしない。

## 23. Language Policy

- 開発ドキュメントは原則日本語とする
- ソースコードの識別子は英語とする
- UIのセリフは日本語を基本とする
- 将来的な多言語対応を妨げない構成とする
- READMEの英語対応は公開準備段階で検討する

## 24. Project Status

Current Phase: Phase 6 — 公開準備中（公開前の未解決事項あり）

Phase 1の開発基盤とZunda Dark、Phase 2のZunda Room表示基盤、Phase 3の状態管理とイベント連動、Phase 4のセリフと交流・時間帯演出、Phase 5の設定と品質改善を実装した。Phase 6では公開準備を進める。GUIでの完了条件と公開の権利条件は未検証であり、各Phaseを完了扱いにしない。

本ドキュメントに記載された機能は、実装済みであることを意味しない。

各Phaseを段階的に実装・検証し、ユーザーの承認を得て次のPhaseへ進むこと。
