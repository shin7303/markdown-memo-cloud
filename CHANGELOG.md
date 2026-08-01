# Changelog

All notable changes are documented in this file.

## [1.0.0] - 2026-08-01

### Added

- Markdown Memo Cloudの認証、メモ、タグ、エクスポート、レスポンシブUI
- PostgreSQL/Drizzle migration、Docker Compose、CI、テスト、デプロイ文書
- Cursorページング、サーバー検索・ソート、タグ操作、ゴミ箱操作
- axe/contrast E2E、PostgreSQL結合テスト、ランディングページ画像

### Fixed

- アカウント削除と「他の端末をログアウト」のBetter Auth設定
- chunked JSONのサイズ上限、全件エクスポートのN+1クエリ、タグDBエラーの誤分類
- 本番用認証secret／URL未設定時に安全側で停止する検証
