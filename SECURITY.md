# Security

## 脅威と対策

- 認証はBetter Authのemail/password、HTTPOnly・SameSite=Lax cookie、DBセッションを使用します。
- Better AuthのCSRF／Origin検証を無効化せず、アプリ変更APIも同一Originを検証します。
- 認可はIDだけで取得せず、常に`id`と`user_id`を同時に条件にします。存在しない対象と他人の対象はいずれも404です。
- Markdownは生HTMLを有効化せず、rehype-sanitizeを通します。`javascript:`等はリンク化せず、外部画像は`img`として読込みません。
- Zod strict object、文字数・配列数制限、413判定、UUID検証を行います。
- Better AuthのDBレート制限を有効化し、ログイン・登録・変更・削除に厳しい個別規則を設定します。
- Google OAuthを有効にする場合、client secretはVercelのserver-only環境変数にのみ保存し、Google Cloud Consoleには本番callback URIを完全一致で登録します。

## ヘッダーとログ

`nosniff`、クリックジャッキング防止、Referrer Policy、Permissions Policy、最小CSPを設定しています。Next.js/CodeMirrorの実行に必要な`unsafe-inline`だけを本番style/scriptへ許可します。Next.js開発時のみデバッグ用に`unsafe-eval`を加えます。ログにはメモ本文、タイトル、メール、パスワード、Cookie、接続文字列を含めません。

## 既知の制約

本番CSPはデプロイ後にブラウザで確認してください。脆弱性は公開issueに秘密を含めず、管理者へ非公開連絡してください。
