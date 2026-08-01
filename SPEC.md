# Markdown Memo Cloud

## Codex完全自走型 Webアプリケーション詳細仕様書

- 文書バージョン: 1.0.0
- 作成日: 2026-08-01
- 対象リリース: v1.0.0
- 実装主体: Codex
- 表示言語: 日本語
- リポジトリ名: `markdown-memo-cloud`
- npm package name: `markdown-memo-cloud`
- デプロイ先: Vercel
- 本番データベース: Neon PostgreSQL
- ステータス: Implementation Ready

---

# 0. Codexへの最上位実行指示

この文書は参考資料ではなく、実装時の唯一の機能仕様・非機能仕様・作業手順である。Codexは本書を最初から最後まで読み、以下の規則に従って、プロジェクトの初期化からテスト、ドキュメント、デプロイ準備、最終報告まで自走すること。

## 0.1 基本行動

1. 本書で決定済みの事項について、利用者へ再質問しない。
2. 実装順序は「29. 実装フェーズ」に従う。
3. 各フェーズ完了時に、必ずLint、型検査、該当テストを実行する。
4. エラーが出た場合、原因を調査して修正し、成功するまで次へ進まない。
5. ライブラリのAPIが本書作成時点から変わっている場合は、必ず公式ドキュメントを確認して現行の安定版APIへ適応する。
6. 仕様変更が必要になった場合は、コードを変更する前に `docs/adr/` にADRを作成する。
7. 未完成のスタブ、ダミーボタン、動作しないリンク、意味のないTODOを残さない。
8. 外部サービスの認証情報が不足していても、実装作業を停止しない。ローカルDocker PostgreSQLを使って開発・検証を続け、外部操作だけを `OPERATOR_ACTIONS.md` に記録する。
9. シークレット、アクセストークン、接続文字列、実在ユーザーのメールアドレスをGitへコミットしない。
10. 最後に `FINAL_REPORT.md` を作成し、実装内容、テスト結果、未実施の外部作業、既知の制約を明示する。

## 0.2 判断優先順位

判断が衝突した場合は、次の順序を優先する。

1. セキュリティとデータ保護
2. 本書の受け入れ条件
3. データ消失の防止
4. アクセシビリティ
5. モバイルでの使いやすさ
6. 実装の単純さ
7. 見た目上の演出

## 0.3 Codexが停止してよい条件

次のいずれかに該当する場合だけ、外部作業待ちとして記録してよい。ただし、ローカルで可能な作業をすべて完了するまでは停止しない。

- NeonまたはVercelへのログインが必要
- GitHubへのPush権限がない
- 本番用環境変数を取得できない
- Vercel本番URLが未確定
- 利用者本人によるサービス規約への同意が必要

---

# 1. プロジェクト名称

## 1.1 正式名称

**Markdown Memo Cloud**

## 1.2 命名規則

| 用途                | 値                                                            |
| ------------------- | ------------------------------------------------------------- |
| 画面表示名          | Markdown Memo Cloud                                           |
| リポジトリ          | `markdown-memo-cloud`                                         |
| package.json name   | `markdown-memo-cloud`                                         |
| Vercel project slug | `markdown-memo-cloud`。使用済みなら `markdown-memo-cloud-app` |
| ローカルDB          | `markdown_memo_cloud`                                         |
| テストDB            | `markdown_memo_cloud_test`                                    |
| Cookie prefix       | `mmc`                                                         |
| ログ識別子          | `markdown-memo-cloud`                                         |

## 1.3 名前の確認結果

2026年8月1日時点で、`"Markdown Memo Cloud"` の完全一致について一般検索、GitHub、npm、主要アプリストアを確認し、同名の主要Webサービス、公開GitHubリポジトリ、npmパッケージは確認できなかった。

ただし、これは法的な商標クリアランスを保証しない。商用化、法人化、有料販売、独自ドメイン取得を行う直前には、J-PlatPatおよび対象国の商標データベースで再調査すること。

## 1.4 タグライン

> Markdownで書いて、どの端末からでも読める、シンプルなクラウドメモ。

---

# 2. プロジェクトの目的

## 2.1 製品目的

ログインした利用者が、自分専用のメモをMarkdown形式で作成・編集・整理・検索できるWebアプリケーションを提供する。

PCではMarkdown編集画面とプレビューを同時表示し、スマートフォンでは編集とプレビューを分かりやすく切り替えられることを重視する。入力内容は自動保存し、通信失敗や複数端末編集によるデータ消失を防ぐ。

## 2.2 ポートフォリオ目的

次の技術力を示す。

- Next.js App Routerによるフルスタック開発
- TypeScriptの厳格な型設計
- PostgreSQLのテーブル、制約、インデックス、トランザクション設計
- 認証と認可の分離
- Markdownの安全なレンダリング
- 自動保存、ローカル復旧、楽観的ロック
- レスポンシブUI
- アクセシビリティ
- 単体、結合、E2Eテスト
- GitHub ActionsによるCI
- VercelとNeonを使った無料枠内の公開
- AIエージェントへ仕様を与え、品質をテストで統制する開発工程

## 2.3 成功条件

v1.0.0は、次をすべて満たしたときだけ完成とする。

- 新規登録、ログイン、ログアウトが動く
- 利用者Aが利用者Bのメモを取得・変更できない
- Markdownメモの作成、閲覧、編集、削除、復元が動く
- 自動保存と競合検出が動く
- PC、タブレット、スマートフォンで主要操作ができる
- 主要機能のE2Eテストが通る
- `pnpm verify` が成功する
- Vercel向けのデプロイ手順が完成している
- 本番環境が利用可能なら、公開URLでスモークテストが成功する
- READMEだけで第三者がローカル起動できる

---

# 3. 対象ユーザー

## 3.1 主対象

- Markdownに慣れている個人
- PCとスマートフォンの両方でメモを確認したい人
- コード、手順、箇条書き、チェックリストを簡単に保存したい人

## 3.2 前提

- 1アカウントを1人で利用する
- メモは原則として非公開
- リアルタイム共同編集はしない
- 利用者は日本語UIを使う
- タイムスタンプはDBではUTC、表示はブラウザのローカルタイムを使う
- 初期公開時の主な利用規模はポートフォリオ閲覧者と少数の試用者

---

# 4. v1.0.0のスコープ

## 4.1 実装対象

### 認証・アカウント

- メールアドレスとパスワードによる新規登録
- ログイン
- ログアウト
- セッション維持
- 表示名の変更
- パスワード変更
- 他端末セッションの失効
- アカウント削除
- 新規登録の環境変数による停止

### メモ

- 新規作成
- 一覧表示
- 詳細表示
- Markdown編集
- Markdownプレビュー
- 自動保存
- 手動保存
- ローカル下書き復旧
- 複数端末編集の競合検出
- 複製
- ピン留め
- アーカイブ
- ゴミ箱への移動
- ゴミ箱から復元
- 完全削除

### 整理

- キーワード検索
- タグ作成
- タグ付与・解除
- タグ絞り込み
- 更新日時順、作成日時順、タイトル順
- ピン留めを一覧上部に表示

### データ持ち出し

- 1件のメモを `.md` でダウンロード
- 全メモをZIPでエクスポート
- ZIP内にMarkdownファイルと `manifest.json` を含める

### UI・品質

- レスポンシブデザイン
- ライト、ダーク、システム設定
- キーボードショートカット
- アクセシブルなダイアログとフォーム
- エラー通知
- ローディング表示
- 空状態
- 404、500画面
- テスト
- CI
- デプロイ手順

## 4.2 v1.0.0では実装しないもの

以下は実装しない。画面に無効なボタンも置かない。

- メール認証
- パスワードを忘れた場合のメールによる再設定
- Google、GitHub等のOAuth
- 2要素認証
- 公開共有リンク
- 共同編集
- コメント
- 画像アップロード
- 添付ファイル
- 外部画像の直接表示
- AI要約、AI文章生成
- Mermaid
- LaTeX数式
- End-to-End Encryption
- オフラインでのサーバー同期
- ネイティブアプリ
- 管理者画面
- 課金
- 広告
- 外部アクセス解析
- Web Push
- 自動ゴミ箱削除
- フォルダ階層
- メモ間リンクのバックリンク解析

