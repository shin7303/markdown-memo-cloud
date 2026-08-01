# 実装進捗

最終更新: 2026-08-01

## Phase 0: リポジトリ監査

- [x] 現在ディレクトリの確認
- [x] 既存ファイルの調査（仕様書のみ。削除なし）
- [x] Git状態確認（初期状態では未初期化）
- [x] Node、pnpm、Docker確認
- [ ] 本書を `SPEC.md` へ配置
- [x] 作業計画を作成

環境記録: Node.js v22.22.1（指定の24.xではない）、pnpm は初期状態で未導入、Docker 29.6.2 / Compose 5.3.1。実装・検証にはDocker PostgreSQLを使用する。

## Phase 1: プロジェクト初期化

- [ ] Next.js App Router / TypeScript / Tailwind / ESLint / pnpm
- [ ] 基本ディレクトリ、Prettier、`.gitignore`、`.env.example`、Docker Compose
- [ ] Lint、型検査、build、Compose設定を検証

## Phase 2: DB・Drizzle

- [ ] PostgreSQL、Drizzle、スキーマ、マイグレーション、seed、repository基盤、health
- [ ] Docker DB・migration・seed・初期integration testを検証

## Phase 3: Better Auth

- [ ] Email/password認証、DBセッション・レート制限、画面、保護、設定基盤
- [ ] 認証unit/integrationとAUTH-001/002を検証

## Phase 4: デザインシステム・App Shell

- [ ] theme、navigation、responsive shell、状態表示、toast、dialog
- [ ] 全ブレークポイント、キーボード、スクリーンショットを検証

## Phase 5: メモCRUD

- [ ] CRUD、複製、ピン、アーカイブ、ゴミ箱、復元、完全削除、ページング
- [ ] NOTE-001/006・AUTHZ-001を検証

## Phase 6: Markdown Editor

- [ ] CodeMirror、toolbar、安全なGFM preview、コードコピー、responsive editor
- [ ] NOTE-002・XSS確認を検証

## Phase 7: 自動保存・復旧・競合

- [ ] autosave、手動保存、version lock、draft復旧、競合UI、beforeunload
- [ ] NOTE-003/004/005を検証

## Phase 8: 検索・タグ

- [ ] 検索、タグCRUD・正規化、filter、sort
- [ ] NOTE-007・クォータ・重複を検証

## Phase 9: 設定・エクスポート

- [ ] profile、theme、password、session revoke、MD/ZIP export、account delete
- [ ] AUTH-003・NOTE-008・account cascadeを検証

## Phase 10: セキュリティ・アクセシビリティ

- [ ] headers、origin/authorization/log audit、axe、keyboard、contrast、payload limits
- [ ] `SECURITY.md` と手動確認表を作成

## Phase 11: CI・文書

- [ ] CI、Dependabot、全必須文書、ADR整理

## Phase 12: 最終検証

- [ ] DB reset、`pnpm verify`、Lighthouse、screenshots、external handoff、最終報告
