# Deployment

1. NeonでPostgreSQLを作成し、pooled URLを`DATABASE_URL`、direct URLを管理端末の`DATABASE_URL_DIRECT`へ設定します。
2. VercelへGitHubリポジトリをImportし、Node 24・`pnpm install`・`pnpm build`を設定します。
3. `BETTER_AUTH_SECRET`（32bytes以上）、`BETTER_AUTH_URL`、`NEXT_PUBLIC_APP_URL`、`APP_ENV=production`、`REGISTRATION_ENABLED`を設定します。
4. Vercel buildではmigrationを実行しません。管理端末でdirect URLを設定し、`pnpm db:migrate`を一度だけ実行します。
5. 再デプロイ後、登録、保存、再読込、プレビュー、ログアウト、モバイル、`/api/health`、エクスポートを確認します。

## Googleログイン（任意）

Google Cloud ConsoleでOAuth 2.0の「Web application」クライアントを作成し、承認済みリダイレクトURIに`https://markdown-memo-cloud.vercel.app/api/auth/callback/google`を完全一致で登録します。VercelのProduction環境へ`GOOGLE_CLIENT_ID`と`GOOGLE_CLIENT_SECRET`を登録後に再デプロイすると、ログイン／登録画面にGoogleログインを表示します。client secretはブラウザへ公開しません。

ロールバックはアプリを以前のVercel deploymentへ戻し、DB migrationは後方互換性を確認してから別migrationで戻します。
