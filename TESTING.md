# Testing

`pnpm test:coverage`はVitestでタグ正規化、ファイル名、Cursor、validator、エラー、危険リンク・外部画像を検証します。結合テストとE2EはDockerのテストDB（5433）を対象にし、E2EはChromium/WebKitをworker 1で実行します。

```bash
docker compose up -d
cp .env.test.example .env.local
corepack pnpm db:reset:test
corepack pnpm test:coverage
corepack pnpm test:e2e
```

CIはPostgreSQL serviceを起動してformat、lint、typecheck、coverage、build、E2Eを順に実行し、失敗時はPlaywright reportを保存します。固定sleepは避け、locatorと期待状態を使います。