---

# 5. 技術スタック

安定版のみを使う。`alpha`、`beta`、`rc`、`canary`は、安定版では要件を満たせないことをADRで説明しない限り使用禁止。

| 分類                | 採用技術                       |
| ------------------- | ------------------------------ |
| Runtime             | Node.js 24.x LTS               |
| Package manager     | pnpm 10.x                      |
| Framework           | Next.js 16.2系 App Router      |
| UI runtime          | React 19系                     |
| Language            | TypeScript 5系、strict mode    |
| Styling             | Tailwind CSS 4系               |
| UI parts            | shadcn/ui                      |
| Icons               | lucide-react                   |
| Database            | PostgreSQL 16互換              |
| Production DB       | Neon PostgreSQL                |
| Local/Test DB       | Docker PostgreSQL 16           |
| ORM                 | Drizzle ORM 安定版             |
| PostgreSQL driver   | postgres.js                    |
| Authentication      | Better Auth 安定版             |
| Validation          | Zod                            |
| Markdown editor     | CodeMirror 6                   |
| Markdown renderer   | react-markdown                 |
| Markdown extension  | remark-gfm                     |
| Sanitizer           | rehype-sanitize                |
| Code highlight      | rehype-highlight               |
| Theme               | next-themes                    |
| Date                | date-fns                       |
| ZIP export          | JSZip                          |
| Unit/Component test | Vitest + React Testing Library |
| API mock            | MSW。必要箇所のみ              |
| E2E                 | Playwright                     |
| Accessibility test  | @axe-core/playwright           |
| Lint                | ESLint                         |
| Format              | Prettier                       |
| CI                  | GitHub Actions                 |
| Hosting             | Vercel Hobby                   |
| Source hosting      | GitHub                         |

## 5.1 採用禁止

- PrismaとDrizzleの併用
- Supabase SDK
- Firebase
- Clerk
- Auth.js
- 独自のパスワードハッシュ実装
- Redux
- GraphQL
- tRPC
- jQuery
- Moment.js
- 外部有料API
- 外部CDNからのJavaScript読込
- Google Fontsへの実行時依存

## 5.2 バージョン方針

初回セットアップ時に、上記の範囲で最新の安定版を選び、`pnpm-lock.yaml` へ固定する。以降は理由なくメジャーバージョンを変更しない。

---

# 6. アーキテクチャ方針

## 6.1 全体構成

```text
Browser
  ├─ Next.js Server Components
  ├─ Next.js Client Components
  └─ Route Handlers /api/*
          ├─ Session validation
          ├─ Zod validation
          ├─ Application service
          ├─ Repository
          └─ PostgreSQL
```

## 6.2 レイヤー

### Presentation

- App Routerのpage、layout
- Reactコンポーネント
- UIイベント
- フォーム表示
- ローディング、エラー表示

### API

- Route Handler
- Cookieセッション取得
- 入力検証
- HTTPステータス変換
- エラーレスポンス整形

### Application Service

- 利用者の権限確認
- クォータ確認
- トランザクション
- 楽観的ロック
- タグの正規化
- エクスポート生成

### Repository

- DrizzleによるSQL
- すべての利用者所有データに `userId` 条件を含める
- Route Handlerから直接Drizzleを呼ばない

### Database

- PostgreSQL
- 外部キー
- 一意制約
- Check制約
- インデックス

## 6.3 Server ComponentsとClient Components

### Server Componentsを使う箇所

- 認証済みレイアウト
- 初期メモ一覧
- 初期メモ詳細
- 設定ページの初期データ
- ランディングページ

### Client Componentsを使う箇所

- CodeMirror
- Markdownプレビュー切替
- 自動保存
- ツールバー
- ダイアログ
- トースト
- テーマ切替
- 検索入力
- モバイルドロワー

## 6.4 Runtime

全APIと認証処理はNode.js runtimeを使う。Edge runtimeは使用しない。

## 6.5 キャッシュ

認証済みのユーザーデータは共有キャッシュしない。

- `no-store`
- ユーザーごとのメモ本文を静的生成しない
- 公開CDNへ本文をキャッシュしない

---

# 7. ディレクトリ構成

Codexは原則として次の構造を作る。

```text
markdown-memo-cloud/
├─ .github/
│  ├─ workflows/
│  │  └─ ci.yml
│  └─ dependabot.yml
├─ app/
│  ├─ (marketing)/
│  │  ├─ page.tsx
│  │  └─ layout.tsx
│  ├─ (auth)/
│  │  ├─ sign-in/page.tsx
│  │  ├─ sign-up/page.tsx
│  │  └─ layout.tsx
│  ├─ (app)/
│  │  ├─ layout.tsx
│  │  ├─ notes/
│  │  │  ├─ page.tsx
│  │  │  └─ [noteId]/page.tsx
│  │  ├─ archive/page.tsx
│  │  ├─ trash/page.tsx
│  │  └─ settings/
│  │     ├─ profile/page.tsx
│  │     ├─ security/page.tsx
│  │     └─ data/page.tsx
│  ├─ api/
│  │  ├─ auth/[...all]/route.ts
│  │  ├─ notes/route.ts
│  │  ├─ notes/[noteId]/route.ts
│  │  ├─ notes/[noteId]/restore/route.ts
│  │  ├─ notes/[noteId]/permanent/route.ts
│  │  ├─ notes/[noteId]/duplicate/route.ts
│  │  ├─ notes/[noteId]/export/route.ts
│  │  ├─ tags/route.ts
│  │  ├─ tags/[tagId]/route.ts
│  │  ├─ export/route.ts
│  │  └─ health/route.ts
│  ├─ error.tsx
│  ├─ global-error.tsx
│  ├─ not-found.tsx
│  ├─ loading.tsx
│  ├─ manifest.ts
│  ├─ layout.tsx
│  └─ globals.css
├─ components/
│  ├─ app-shell/
│  ├─ auth/
│  ├─ notes/
│  ├─ markdown/
│  ├─ settings/
│  ├─ common/
│  └─ ui/
├─ db/
│  ├─ client.ts
│  ├─ schema/
│  │  ├─ auth.ts
│  │  ├─ notes.ts
│  │  ├─ tags.ts
│  │  ├─ preferences.ts
│  │  └─ index.ts
│  ├─ migrations/
│  └─ seed.ts
├─ lib/
│  ├─ auth/
│  │  ├─ auth.ts
│  │  ├─ auth-client.ts
│  │  ├─ session.ts
│  │  └─ base-url.ts
│  ├─ api/
│  │  ├─ errors.ts
│  │  ├─ response.ts
│  │  └─ origin.ts
│  ├─ markdown/
│  ├─ validators/
│  ├─ utils/
│  └─ constants.ts
├─ repositories/
│  ├─ notes.repository.ts
│  ├─ tags.repository.ts
│  ├─ preferences.repository.ts
│  └─ usage.repository.ts
├─ services/
│  ├─ notes.service.ts
│  ├─ tags.service.ts
│  ├─ export.service.ts
│  └─ account.service.ts
├─ hooks/
│  ├─ use-autosave.ts
│  ├─ use-local-draft.ts
│  ├─ use-keyboard-shortcuts.ts
│  └─ use-media-query.ts
├─ types/
├─ e2e/
│  ├─ auth.spec.ts
│  ├─ notes.spec.ts
│  ├─ authorization.spec.ts
│  ├─ autosave.spec.ts
│  ├─ mobile.spec.ts
│  ├─ accessibility.spec.ts
│  └─ fixtures/
├─ tests/
│  ├─ unit/
│  ├─ integration/
│  └─ setup/
├─ docs/
│  ├─ adr/
│  ├─ screenshots/
│  ├─ progress.md
│  └─ manual-test-checklist.md
├─ public/
│  ├─ icons/
│  └─ logo.svg
├─ scripts/
│  ├─ reset-test-db.ts
│  └─ smoke-test.ts
├─ .env.example
├─ .env.test.example
├─ .gitignore
├─ docker-compose.yml
├─ drizzle.config.ts
├─ next.config.ts
├─ playwright.config.ts
├─ vitest.config.ts
├─ eslint.config.mjs
├─ prettier.config.mjs
├─ package.json
├─ pnpm-lock.yaml
├─ README.md
├─ SPEC.md
├─ ARCHITECTURE.md
├─ SECURITY.md
├─ TESTING.md
├─ DEPLOYMENT.md
├─ OPERATOR_ACTIONS.md
├─ CHANGELOG.md
└─ FINAL_REPORT.md
```

