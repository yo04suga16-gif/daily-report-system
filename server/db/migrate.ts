import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';

/**
 * データベースマイグレーションスクリプト
 * drizzleフォルダ内のマイグレーションファイルを実行してテーブルを作成します
 */

const sqlite = new Database('sqlite.db');
const db = drizzle(sqlite);

async function main() {
  console.log('マイグレーションを開始します...');
  
  try {
    // drizzleフォルダ内のマイグレーションを実行
    migrate(db, { migrationsFolder: 'drizzle' });
    console.log('✅ マイグレーションが完了しました!');
  } catch (error) {
    console.error('❌ マイグレーションに失敗しました:', error);
    process.exit(1);
  }
  
  sqlite.close();
}

main();

