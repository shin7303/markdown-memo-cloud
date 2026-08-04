# Markdown Memo Cloud

**認証・DB・排他制御まで作り込んだ、個人用クラウドメモアプリです。**

[![デモを触る](https://img.shields.io/badge/demo-markdown--memo--cloud.vercel.app-4f39e6?style=for-the-badge)](https://markdown-memo-cloud.vercel.app)
[![ポートフォリオ](https://img.shields.io/badge/portfolio-shin7303.github.io-14181f?style=for-the-badge)](https://shin7303.github.io)

![Markdown Memo Cloud のトップ画面](docs/screenshot.webp)

> **Vibe Coding で開発しました。** 人間が [SPEC.md](SPEC.md) に機能・制約・受け入れ条件を定義し、実装は **Codex** が担当。
> AIの出力を自動採用せず、TypeScript strict・ESLint・Vitest・Playwright・DB制約の5重で検証しています。
> 詳細は [AI開発記録](docs/ai-development.md) を参照してください。

Markdownで書き、どの端末からでも読める個人用クラウドメモです。日本語UIで、Markdown編集、安全なプレビュー、自動保存、タグ、検索、アーカイブ、ゴミ箱、エクスポートを提供します。業務アプリで必ず必要になる認証・権限・データ整合性・XSS対策を一通り実装した、Next.js 16 App Routerの実装サンプルでもあります。

## この実装の見どころ

| 観点 | やったこと |
| --- | --- |
| 認証と権限 | Better Authによるメール／パスワード認証とDBセッション。全APIで所有者条件をクエリに含め、他人のメモへ到達しない |
| データ整合性 | 楽観的ロックで競合を検出。上書き事故を防ぎ、衝突した編集内容は別メモとして退避 |
| XSS対策 | GFMプレビューで生HTMLと危険なURLスキームを無効化し、外部画像を読み込まない |
| 障害耐性 | 自動保存＋ローカル下書き。通信断や離脱で書きかけを失わない |
| ドキュメント | 設計（ARCHITECTURE.md）、脅威分析（SECURITY.md）、デプロイ手順（DEPLOYMENT.md）、テスト方針（TESTING.md）を分離して整備 |
| テスト | Vitestの単体／結合テストとPlaywright E2E（導線・モバイル・アクセシビリティ）。CIで型検査・Lint・テスト・本番ビルドを実行 |
| AI開発の統制 | 仕様書を唯一の入力にし、認証まわりはライブラリ公式ドキュメントを都度参照させてBetter Auth / Next.js 16の現行仕様に追従 |

## 主な機能

- Better Authによるメール／パスワード認証とDBセッション
- 所有者条件を含むメモ・タグAPI、楽観的ロック
- GFMプレビュー（生HTMLと危険URLを無効化、外部画像は読込まない）
- 自動保存、ローカル下書き、競合時の別メモ保存
- ライト／ダーク／システムテーマ、モバイル対応

## 技術

Next.js 16 App Router、React 19、TypeScript、Tailwind CSS 4、PostgreSQL 16、Drizzle ORM、postgres.js、Better Auth、CodeMirror 6、Vitest、Playwright。ホスティングはVercel、DBはNeon。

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
