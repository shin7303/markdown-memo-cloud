# Testing

`pnpm test:coverage`はVitestでタグ正規化、ファイル名、Cursor、validator、JSON上限、エラー、危険リンク・外部画像を検証します。`DATABASE_URL`が設定されている場合はPostgreSQL結合テストも同じ実行へ含め、未設定の場合は単体テストだけを実行します。E2EはChromium/WebKitをworker 1で実行します。

```bash
docker compose up -d
cp .env.test.example .env.local
corepack pnpm db:reset:test
corepack pnpm test:coverage
# 結合テストだけを再実行する場合
corepack pnpm test:integration
corepack pnpm build
corepack pnpm test:e2e
```

E2Eは直前に生成したproduction buildを`next start`で起動して検証します。CIはPostgreSQL serviceを起動してformat、lint、typecheck、coverage、build、E2Eを順に実行し、失敗時はPlaywright reportを保存します。固定sleepは避け、locatorと期待状態を使います。
