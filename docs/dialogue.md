# セリフの管理

セリフは`assets/dialogues/ja.json`のカテゴリー別配列で管理します。短い日本語テキストを追加し、`pnpm test`と`pnpm build`で検証します。WebviewではHTMLとして解釈せず、`textContent`で表示します。セリフの文字列は120文字以下にしてください。

保存は`HAPPY_SAVE`、VS Code Task成功は`HAPPY_SUCCESS`、新規エラーとタスク失敗は`ERROR`です。時間帯の挨拶は`MORNING`、`DAYTIME`、`EVENING`、`NIGHT`です。`INTERACTING`はクリック、`WAKE_UP`は睡眠からのクリック、`BREAK`は休憩提案、`RARE`は低頻度の通常発話に使います。

直近3件のセリフを可能な範囲で避けます。優先度はERROR > HAPPY_SUCCESS > INTERACTING・WAKE_UP > HAPPY_SAVE > 挨拶 > BREAK > 通常・RAREです。高優先度は表示中の低優先度を置き換えます。待ち行列は使いません。通常発話はIDLEで60〜120秒、WORKINGで90〜180秒の間隔です。RAREは通常発話の3%で、15分のクールダウンがあります。保存セリフは30秒、クリックは1.5秒のクールダウンです。

時刻はExtension Hostのローカル時刻に従います。Remote SSHでは端末側のタイムゾーンと異なることがあります。対象イベントの5分以上の空白で休憩提案の作業セッションをリセットし、継続30分以降に候補とします。作業履歴は保存しません。View非表示時はタイマーとイベント購読を停止します。