小規模な都合でファイルを統合する場合はADR不要だが、レイヤー境界を崩してはならない。

---

# 8. 環境変数

## 8.1 `.env.example`

```dotenv
# Runtime database connection.
# Production uses the pooled Neon connection string.
DATABASE_URL=postgresql://mmc:mmc_dev_password@localhost:5432/markdown_memo_cloud

# Migration connection.
# Production uses the direct, non-pooled Neon connection string.
DATABASE_URL_DIRECT=postgresql://mmc:mmc_dev_password@localhost:5432/markdown_memo_cloud

# Generate a random value of at least 32 bytes.
BETTER_AUTH_SECRET=replace-with-a-long-random-secret

# Explicit production URL. Local default is http://localhost:3000.
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# development | test | production
APP_ENV=development

# true | false
REGISTRATION_ENABLED=true
```

## 8.2 テスト環境

```dotenv
DATABASE_URL=postgresql://mmc:mmc_test_password@localhost:5433/markdown_memo_cloud_test
DATABASE_URL_DIRECT=postgresql://mmc:mmc_test_password@localhost:5433/markdown_memo_cloud_test
BETTER_AUTH_SECRET=test-only-secret-at-least-32-bytes-long
BETTER_AUTH_URL=http://127.0.0.1:3100
NEXT_PUBLIC_APP_URL=http://127.0.0.1:3100
APP_ENV=test
REGISTRATION_ENABLED=true
```

## 8.3 URL解決

`BETTER_AUTH_URL` が設定されていれば最優先する。未設定かつ `VERCEL_URL` が存在する場合だけ `https://${VERCEL_URL}` を使う。どちらもなければ `http://localhost:3000` とする。

本番では必ず `BETTER_AUTH_URL` と `NEXT_PUBLIC_APP_URL` を本番URLへ設定する。

## 8.4 禁止事項

- `NEXT_PUBLIC_` をDB接続文字列やシークレットに付けない
- `.env` をコミットしない
- 接続文字列をログ出力しない
- 例示用シークレットを本番で使わない

---

# 9. ローカル開発環境

外部サービスのアカウントがなくても、Codexが実装とテストを完遂できるようにする。

## 9.1 Docker Compose

`docker-compose.yml` に次を用意する。

- 開発DB: PostgreSQL 16、ポート5432
- テストDB: PostgreSQL 16、ポート5433
- 永続Volumeは開発DBのみ
- テストDBは破棄可能
- healthcheckを設定する

## 9.2 起動手順

```bash
pnpm install
docker compose up -d
cp .env.example .env.local
pnpm db:migrate
pnpm db:seed
pnpm dev
```

## 9.3 初期シード

開発環境だけに、次のサンプルを作成できるようにする。

- ユーザー: `demo@example.com`
- パスワード: `DemoPassword123!`
- サンプルメモ3件
- タグ: `仕事`, `学習`, `アイデア`

本番環境ではシードを実行しない。READMEには、デモパスワードがローカル専用であることを明記する。

---

# 10. データベース設計

## 10.1 共通規則

- 主キーはUUID
- 認証テーブルのユーザーID型に合わせ、アプリ側 `user_id` は `text`
- 日時は `timestamptz`
- DB保存はUTC
- 外部キー削除は原則 `ON DELETE CASCADE`
- 本文やタイトルをログに出さない
- すべてのスキーマ変更はマイグレーションファイル化する
- 本番DBに `drizzle-kit push` を使わない
- 本番のマイグレーションには `DATABASE_URL_DIRECT` を使う

## 10.2 Better Authテーブル

Better Auth CLIとDrizzle adapterで、現行安定版が要求する認証テーブルを生成する。

最低限、概念として次を含む。

- `user`
- `session`
- `account`
- `verification`
- DB保存型レート制限用テーブル

Better Authが生成する正式なカラム定義を優先し、手作業で省略しない。

## 10.3 `notes`

| カラム      | 型           | 制約                          |
| ----------- | ------------ | ----------------------------- |
| id          | uuid         | PK, default random            |
| user_id     | text         | FK user.id, NOT NULL, CASCADE |
| title       | varchar(200) | NOT NULL                      |
| content_md  | text         | NOT NULL, default empty       |
| is_pinned   | boolean      | NOT NULL, default false       |
| is_archived | boolean      | NOT NULL, default false       |
| version     | integer      | NOT NULL, default 1, >= 1     |
| created_at  | timestamptz  | NOT NULL                      |
| updated_at  | timestamptz  | NOT NULL                      |
| deleted_at  | timestamptz  | NULL                          |

### 制約

- `char_length(title)` は1以上200以下
- `char_length(content_md)` は100,000以下
- `version` は1以上
- 削除済みメモは一覧の通常クエリから除外する
- アーカイブ済みメモは通常一覧から除外する
- ゴミ箱へ移動した時点で `is_pinned=false`

### インデックス

- `(user_id, deleted_at, is_archived, is_pinned, updated_at DESC, id)`
- `(user_id, created_at DESC, id)`
- `(user_id, lower(title))`

## 10.4 `tags`

| カラム          | 型          | 制約                          |
| --------------- | ----------- | ----------------------------- |
| id              | uuid        | PK                            |
| user_id         | text        | FK user.id, NOT NULL, CASCADE |
| name            | varchar(30) | NOT NULL                      |
| normalized_name | varchar(30) | NOT NULL                      |
| created_at      | timestamptz | NOT NULL                      |
| updated_at      | timestamptz | NOT NULL                      |

### 制約

- `(user_id, normalized_name)` UNIQUE
- タグ名は1文字以上30文字以下
- 1ユーザー100タグまで

## 10.5 `note_tags`

| カラム     | 型          | 制約                 |
| ---------- | ----------- | -------------------- |
| note_id    | uuid        | FK notes.id, CASCADE |
| tag_id     | uuid        | FK tags.id, CASCADE  |
| created_at | timestamptz | NOT NULL             |

- `(note_id, tag_id)` を複合主キーにする
- 1メモ10タグまで
- サービス層で、メモとタグの `user_id` が同じことを検証する

## 10.6 `user_preferences`

| カラム           | 型          | 制約                    |
| ---------------- | ----------- | ----------------------- |
| user_id          | text        | PK, FK user.id, CASCADE |
| theme            | varchar(10) | system/light/dark       |
| desktop_view     | varchar(20) | split/editor/preview    |
| editor_font_size | integer     | 12〜24                  |
| created_at       | timestamptz | NOT NULL                |
| updated_at       | timestamptz | NOT NULL                |

ユーザー作成後、初回アクセス時にデフォルト設定をUpsertする。

## 10.7 クォータ

- 1ユーザーのメモ上限: 500件。ゴミ箱を含む
- 1メモ本文: 100,000文字
- タイトル: 200文字
- 1ユーザーのタグ: 100件
- 1メモのタグ: 10件
- 検索文字列: 100文字
- 一覧1ページ: 30件

上限超過時は422または409を返し、UIへ日本語で理由を表示する。

---

# 11. 認証仕様

## 11.1 認証方式

Better Authのemail/password機能を使う。独自認証を実装しない。

- メール認証は必須にしない
- パスワード再設定メールはv1.0対象外
- パスワードはBetter Authの標準方式でハッシュ化
- セッションはDB保存
- CookieはHTTPOnly、Secure本番、SameSite=Lax
- CSRF・Origin検証を無効化しない
- `disableCSRFCheck` と `disableOriginCheck` は使用禁止

## 11.2 新規登録

入力:

- 表示名
- メールアドレス
- パスワード
- パスワード確認

検証:

- 表示名: trim後1〜50文字
- メール: trim、小文字化、254文字以下
- パスワード: 12〜128文字
- パスワード確認一致
- `REGISTRATION_ENABLED=false` の場合は登録不可
- 既存メールの有無を過度に詳細に漏らさない

成功:

