import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

/**
 * daily_reports テーブル
 * 1日分の日報を管理するテーブル
 */
export const dailyReports = sqliteTable('daily_reports', {
  // 日報ID (自動採番)
  id: integer('id').primaryKey({ autoIncrement: true }),
  
  // 日付 (YYYY-MM-DD形式、例: 2025-10-25)
  // 1日1件のみ登録可能 (UNIQUE制約)
  date: text('date').notNull().unique(),
  
  // その日の気づき・感想 (任意)
  notes: text('notes'),
  
  // 総労働時間 (時間単位、例: 8.5 = 8時間30分)
  totalHours: real('total_hours').notNull().default(0),
  
  // 作成日時 (自動設定)
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  
  // 更新日時 (自動設定)
  updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
});

/**
 * tasks テーブル
 * 1日の中の各タスクを管理するテーブル
 */
export const tasks = sqliteTable('tasks', {
  // タスクID (自動採番)
  id: integer('id').primaryKey({ autoIncrement: true }),
  
  // どの日報に属するか (外部キー)
  dailyReportId: integer('daily_report_id')
    .notNull()
    .references(() => dailyReports.id, { onDelete: 'cascade' }),
  
  // 開始時刻 (HH:MM形式、例: 09:00)
  startTime: text('start_time').notNull(),
  
  // 終了時刻 (HH:MM形式、例: 12:00)
  endTime: text('end_time').notNull(),
  
  // タスクの説明
  description: text('description').notNull(),
  
  // 対応時間 (時間単位、自動計算、例: 3.0 = 3時間)
  durationHours: real('duration_hours').notNull(),
  
  // 作成日時 (自動設定)
  createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
});

// TypeScript用の型定義をエクスポート
export type DailyReport = typeof dailyReports.$inferSelect;
export type NewDailyReport = typeof dailyReports.$inferInsert;
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;

