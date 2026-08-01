# Deployment

1. NeonでPostgreSQLを作成し、pooled URLを`DATABASE_URL`、direct URLを管理端末の`DATABASE_URL_DIRECT`へ設定します。
2. VercelへGitHubリポジトリをImportし、Node 24・`pnpm install`・`pnpm build`を設定します。
3. `BETTER_AUTH_SECRET`（32bytes以上）、`BETTER_AUTH_URL`、`NEXT_PUBLIC_APP_URL`、`APP_ENV=production`、`REGISTRATION_ENABLED`を設定します。
4. Vercel buildではmigrationを実行しません。管理端末でdirect URLを設定し、`pnpm db:migrate`を一度だけ実行します。
5. 再デプロイ後、登録、保存、再読込、プレビュー、ログアウト、モバイル、`/api/health`、エクスポートを確認します。

ロールバックはアプリを以前のVercel deploymentへ戻し、DB migrationは後方互換性を確認してから別migrationで戻します。