- アカウント作成
- セッション作成
- `/notes` へ移動
- 初回メモを自動作成しない

## 11.3 ログイン

- メールアドレス
- パスワード
- 失敗メッセージは「メールアドレスまたはパスワードが正しくありません。」
- 認証の内部エラーを画面に出さない
- ログイン後は要求元の安全な内部URLへ戻す。外部URLリダイレクト禁止

## 11.4 レート制限

Better AuthのDB保存型レート制限を有効にする。

最低限:

- 全認証API: 60秒100回
- メールログイン: 60秒5回
- 新規登録: 10分3回
- パスワード変更: 10分5回
- アカウント削除: 10分3回

Vercel環境のIPヘッダーについて公式仕様を確認し、偽装可能な任意ヘッダーを盲目的に信頼しない。

## 11.5 セッション

- 有効期間: 7日
- 更新間隔: 1日
- 設定画面で現在のセッション以外を失効可能
- パスワード変更時は `revokeOtherSessions=true`
- ログアウト時は現在セッションを失効

## 11.6 アカウント削除

- 設定画面に危険操作として配置
- パスワードを再入力
- 確認文言 `DELETE` を入力
- Better Authのユーザー削除機能を利用
- `notes`, `tags`, `note_tags`, `user_preferences` はFK CASCADEで削除
- 成功後はログアウトし、トップページへ移動
- 復元不可と明記
- OAuth未実装のため、v1.0ではパスワード保有ユーザーのみ対象

## 11.7 認可

認証済みであることと、対象リソースの所有者であることを別々に確認する。

禁止:

```ts
const note = await getNoteById(noteId);
if (note.userId !== session.user.id) ...
```

推奨:

```sql
SELECT ...
FROM notes
WHERE id = :noteId
  AND user_id = :sessionUserId;
```

更新、削除も同じく `id` と `user_id` をWHERE条件に含める。

他人のリソース、存在しないリソースはどちらも404として扱う。

---

# 12. 画面とルーティング

| URL                  | 内容                         | 認証 |
| -------------------- | ---------------------------- | ---- |
| `/`                  | ランディングページ           | 不要 |
| `/sign-in`           | ログイン                     | 不要 |
| `/sign-up`           | 新規登録                     | 不要 |
| `/notes`             | 通常メモ一覧                 | 必須 |
| `/notes/[noteId]`    | メモ編集                     | 必須 |
| `/archive`           | アーカイブ一覧               | 必須 |
| `/trash`             | ゴミ箱                       | 必須 |
| `/settings/profile`  | 表示名・テーマ               | 必須 |
| `/settings/security` | パスワード・セッション       | 必須 |
| `/settings/data`     | エクスポート・アカウント削除 | 必須 |

## 12.1 認証済みレイアウト

サーバー側でセッションを取得する。未ログインなら `/sign-in?next=<内部URL>` へリダイレクトする。

`next` は相対パスのみ許可し、`//`, `http:`, `https:` 等を拒否する。

## 12.2 404

- 存在しないメモ
- 他人のメモ
- 不正なUUID
- 完全削除済みメモ

上記を同じ404画面にする。

---

# 13. UIデザイン仕様

## 13.1 方針

- 実務ツールらしい落ち着いた画面
- 装飾より可読性
- 外部フォントを使わず、system font stack
- 基本色はニュートラル
- アクセントはindigo系
- 色だけで保存状態やエラーを表さない
- 主要操作のタップ領域は44px以上
- 320px幅でも横スクロールを発生させない
- コードブロックとMarkdownテーブルだけ内部横スクロールを許可

## 13.2 ブレークポイント

- Mobile: 0〜767px
- Tablet: 768〜1279px
- Desktop: 1280px以上

## 13.3 Desktop 1280px以上

```text
┌────────────┬────────────────┬───────────────────────────────┐
│ App Nav    │ Note List      │ Workspace                     │
│ 220px      │ 320px          │ ┌─────────────┬─────────────┐ │
│            │                │ │ Editor      │ Preview     │ │
│            │                │ │             │             │ │
│            │                │ └─────────────┴─────────────┘ │
└────────────┴────────────────┴───────────────────────────────┘
```

- 左ナビは折りたたみ可能
- メモ一覧は幅280〜360pxでリサイズ不要
- ワークスペースは編集・プレビュー50:50
- プレビュー境界をドラッグして変更する機能は不要

## 13.4 Tablet 768〜1279px

```text
┌──────────┬─────────────────┬─────────────────────────────┐
│ Nav      │ Note List       │ Editor or Preview           │
│ compact  │ 300px           │ [編集] [プレビュー]         │
└──────────┴─────────────────┴─────────────────────────────┘
```

同時分割はしない。編集とプレビューをタブ切替する。

## 13.5 Mobile 767px以下

### 一覧

```text
┌──────────────────────────┐
│ Markdown Memo Cloud  ＋  │
├──────────────────────────┤
│ 検索                     │
├──────────────────────────┤
│ メモカード               │
│ メモカード               │
│ メモカード               │
├──────────────────────────┤
│ メモ  アーカイブ  設定   │
└──────────────────────────┘
```

### 編集

```text
┌──────────────────────────┐
│ ←  タイトル        保存済│
├──────────────────────────┤
│ [編集] [プレビュー]      │
├──────────────────────────┤
│                          │
│ エディタまたはプレビュー │
│                          │
├──────────────────────────┤
│ Markdownツールバー       │
└──────────────────────────┘
```

- 編集画面では下部ナビを隠してよい
- ツールバーはキーボードの上で見えるようにする
- `env(safe-area-inset-bottom)` 対応
- ブラウザバック時にローカル未保存内容がある場合、可能な範囲で警告
- スワイプジェスチャー独自実装は不要

## 13.6 ランディングページ

最低限:

- アプリ名とタグライン
- Markdown、端末同期、検索、セキュアな個人メモの説明
- 「無料で始める」
- 「ログイン」
- PCとスマホの画面をCSSで表現したプレビュー
- 技術スタックの簡潔な表示
- フッターにGitHubリンク用のプレースホルダーを設けるが、URL未確定時は非表示

## 13.7 空状態

- メモなし: 「最初のメモを作成」
- 検索結果なし: 検索条件解除
- アーカイブなし
- ゴミ箱なし
- タグなし

空白だけを表示しない。

---

# 14. Markdown仕様

## 14.1 対応記法

GitHub Flavored Markdown相当。

- 見出し
- 段落
- 改行
- 太字
- 斜体
- 取り消し線
- 箇条書き
- 番号付きリスト
- タスクリスト
- 引用
- インラインコード
- コードブロック
- 水平線
- リンク
- テーブル

## 14.2 HTML

生HTMLは描画しない。

- `rehype-raw` を使わない
- HTMLタグを文字列として扱うか無視する
- `rehype-sanitize` を必須にする

## 14.3 リンク

- `http`, `https`, `mailto` のみ
- `javascript:`, `data:`, `vbscript:` を拒否
- 外部リンクは `target="_blank"`
- `rel="noopener noreferrer"`
- 長いURLでレイアウトを崩さない

## 14.4 画像

v1.0ではMarkdown画像を外部から直接読み込まない。

```md
![代替テキスト](https://example.com/image.png)
```

は、プレビュー上で「外部画像: 代替テキスト」という安全なリンク表示へ変換する。ブラウザが外部画像URLへ自動アクセスしてはならない。

## 14.5 コード

- 言語指定があるコードブロックをハイライト
- 未知の言語でも通常コードとして表示
- コードブロックは横スクロール可
- コピー操作ボタンを付ける
- コピー成功をトーストまたは短い表示で通知

## 14.6 Markdownツールバー

- 見出し
- 太字
- 斜体
- 取り消し線
- 箇条書き
- 番号付き
- タスクリスト
- 引用
- インラインコード
- コードブロック
- リンク

選択範囲がある場合は囲み、ない場合は記法と例示文字を挿入する。挿入後のカーソル位置を自然にする。

---

# 15. メモ機能仕様

## 15.1 新規作成

- 「新規メモ」操作で即座にDBへ空メモを作成
- タイトル: `無題のメモ`
- 本文: 空
- version: 1
- 作成成功後 `/notes/{id}` へ移動
- 上限500件なら作成不可

