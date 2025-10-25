import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

/**
 * SQLiteデータベースへの接続
 * sqlite.db ファイルに保存されます
 */
const sqlite = new Database('sqlite.db');

/**
 * Drizzle ORMのインスタンス
 * データベース操作に使用します
 */
export const db = drizzle(sqlite, { schema });

