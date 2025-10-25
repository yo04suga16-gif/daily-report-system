# 日報管理システム

React + Express + tRPC + SQLite を使った日報管理システムです。

## 機能

- 日報の登録・編集・削除
- タスクの複数登録
- 勤務時間の自動計算
- 検索・フィルタリング
- 月間集計

## 技術スタック

- **フロントエンド:** React, TypeScript, Vite, Tailwind CSS
- **バックエンド:** Express, tRPC
- **データベース:** SQLite (Drizzle ORM)

## ローカル開発

### インストール

```bash
npm install
```

### データベースのマイグレーション

```bash
npm run db:migrate
```

### 開発サーバーの起動

```bash
# バックエンド
npm run dev:server

# フロントエンド
npm run dev:client
```

## ビルド

```bash
npm run build
```

## ライセンス

MIT