## 15.2 一覧項目

各項目に表示:

- タイトル
- 本文から生成したプレーンテキスト抜粋、最大120文字
- タグ最大3件。超過は `+N`
- 更新日時
- ピンアイコン
- アーカイブ状態は対象画面でのみ
- 保存本文全体を一覧APIで返さない

## 15.3 並び順

デフォルト:

1. ピン留め `true`
2. `updated_at` 降順
3. `id` 降順

別ソート:

- 更新日時の新しい順
- 作成日時の新しい順
- タイトル昇順

## 15.4 ピン留め

- 通常メモだけ可能
- アーカイブ・ゴミ箱ではピン操作を表示しない
- ゴミ箱移動時に解除
- ピン留め件数上限は設けない

## 15.5 アーカイブ

- `is_archived=true`
- 通常一覧から除外
- アーカイブ一覧へ表示
- 戻すと `false`
- アーカイブ中も編集可能
- ゴミ箱へ移動可能

## 15.6 ゴミ箱

- `deleted_at=now`
- `is_pinned=false`
- 通常・アーカイブ一覧から除外
- ゴミ箱では編集不可
- 復元すると `deleted_at=null`, `is_archived=false`
- 復元先は常に通常一覧
- 自動削除はしない

## 15.7 完全削除

- ゴミ箱内だけで可能
- 確認ダイアログ必須
- タイトルを表示
- 「この操作は元に戻せません」
- DBから物理削除
- `note_tags` はCASCADE
- 成功後ゴミ箱一覧へ戻る

## 15.8 複製

- タイトル: 元タイトル + ` のコピー`
- 200文字を超える場合は切り詰め
- 本文とタグを複製
- ピン、アーカイブ、削除状態は引き継がない
- 新しいversionは1
- 成功後、複製したメモを開く

---

# 16. API仕様

すべて同一オリジンのCookie認証APIとする。外部公開APIとして設計しない。

## 16.1 共通成功レスポンス

```json
{
  "data": {}
}
```

204を使う場合は本文なし。

## 16.2 共通エラー

```json
{
  "error": {
    "code": "NOTE_CONFLICT",
    "message": "別の端末でこのメモが更新されました。",
    "details": {}
  }
}
```

`details` は安全な値だけにする。

## 16.3 ステータス

| HTTP | 用途                           |
| ---- | ------------------------------ |
| 200  | 取得・更新成功                 |
| 201  | 作成成功                       |
| 204  | 削除等の本文なし成功           |
| 400  | JSON形式、クエリ形式が不正     |
| 401  | 未認証                         |
| 404  | 存在しない、または所有者でない |
| 409  | version競合、一意制約競合      |
| 413  | ペイロード過大                 |
| 422  | 入力値またはクォータ違反       |
| 429  | レート制限                     |
| 500  | 予期しないサーバーエラー       |

## 16.4 エンドポイント

### `GET /api/notes`

Query:

- `view=active|archived|trash`
- `q`
- `tagId`
- `sort=updated|created|title`
- `cursor`
- `limit`。最大30

Response:

```json
{
  "data": {
    "items": [],
    "nextCursor": null
  }
}
```

### `POST /api/notes`

本文なし、または初期タイトルを受け取る。作成後のメモ概要を返す。

### `GET /api/notes/:noteId`

本文、タグ、versionを返す。所有者条件必須。

### `PATCH /api/notes/:noteId`

```json
{
  "title": "タイトル",
  "contentMd": "# 本文",
  "isPinned": false,
  "isArchived": false,
  "tagIds": [],
  "expectedVersion": 3,
  "clientMutationId": "uuid"
}
```

- 送信されないフィールドは変更しない
- 本文またはタイトル更新では `expectedVersion` 必須
- 成功時はversionを1増加
- 競合時は409

Response:

```json
{
  "data": {
    "id": "uuid",
    "version": 4,
    "updatedAt": "ISO8601",
    "clientMutationId": "uuid"
  }
}
```

### `DELETE /api/notes/:noteId`

ゴミ箱へ移動する。

### `POST /api/notes/:noteId/restore`

ゴミ箱から復元する。

### `DELETE /api/notes/:noteId/permanent`

物理削除。

### `POST /api/notes/:noteId/duplicate`

複製。

### `GET /api/notes/:noteId/export`

UTF-8 Markdownを返す。

### `GET /api/tags`

自分のタグを件数付きで返す。

### `POST /api/tags`

```json
{ "name": "学習" }
```

### `PATCH /api/tags/:tagId`

タグ名変更。重複は409。

### `DELETE /api/tags/:tagId`

タグを削除し、関連を解除する。メモ本体は削除しない。

### `GET /api/export`

全メモZIP。ゴミ箱は含めない。通常とアーカイブを含める。

### `GET /api/health`

```json
{
  "status": "ok",
  "database": "ok",
  "timestamp": "ISO8601"
}
```

シークレットやバージョン詳細を返さない。

---

# 17. 自動保存仕様

## 17.1 状態

```text
saved
dirty
saving
error
conflict
offline
```

画面には日本語で表示する。

- 保存済み
- 未保存
- 保存中…
- 保存に失敗しました
- 競合があります
- オフライン

## 17.2 デバウンス

- 最終入力から800ms後に保存
- Markdownプレビュー更新は150msデバウンス
- 同じ内容ならリクエストしない
- 保存中に新規入力があれば、保存完了後に最新内容を再保存
- 古いレスポンスで新しい状態を上書きしない
- `clientMutationId` またはシーケンス番号で応答順序を管理

## 17.3 手動保存

- `Ctrl+S`
- `Cmd+S`
- 保存ボタン

手動保存はデバウンスを待たず、最新内容を保存する。ブラウザのページ保存ダイアログを抑止する。

## 17.4 楽観的ロック

更新SQLは概念的に次とする。

```sql
UPDATE notes
SET
  title = :title,
  content_md = :content,
  version = version + 1,
  updated_at = now()
WHERE id = :noteId
  AND user_id = :userId
  AND version = :expectedVersion
RETURNING version, updated_at;
```

0件なら、存在確認をユーザー条件付きで行う。

- 存在しない: 404
- 存在し、version違い: 409

## 17.5 競合UI

409時は自動上書きしない。ダイアログを表示する。

選択肢:

1. **サーバー版を読み込む**
   - ローカル内容を失うことを確認
   - サーバー最新版へ置換

2. **ローカル内容を別メモとして保存**
   - 現在のローカル本文から新しいメモを作る
   - タイトル末尾に `（競合コピー）`
   - 元メモはサーバー最新版へ更新

3. **比較用にコピー**
   - ローカル本文をクリップボードへコピー
   - ダイアログは閉じない

「強制上書き」はv1.0に実装しない。

## 17.6 画面離脱

- 保存中またはdirty状態でページ離脱する場合、`beforeunload` を使える範囲で警告
- Next.js内の画面遷移では、まず即時保存を試す
- 保存に失敗した場合でもローカル下書きを残す
- ブラウザ制約上、必ず警告できると仮定しない

---

# 18. ローカル下書き復旧

## 18.1 保存先

`localStorage`

キー:

```text
mmc:draft:{userId}:{noteId}
```

値:

```json
{
  "title": "string",
  "contentMd": "string",
  "baseVersion": 3,
  "savedAt": "ISO8601"
}
```

## 18.2 書込み

- 入力後300msデバウンス
- dirty状態で保存
- サーバー保存成功後に削除
- ログアウト時に、現在ユーザーの下書きは削除しない
- アカウント削除成功時に、該当ユーザーの下書きを削除

## 18.3 復旧判定

メモ読込時に下書きがあり、次を満たす場合に確認ダイアログを出す。

- 下書きの内容がサーバー内容と異なる
- 下書き作成時刻がサーバー更新時刻より新しい、またはbaseVersionが異なる

選択肢:

- 下書きを復元
- サーバー版を使用
- 下書きをクリップボードへコピー

## 18.4 容量エラー

localStorage容量超過時はアプリを落とさず、「端末内の下書きを保存できませんでした」と表示する。サーバー保存は継続する。

---

# 19. 検索・タグ仕様

## 19.1 検索

検索対象:

