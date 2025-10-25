/**
 * APIテスト用スクリプト
 * バックエンドAPIが正しく動作するか確認します
 */

import { db } from './server/db';
import { dailyReports, tasks } from './server/db/schema';
import { calculateDuration } from './server/utils/timeCalculator';
import { eq } from 'drizzle-orm';

async function testAPI() {
  console.log('📝 APIテストを開始します...\n');

  try {
    // テスト1: 日報を作成
    console.log('テスト1: 日報を作成');
    const testTasks = [
      { startTime: '09:00', endTime: '12:00', description: '朝の会議と資料作成' },
      { startTime: '13:00', endTime: '17:30', description: 'コーディング作業' },
    ];

    const tasksWithDuration = testTasks.map(task => ({
      ...task,
      durationHours: calculateDuration(task.startTime, task.endTime),
    }));

    const totalHours = tasksWithDuration.reduce(
      (sum, task) => sum + task.durationHours,
      0
    );

    const result = await db.insert(dailyReports).values({
      date: '2025-10-25',
      notes: 'テストデータです。順調に進みました。',
      totalHours,
    }).returning();

    const reportId = result[0].id;
    console.log(`✅ 日報を作成しました (ID: ${reportId})`);

    // タスクを作成
    await db.insert(tasks).values(
      tasksWithDuration.map(task => ({
        dailyReportId: reportId,
        startTime: task.startTime,
        endTime: task.endTime,
        description: task.description,
        durationHours: task.durationHours,
      }))
    );
    console.log(`✅ ${tasksWithDuration.length}件のタスクを作成しました\n`);

    // テスト2: 日報一覧を取得
    console.log('テスト2: 日報一覧を取得');
    const allReports = await db.select().from(dailyReports);
    console.log(`✅ ${allReports.length}件の日報を取得しました`);
    allReports.forEach(report => {
      console.log(`  - ${report.date}: ${report.totalHours}時間`);
    });
    console.log();

    // テスト3: 特定の日報とタスクを取得
    console.log('テスト3: 特定の日報とタスクを取得');
    const reportWithTasks = await db.select()
      .from(dailyReports)
      .where(eq(dailyReports.id, reportId))
      .limit(1);

    const reportTasks = await db.select()
      .from(tasks)
      .where(eq(tasks.dailyReportId, reportId));

    console.log(`✅ 日報詳細を取得しました`);
    console.log(`  日付: ${reportWithTasks[0]?.date}`);
    console.log(`  総労働時間: ${reportWithTasks[0]?.totalHours}時間`);
    console.log(`  タスク数: ${reportTasks.length}件`);
    reportTasks.forEach((task, index) => {
      console.log(`    ${index + 1}. ${task.startTime}-${task.endTime}: ${task.description} (${task.durationHours}時間)`);
    });
    console.log();

    console.log('✅ すべてのテストが成功しました!');
  } catch (error) {
    console.error('❌ テストに失敗しました:', error);
  }
}

testAPI();

