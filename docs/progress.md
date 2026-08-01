# 実装進捗

最終更新: 2026-08-01

## Phase 0: リポジトリ監査

- [x] 現在ディレクトリの確認
- [x] 既存ファイルの調査（仕様書のみ。削除なし）
- [x] Git状態確認（初期状態では未初期化）
- [x] Node、pnpm、Docker確認
- [x] 本書を `SPEC.md` へ配置
- [x] 作業計画を作成

環境記録: Node.js v22.22.1（指定の24.xではない）、pnpm は初期状態で未導入、Docker 29.6.2 / Compose 5.3.1。実装・検証にはDocker PostgreSQLを使用する。

## Phase 1: プロジェクト初期化

- [x] Next.js App Router / TypeScript / Tailwind / ESLint / pnpm
- [x] 基本ディレクトリ、Prettier、`.gitignore`、`.env.example`、Docker Compose
- [x] Lint、型検査、build、Compose設定を検証

## Phase 2: DB・Drizzle

- [x] PostgreSQL、Drizzle、スキーマ、マイグレーション、seed、repository基盤、health
- [ ] Docker DB・migration・seed・初期integration testを検証（Docker socket権限待ち）

## Phase 3: Better Auth

- [x] Email/password認証、DBセッション・レート制限、画面、保護、設定基盤
- [ ] 認証unit/integrationとAUTH-001/002を検証（Docker DB待ち）

## Phase 4: デザインシステム・App Shell

- [x] theme、navigation、responsive shell、状態表示、toast、dialog
- [ ] 全ブレークポイント、キーボードを検証（認証用DB待ち）
- [x] 1440px／375pxランディングスクリーンショットを保存

## Phase 5: メモCRUD

- [x] CRUD、複製、ピン、アーカイブ、ゴミ箱、復元、完全削除、ページング
- [ ] NOTE-001/006・AUTHZ-001を検証（Docker DB待ち）

## Phase 6: Markdown Editor

- [x] CodeMirror、安全なGFM preview、responsive editor
- [ ] Markdown toolbar、コードコピー、NOTE-002・XSS確認を検証

## Phase 7: 自動保存・復旧・競合

- [x] autosave、手動保存、version lock、draft復旧、競合UI、beforeunload
- [ ] NOTE-003/004/005を検証（Docker DB待ち）

## Phase 8: 検索・タグ

- [x] API: 検索、タグCRUD・正規化、filter、sort
- [x] UIタグ操作、サーバー検索・ソート・Cursor追加読込
- [ ] NOTE-007・クォータ・重複を検証（Docker DB待ち）

## Phase 9: 設定・エクスポート

- [x] profile、theme、password、session revoke、MD/ZIP export、account delete
- [ ] AUTH-003・NOTE-008・account cascadeを検証（Docker DB待ち）

## Phase 10: セキュリティ・アクセシビリティ

- [x] headers、origin/authorization/log audit、payload limits
- [x] Chromiumでランディングのaxe critical/seriousとcontrastを検証
- [ ] 認証画面のaxe、keyboard、dialog focusを検証（Docker DB待ち）
- [x] `SECURITY.md` と手動確認表を作成

## Phase 11: CI・文書

- [x] CI、Dependabot、全必須文書、ADR整理

## Phase 12: 最終検証

- [ ] DB reset、`pnpm verify`成功、Lighthouse、external handoff（Docker/WebKit権限待ち）
- [x] 最終報告を作成（環境ブロックを記録）