- タイトル
- Markdown本文
- タグ名

方式:

- PostgreSQL `ILIKE`
- 日本語の部分一致を優先
- `%`, `_`, `\` を適切にエスケープ
- trim後空文字なら検索なし
- 最大100文字
- 入力後300msデバウンス
- URLのSearch Paramsへ反映し、再読込可能にする

規模上限が500メモのため、v1.0では全文検索拡張を使わない。

## 19.2 タグ正規化

1. Unicode NFKC
2. 前後空白除去
3. 連続空白を1個へ
4. 英字は小文字化した値を `normalized_name`
5. 表示は入力時の `name`

例:

- `Ｐｙｔｈｏｎ` → normalized `python`
- `仕事  メモ` → normalized `仕事 メモ`

## 19.3 タグ操作

- エディタ上部で追加・解除
- 新規タグ作成を同じUIから可能
- Enterで決定
- Escapeで閉じる
- 上限超過を明示
- 削除時に関連メモ件数を表示
- タグ削除はメモを削除しない

---

# 20. エクスポート仕様

## 20.1 単体Markdown

ファイル名:

```text
{sanitized-title}-{id-first-8}.md
```

使用禁止文字を `_` へ置換し、ファイル名全体を100文字以内にする。

内容:

```md
---
title: "タイトル"
createdAt: "2026-08-01T00:00:00.000Z"
updatedAt: "2026-08-01T00:00:00.000Z"
tags:
  - "学習"
archived: false
---

# 本文
```

YAML値を安全にエスケープする。本文は保存済みMarkdownをそのまま出力する。

## 20.2 全件ZIP

```text
markdown-memo-cloud-export-YYYYMMDD-HHmmss.zip
├─ manifest.json
└─ notes/
   ├─ note-a.md
   ├─ note-b.md
   └─ ...
```

`manifest.json`:

- formatVersion
- exportedAt
- appName
- noteCount
- 各ファイル名とnoteIdの対応

含める:

- 通常メモ
- アーカイブ

含めない:

- ゴミ箱
- 認証情報
- セッション
- パスワード
- ローカル下書き

レスポンス生成時に本文をログへ出さない。

---

# 21. エラー処理

## 21.1 利用者向け

- 日本語
- 次に取れる行動を示す
- 内部スタックトレースを表示しない
- DB名やSQLを表示しない

例:

| 状況     | 表示                                                         |
| -------- | ------------------------------------------------------------ |
| 通信失敗 | 保存できませんでした。接続を確認して再試行してください。     |
| 競合     | 別の端末で更新されています。内容を選択してください。         |
| 401      | セッションの有効期限が切れました。再度ログインしてください。 |
| 404      | メモが見つかりません。                                       |
| 上限     | メモの上限500件に達しました。                                |
| 本文過大 | 本文は100,000文字以内にしてください。                        |
| 429      | 操作が多すぎます。しばらくしてから再試行してください。       |

## 21.2 サーバーログ

構造化ログに含めてよいもの:

- timestamp
- level
- requestId
- route
- method
- status
- durationMs
- errorCode
- userIdの不可逆な短縮ハッシュ

含めてはいけないもの:

- メモタイトル
- メモ本文
- メールアドレス
- パスワード
- Cookie
- Authorization情報
- DB接続文字列
- Better Auth secret

---

# 22. セキュリティ要件

## 22.1 必須

- Better AuthのCSRF、Origin検証を有効
- すべての変更APIで同一オリジンを確認
- Cookie認証
- 所有者条件をSQLに含める
- Zodで入力検証
- Markdownをサニタイズ
- 生HTML無効
- 危険URLスキーム拒否
- UUID
- パラメータ化クエリ
- エラー情報最小化
- 本番Cookie Secure
- アカウント削除時の再認証
- 依存関係監査
- セキュリティヘッダー
- クリックジャッキング防止

## 22.2 HTTPヘッダー

Next.js設定で、少なくとも次を付ける。

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Content-Security-Policy`:
  - `default-src 'self'`
  - `object-src 'none'`
  - `base-uri 'self'`
  - `form-action 'self'`
  - `frame-ancestors 'none'`
  - Next.jsとCodeMirrorが動く最小のscript/style設定
  - 安易に `*` を使わない

厳格CSPがNext.jsの現行実装と衝突する場合、動作する最小構成を採用し、制約を `SECURITY.md` に記録する。

## 22.3 APIペイロード

- JSON以外の更新リクエストを拒否
- Content-Lengthが異常な場合は413
- 本文100,000文字
- タイトル200文字
- タグ30文字
- 配列数を上限検証
- 不明フィールドを許可しないZod strict object

## 22.4 依存関係

- `pnpm audit` の結果を確認
- High/Criticalは原則解消
- 解消不能なら影響範囲と緩和策を `SECURITY.md` に記録
- lockfileをコミット
- Dependabotを週次設定

---

# 23. アクセシビリティ

WCAG 2.2 AAを目標とする。

## 23.1 必須

- キーボードだけで主要操作可能
- フォーカスリングを消さない
- フォーカス順序が視覚順序と一致
- アイコンのみのボタンにaccessible name
- ラベルと入力を関連付け
- エラーを `aria-describedby`
- トーストは `aria-live`
- 保存状態は `aria-live="polite"`
- ダイアログはフォーカストラップ
- ダイアログを閉じたら元の要素へフォーカスを戻す
- 色だけで状態を示さない
- ライト・ダーク両方で十分なコントラスト
- タップ領域44px以上
- 見出し階層を守る
- `lang="ja"`
- 動きの軽減設定を尊重

## 23.2 CodeMirror

- エディタのラベルを提供
- Tabキーの扱いでキーボードトラップを作らない
- エディタからTabで外へ移動できる手段を説明
- スクリーンリーダーで最低限編集可能か手動確認

## 23.3 自動テスト

`@axe-core/playwright` で主要画面に重大・深刻な違反がないこと。

---

# 24. パフォーマンス

## 24.1 目標

本番相当の通常通信で:

- 初期一覧表示が不必要に巨大でない
- 一覧APIは本文全体を返さない
- エディタを必要画面だけで読み込む
- 入力中に毎回DBへ送らない
- プレビュー再計算を150msデバウンス
- 不要なポーリングをしない
- N+1クエリを避ける

## 24.2 実装

- CodeMirrorはdynamic import
- 一覧30件
- cursor pagination
- タグ件数は集約クエリ
- 本文抜粋はSQLまたはサーバー側で上限付き生成
- 認証済みページは共有キャッシュしない
- Vercel RuntimeでDBクライアントをリクエストごとに大量生成しない
- postgres.jsはNeon pooled URLを使い、serverless向けの安全な接続数に抑える
- マイグレーションはdirect URL

## 24.3 Web Vitals

開発終了時にLighthouseを実行し、結果を `FINAL_REPORT.md` に記録する。スコアだけを目的に機能を壊さない。

---

# 25. キーボードショートカット

| 操作                | Windows/Linux | macOS       |
| ------------------- | ------------- | ----------- |
| 保存                | Ctrl+S        | Cmd+S       |
| 新規メモ            | Ctrl+N        | Cmd+N       |
| 検索へ移動          | Ctrl+K        | Cmd+K       |
| 編集/プレビュー切替 | Ctrl+Shift+V  | Cmd+Shift+V |
| ダイアログを閉じる  | Esc           | Esc         |

入力欄内でブラウザ標準操作を不必要に奪わない。ショートカット一覧をヘルプダイアログで確認可能にする。

---

# 26. テスト仕様

## 26.1 テスト原則

- 本番DBを使わない
- 各テストが他テストの順番に依存しない
- 時刻依存はfake timerまたは許容範囲を明示
- E2Eは共有テストDBをリセット
- Playwright workerは原則1
- 不安定な固定sleepを避ける
- data-testidはアクセシブルなlocatorで代替できない場合だけ使う

## 26.2 Unit

最低限:

- タグ正規化
- ファイル名サニタイズ
- Markdown外部画像の安全変換
- URLスキーム判定
- Zod validators
- cursor encode/decode
- エラーマッピング
- next URLの安全性
- ローカル下書き比較
- 自動保存state reducer
- 競合レスポンス処理

## 26.3 Integration

