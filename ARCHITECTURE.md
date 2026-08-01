# Architecture

ブラウザはApp RouterのServer Componentsで初期データを取得し、Client Componentsが編集・保存を担当します。Route Handlerはセッション、Origin、Zodを検証してApplication Serviceへ渡し、ServiceだけがRepositoryを通じてDrizzleを操作します。

すべてのメモ取得・更新・削除はSQL条件に`user_id`を含めます。自動保存は800msデバウンス、`version`条件付き更新、409競合時は上書きせずサーバー版読込・別メモ保存・コピーを提示します。下書きはユーザーIDとメモIDを含むlocalStorageキーへ保存します。

postgres.jsはアプリ実行に`DATABASE_URL`（Neonではpooled URL）を使い、Drizzle migrationは`DATABASE_URL_DIRECT`を使います。認証済み画面とAPIは動的・no-store相当で共有キャッシュしません。
