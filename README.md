# Markdown Memo Cloud

Markdownで書き、どの端末からでも読める個人用クラウドメモです。日本語UIで、Markdown編集、安全なプレビュー、自動保存、タグ、検索、アーカイブ、ゴミ箱、エクスポートを提供します。

公開URL: <https://markdown-memo-cloud.vercel.app>

## 主な機能

- Better Authによるメール／パスワード認証とDBセッション
- 所有者条件を含むメモ・タグAPI、楽観的ロック
- GFMプレビュー（生HTMLと危険URLを無効化、外部画像は読込まない）
- 自動保存、ローカル下書き、競合時の別メモ保存
- ライト／ダーク／システムテーマ、モバイル対応

## 技術

Next.js 16 App Router、React 19、TypeScript、Tailwind CSS 4、PostgreSQL 16、Drizzle ORM、postgres.js、Better Auth、CodeMirror 6、Vitest、Playwright。

## ローカル起動

```bash
corepack pnpm install
docker compose up -d
cp .env.example .env.local
corepack pnpm db:migrate
corepack pnpm db:seed
corepack pnpm dev
```

`demo@example.com` / `DemoPassword123!` はローカルseed専用です。本番では使わないでください。

## テスト

```bash
cp .env.test.example .env.local
docker compose up -d
corepack pnpm db:reset:test
corepack pnpm verify
```

詳細は [TESTING.md](TESTING.md) を参照してください。

## セキュリティとデプロイ

秘密情報はコミットしません。NeonとVercelへの公開手順は [DEPLOYMENT.md](DEPLOYMENT.md)、脅威と対策は [SECURITY.md](SECURITY.md) に記載しています。

## AI開発記録

人間が仕様書を決め、Codexが実装を担当しました。仕様を唯一の基準にし、型検査・Lint・単体／結合／E2Eテストで出力を統制する工程です。詳細は [docs/ai-development.md](docs/ai-development.md) を参照してください。

## License

MIT