DockerのテストDBを使う。

- メモ作成
- メモ500件上限
- 所有者条件付き取得
- version一致更新
- version不一致409相当
- ゴミ箱・復元
- 完全削除CASCADE
- タグ重複
- 他ユーザーのタグ付与拒否
- 検索
- ページネーション
- アカウント削除CASCADE
- DBレート制限テーブル

## 26.4 E2E

### AUTH-001 新規登録

1. 新規登録
2. `/notes` へ移動
3. リロード後もログイン維持

### AUTH-002 ログイン・ログアウト

1. 既存ユーザーでログイン
2. ログアウト
3. `/notes` へ直接アクセス
4. ログインへ移動

### AUTH-003 パスワード変更

1. 現在パスワードを入力
2. 新パスワードへ変更
3. 再ログイン成功

### NOTE-001 作成・保存

1. 新規メモ
2. タイトルとMarkdown本文入力
3. 保存済み表示
4. リロード
5. 内容維持

### NOTE-002 Markdown

見出し、太字、リスト、チェック、テーブル、コードがプレビューされる。

### NOTE-003 自動保存失敗

APIを一時的に失敗させ、エラー表示と再試行を確認する。

### NOTE-004 競合

2コンテキストで同じメモを開き、一方を保存後、他方が409になること。ローカル内容を別メモとして保存できること。

### NOTE-005 ローカル復旧

未保存下書きをlocalStorageへ残し、再読込後に復旧ダイアログを確認。

### NOTE-006 ピン・アーカイブ・ゴミ箱

それぞれの一覧移動と復元を確認。

### NOTE-007 検索・タグ

日本語部分一致、タグ作成、絞り込み。

### NOTE-008 エクスポート

単体MDとZIPをダウンロードし、内容とファイル名を確認。

### AUTHZ-001 他人のメモ

利用者AのメモIDを利用者BでGET、PATCH、DELETEし、すべて404。

### MOBILE-001 375x812

- 横スクロールなし
- 一覧から編集
- 編集・プレビュー切替
- ツールバー操作
- 保存状態確認

### A11Y-001

主要ページでaxeのcritical/serious違反なし。

## 26.5 ブラウザ

CI:

- Chromium
- WebKit

ローカル任意:

- Firefox

モバイル:

- Mobile Safari相当
- Android Chrome相当

---

# 27. CI仕様

`.github/workflows/ci.yml`

## 27.1 Trigger

- pull_request
- mainへのpush

## 27.2 PostgreSQL service

- `postgres:16-alpine`
- healthcheck
- テスト専用ユーザーとDB

## 27.3 手順

1. Checkout
2. Node 24
3. pnpmセットアップ
4. `pnpm install --frozen-lockfile`
5. Playwright browser install
6. DB migration
7. `pnpm format:check`
8. `pnpm lint`
9. `pnpm typecheck`
10. `pnpm test:coverage`
11. `pnpm build`
12. `pnpm test:e2e`
13. 失敗時Playwright reportをartifact化

## 27.4 必須成功

mainへマージ可能と判断するには全ジョブ成功が必要。

---

# 28. package.json scripts

最低限:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:studio": "drizzle-kit studio",
    "db:seed": "tsx db/seed.ts",
    "db:reset:test": "tsx scripts/reset-test-db.ts",
    "verify": "pnpm format:check && pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm build && pnpm test:e2e"
  }
}
```

現行ライブラリ事情によりコマンドを調整してよいが、同等の検査を維持する。

---

# 29. 実装フェーズ

Codexは `docs/progress.md` に以下をチェックリストとしてコピーし、進捗を更新する。

## Phase 0: リポジトリ監査

- 現在ディレクトリの確認
- 既存ファイルがある場合は破壊前に調査
- Git状態確認
- Node、pnpm、Docker確認
- 本書を `SPEC.md` へ配置
- 作業計画を `docs/progress.md` に作成

完了条件:

- 既存資産を誤削除していない
- 実行環境の不足を記録

## Phase 1: プロジェクト初期化

- Next.js App Router
- TypeScript
- Tailwind
- ESLint
- pnpm
- 基本ディレクトリ
- Prettier
- `.gitignore`
- `.env.example`
- Docker Compose

検証:

```bash
pnpm lint
pnpm typecheck
pnpm build
docker compose config
```

## Phase 2: DB・Drizzle

- postgres.js
- Drizzle
- 開発DBとテストDB
- スキーマ
- マイグレーション
- seed
- repository基盤
- DB接続ヘルスチェック

検証:

- DB起動
- migrate
- seed
- integration test初期セット

## Phase 3: Better Auth

- auth server
- Drizzle adapter
- auth route
- auth client
- DB rate limit
- signup
- signin
- signout
- server session helper
- route protection
- account settings基盤

検証:

- auth unit/integration
- AUTH-001
- AUTH-002

## Phase 4: デザインシステム・App Shell

- shadcn/ui
- theme
- navigation
- desktop/tablet/mobile layout
- loading
- error
- empty state
- toast
- dialogs

検証:

- 320px、375px、768px、1280px、1440px
- キーボードナビ
- screenshotを `docs/screenshots/` に保存

## Phase 5: メモCRUD

- list
- create
- detail
- update
- duplicate
- pin
- archive
- trash
- restore
- permanent delete
- cursor pagination

検証:

- NOTE-001
- NOTE-006
- AUTHZ-001

## Phase 6: Markdown Editor

- CodeMirror
- toolbar
- react-markdown
- GFM
- sanitize
- external image blocking
- code copy
- desktop split
- mobile tab

検証:

- NOTE-002
- XSS攻撃文字列の手動・自動確認

## Phase 7: 自動保存・復旧・競合

- autosave hook
- save state
- manual save
- version lock
- localStorage draft
- recovery dialog
- conflict dialog
- copy as new note
- beforeunload

検証:

- NOTE-003
- NOTE-004
- NOTE-005

## Phase 8: 検索・タグ

- search params
- ILIKE
- Japanese substring
- tag CRUD
- normalization
- filters
- sort

検証:

- NOTE-007
- クォータ
- 重複

## Phase 9: 設定・エクスポート

- profile
- theme sync
- password change
- session revoke
- single export
- ZIP export
- account delete

検証:

- AUTH-003
- NOTE-008
- account cascade test

## Phase 10: セキュリティ・アクセシビリティ

- headers
- origin validation
- authorization audit
- log audit
- axe
- keyboard
- contrast
- dialog focus
- payload limits

成果物:

- `SECURITY.md`
- `docs/manual-test-checklist.md`

## Phase 11: CI・文書

- GitHub Actions
- Dependabot
- README
- ARCHITECTURE
- TESTING
- DEPLOYMENT
- OPERATOR_ACTIONS
- CHANGELOG
- ADR整理

## Phase 12: 最終検証

```bash
docker compose up -d
pnpm db:reset:test
pnpm verify
```

追加:

- Lighthouse
- 主要画面スクリーンショット
- 本番用環境変数チェック
- 本番デプロイ可能ならデプロイ
- 本番スモークテスト
- `FINAL_REPORT.md`

---

# 30. Vercel・Neonデプロイ仕様

## 30.1 無料運用方針

- Vercel Hobby
- Neon Free
- `vercel.app` ドメイン
- 外部メールサービスなし
- 画像ストレージなし
- 外部分析なし
- バックグラウンドCronなし
- 大容量ファイルなし

無料枠・利用規約は変わり得るため、デプロイ時に公式ページを再確認する。アプリ内に課金機能を入れない。

## 30.2 Neon

利用者またはCodexが権限を持つ場合:

1. Neon project作成
2. PostgreSQL database作成
3. Production branch
4. 必要ならDevelopment branch
5. Runtime用pooled URL取得
6. Migration用direct URL取得
7. `DATABASE_URL`
8. `DATABASE_URL_DIRECT`

マイグレーションはdirect URLを使う。アプリ実行はpooled URLを使う。

## 30.3 Vercel

1. GitHubリポジトリをImport
2. Framework: Next.js
3. Install: `pnpm install`
4. Build: `pnpm build`
5. Environment Variables設定
6. Production URL確定
7. `BETTER_AUTH_URL` と `NEXT_PUBLIC_APP_URL` を確定URLへ
8. DB migrationを一度実行
9. 再デプロイ

## 30.4 本番環境変数

- `DATABASE_URL`
- `DATABASE_URL_DIRECT` はビルド時に不要ならVercelへ置かず、管理端末のみに保管してもよい
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`
- `NEXT_PUBLIC_APP_URL`
- `APP_ENV=production`
- `REGISTRATION_ENABLED=true`

