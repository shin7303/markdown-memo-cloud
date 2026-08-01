# Operator actions

- [ ] この実行環境のユーザーをDocker daemonへ接続可能にし、`docker compose up -d`を実行する（現在`/var/run/docker.sock`への権限がない）。
- [ ] この実行環境へPlaywright WebKitのOS依存ライブラリをインストールする（`sudo pnpm exec playwright install-deps`。sudo認証が必要）。
- [x] Neon Free projectを作成し、pooled/direct PostgreSQL URLを本番環境変数へ設定する。
- [x] Vercel projectを作成し、本番URLを`BETTER_AUTH_URL`と`NEXT_PUBLIC_APP_URL`へ設定する。
- [x] direct URLで本番migrationを実行し、デプロイ後スモークテストを行う。
- [ ] GitHub remoteを設定してPushし、GitHub Actionsの結果を確認する。