## 30.5 マイグレーション

Vercel build中に自動マイグレーションしない。

理由:

- 複数デプロイ競合
- Previewが本番DBを変更する危険
- 失敗時の制御不足

`DEPLOYMENT.md` に一回限りの明確な手順を書く。

## 30.6 デプロイ後スモークテスト

- `/`
- `/sign-up`
- 新規登録
- メモ作成
- 自動保存
- リロード
- Markdownプレビュー
- ログアウト・再ログイン
- モバイル表示
- `/api/health`
- 他人のメモ404
- エクスポート
- アカウント削除は専用テストアカウントで確認

---

# 31. 必須ドキュメント

## README.md

- 概要
- スクリーンショット
- 特徴
- 技術スタック
- ローカル起動
- テスト
- デプロイ概要
- セキュリティ上の注意
- AI開発について
- ライセンス

## ARCHITECTURE.md

- レイヤー
- データフロー
- 認証・認可
- 自動保存
- 競合処理
- DB接続
- 主要判断

## SECURITY.md

- 脅威モデル
- XSS
- CSRF
- 認証
- 認可
- レート制限
- 秘密情報
- ログ
- 既知の制約
- 脆弱性報告方法

## TESTING.md

- テスト分類
- 起動方法
- test DB
- E2E
- CI
- 既知のflaky回避策

## DEPLOYMENT.md

- Neon
- pooled/direct
- Vercel
- env
- migration
- rollback
- smoke test

## OPERATOR_ACTIONS.md

Codexが実行できなかった外部作業だけを書く。未完了チェックボックス形式。

## CHANGELOG.md

Keep a Changelog形式。v1.0.0。

## FINAL_REPORT.md

- 完成判定
- 実装済み機能
- 変更した仕様とADR
- テストコマンドと結果
- Coverage
- Lighthouse
- E2E結果
- 本番URL
- 未完了外部作業
- 既知の制限
- 次期候補

---

# 32. Git運用

## 32.1 ブランチ

単独開発ではmainへ直接コミットしてもよいが、Codexはフェーズ単位で小さくコミットする。

推奨コミット例:

```text
chore: initialize Next.js project
feat: add database schema and migrations
feat: implement email password authentication
feat: add responsive application shell
feat: implement note CRUD
feat: add Markdown editor and preview
feat: add autosave and conflict handling
feat: add search and tags
test: add Playwright end-to-end coverage
docs: complete deployment and security guides
```

## 32.2 禁止

- `.env`
- テスト動画や巨大なreportの常時コミット
- node_modules
- Playwright browser binaries
- DB volume
- 本番データ
- シークレット

---

# 33. Definition of Done

各機能は、次をすべて満たして初めて完了。

- 仕様どおりに動く
- エラー状態がある
- ローディング状態がある
- 空状態がある
- モバイルで動く
- キーボードで操作できる
- 認可がある
- 入力検証がある
- 必要なテストがある
- 型エラーなし
- Lintエラーなし
- ドキュメント更新
- TODOなし
- コンソールエラーなし

---

# 34. 最終受け入れ条件

## 34.1 機能

- [ ] 新規登録できる
- [ ] ログインできる
- [ ] ログアウトできる
- [ ] 表示名を変更できる
- [ ] パスワードを変更できる
- [ ] 他セッションを失効できる
- [ ] アカウント削除できる
- [ ] メモ作成できる
- [ ] Markdown編集できる
- [ ] プレビューできる
- [ ] 自動保存できる
- [ ] 手動保存できる
- [ ] リロード後も内容が残る
- [ ] ローカル下書きを復旧できる
- [ ] 競合を検出できる
- [ ] 競合ローカル版を別メモにできる
- [ ] ピン留めできる
- [ ] アーカイブできる
- [ ] ゴミ箱へ移動できる
- [ ] 復元できる
- [ ] 完全削除できる
- [ ] 複製できる
- [ ] 日本語検索できる
- [ ] タグ操作できる
- [ ] 単体MDを出力できる
- [ ] 全件ZIPを出力できる
- [ ] ライト・ダーク切替できる

## 34.2 セキュリティ

- [ ] 他人のメモはGET不可
- [ ] 他人のメモは更新不可
- [ ] 他人のメモは削除不可
- [ ] XSSテスト文字列が実行されない
- [ ] JavaScript URLが無効
- [ ] 外部画像が自動取得されない
- [ ] CSRF/Origin検証を無効化していない
- [ ] シークレットがGitにない
- [ ] 本文がログにない
- [ ] 認証APIにレート制限がある

## 34.3 UI

- [ ] 320pxで横スクロールなし
- [ ] 375pxで主要操作可能
- [ ] 768pxでタブ切替可能
- [ ] 1280pxで分割表示
- [ ] iOS safe area対応
- [ ] タップ領域44px
- [ ] 保存状態が文字で分かる
- [ ] ダイアログのフォーカス管理
- [ ] axe重大違反なし

## 34.4 品質

- [ ] `pnpm install --frozen-lockfile`
- [ ] `pnpm format:check`
- [ ] `pnpm lint`
- [ ] `pnpm typecheck`
- [ ] `pnpm test:coverage`
- [ ] `pnpm build`
- [ ] `pnpm test:e2e`
- [ ] `pnpm verify`
- [ ] GitHub Actions成功
- [ ] READMEで再現可能
- [ ] FINAL_REPORT完成

---

# 35. 将来拡張

v1.0完了後だけ検討する。

## v1.1候補

- Google OAuth
- メール確認
- パスワードリセット
- 編集履歴
- 差分表示
- 公開共有リンク
- インポート
- コマンドパレット

## v1.2候補

- PWA
- オフラインキュー
- フォルダ
- メモ間リンク
- PostgreSQL検索強化
- Mermaid
- 数式

将来機能を理由にv1.0を複雑化しない。

---

# 36. AI開発記録

ポートフォリオとして、次をREADMEまたは `docs/ai-development.md` に残す。

- この仕様書をCodexへ渡したこと
- Codexが実装した範囲
- 人間が決めた要件
- テストが検出した不具合
- Codexが修正した例
- ADRで変更した判断
- 最終テスト結果
- AI出力をテストとレビューで統制した説明

「AIに丸投げした」ではなく、「仕様と自動検証によりAIエージェントを制御した」ことを示す。

---

# 37. 公式リファレンス

実装時は必ず現行の公式ドキュメントを優先する。

- Next.js App Router: https://nextjs.org/docs/app
- Next.js installation: https://nextjs.org/docs/app/getting-started/installation
- Neon documentation: https://neon.com/docs
- Neon connection pooling: https://neon.com/docs/connect/connection-pooling
- Neon + Vercel: https://neon.com/docs/guides/vercel-manual
- Drizzle ORM: https://orm.drizzle.team/docs
- Better Auth installation: https://better-auth.com/docs/installation
- Better Auth Next.js: https://better-auth.com/docs/integrations/next
- Better Auth Drizzle adapter: https://better-auth.com/docs/adapters/drizzle
- Better Auth email/password: https://better-auth.com/docs/authentication/email-password
- Better Auth security: https://better-auth.com/docs/reference/security
- Better Auth rate limit: https://better-auth.com/docs/concepts/rate-limit
- Playwright: https://playwright.dev/docs/intro
- Tailwind CSS + Next.js: https://tailwindcss.com/docs/installation/framework-guides/nextjs

---

# 38. Codexの最終出力

すべて完了後、チャットまたはターミナル出力で次だけを簡潔に報告する。

1. 完成したか
2. `pnpm verify` の結果
3. 本番URL
4. ローカル起動コマンド
5. 外部作業が残る場合は `OPERATOR_ACTIONS.md` の項目
6. 主要な既知の制約
7. `FINAL_REPORT.md` の場所

テストが失敗した状態で「完成」と報告してはならない。
