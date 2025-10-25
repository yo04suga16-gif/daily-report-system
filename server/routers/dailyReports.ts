import { router, publicProcedure } from '../trpc';
import { z } from 'zod';
import { db } from '../db';
import { dailyReports, tasks } from '../db/schema';
import { eq, desc, and, gte, lte, sql } from 'drizzle-orm';
import { calculateDuration } from '../utils/timeCalculator';

/**
 * 日報関連のAPIルーター
 */
export const dailyReportsRouter = router({
  /**
   * 日報一覧を取得
   * オプション: 日付範囲でフィルタリング
   */
  list: publicProcedure
    .input(z.object({
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    }))
    .query(async ({ input }) => {
      let query = db.select().from(dailyReports);
      
      // 日付範囲でフィルタリング
      if (input.startDate && input.endDate) {
        query = query.where(
          and(
            gte(dailyReports.date, input.startDate),
            lte(dailyReports.date, input.endDate)
          )
        ) as any;
      } else if (input.startDate) {
        query = query.where(gte(dailyReports.date, input.startDate)) as any;
      } else if (input.endDate) {
        query = query.where(lte(dailyReports.date, input.endDate)) as any;
      }
      
      // 日付の降順で取得
      const reports = await query.orderBy(desc(dailyReports.date));
      return reports;
    }),

  /**
   * 特定の日報を取得(タスク込み)
   */
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      // 日報を取得
      const report = await db.select()
        .from(dailyReports)
        .where(eq(dailyReports.id, input.id))
        .limit(1);
      
      if (report.length === 0) {
        throw new Error('日報が見つかりません');
      }
      
      // 関連するタスクを取得
      const reportTasks = await db.select()
        .from(tasks)
        .where(eq(tasks.dailyReportId, input.id))
        .orderBy(tasks.startTime);
      
      return {
        ...report[0],
        tasks: reportTasks,
      };
    }),

  /**
   * 日付で日報を取得(タスク込み)
   */
  getByDate: publicProcedure
    .input(z.object({ date: z.string() }))
    .query(async ({ input }) => {
      // 日報を取得
      const report = await db.select()
        .from(dailyReports)
        .where(eq(dailyReports.date, input.date))
        .limit(1);
      
      if (report.length === 0) {
        return null;
      }
      
      // 関連するタスクを取得
      const reportTasks = await db.select()
        .from(tasks)
        .where(eq(tasks.dailyReportId, report[0].id))
        .orderBy(tasks.startTime);
      
      return {
        ...report[0],
        tasks: reportTasks,
      };
    }),

  /**
   * 新規日報を作成
   */
  create: publicProcedure
    .input(z.object({
      date: z.string(),
      notes: z.string().optional(),
      tasks: z.array(z.object({
        startTime: z.string(),
        endTime: z.string(),
        description: z.string(),
      })),
    }))
    .mutation(async ({ input }) => {
      // タスクの対応時間を計算
      const tasksWithDuration = input.tasks.map(task => {
        const duration = calculateDuration(task.startTime, task.endTime);
        return {
          ...task,
          durationHours: duration,
        };
      });
      
      // 総労働時間を計算
      const totalHours = tasksWithDuration.reduce(
        (sum, task) => sum + task.durationHours,
        0
      );
      
      // 日報を作成
      const result = await db.insert(dailyReports).values({
        date: input.date,
        notes: input.notes || '',
        totalHours,
      }).returning();
      
      const reportId = result[0].id;
      
      // タスクを作成
      if (tasksWithDuration.length > 0) {
        await db.insert(tasks).values(
          tasksWithDuration.map(task => ({
            dailyReportId: reportId,
            startTime: task.startTime,
            endTime: task.endTime,
            description: task.description,
            durationHours: task.durationHours,
          }))
        );
      }
      
      return { id: reportId, message: '日報を作成しました' };
    }),

  /**
   * 日報を更新
   */
  update: publicProcedure
    .input(z.object({
      id: z.number(),
      date: z.string(),
      notes: z.string().optional(),
      tasks: z.array(z.object({
        startTime: z.string(),
        endTime: z.string(),
        description: z.string(),
      })),
    }))
    .mutation(async ({ input }) => {
      // 既存のタスクを削除
      await db.delete(tasks).where(eq(tasks.dailyReportId, input.id));
      
      // タスクの対応時間を計算
      const tasksWithDuration = input.tasks.map(task => {
        const duration = calculateDuration(task.startTime, task.endTime);
        return {
          ...task,
          durationHours: duration,
        };
      });
      
      // 総労働時間を計算
      const totalHours = tasksWithDuration.reduce(
        (sum, task) => sum + task.durationHours,
        0
      );
      
      // 日報を更新
      await db.update(dailyReports)
        .set({
          date: input.date,
          notes: input.notes || '',
          totalHours,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(dailyReports.id, input.id));
      
      // 新しいタスクを作成
      if (tasksWithDuration.length > 0) {
        await db.insert(tasks).values(
          tasksWithDuration.map(task => ({
            dailyReportId: input.id,
            startTime: task.startTime,
            endTime: task.endTime,
            description: task.description,
            durationHours: task.durationHours,
          }))
        );
      }
      
      return { message: '日報を更新しました' };
    }),

  /**
   * 日報を削除
   */
  delete: publicProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      // 日報を削除(タスクは自動的に削除される: CASCADE)
      await db.delete(dailyReports).where(eq(dailyReports.id, input.id));
      return { message: '日報を削除しました' };
    }),

  /**
   * 月間の総労働時間を集計
   */
  getMonthlyTotal: publicProcedure
    .input(z.object({
      year: z.number(),
      month: z.number(),
    }))
    .query(async ({ input }) => {
      const startDate = `${input.year}-${String(input.month).padStart(2, '0')}-01`;
      const endDate = `${input.year}-${String(input.month).padStart(2, '0')}-31`;
      
      const result = await db.select({
        total: sql<number>`SUM(${dailyReports.totalHours})`,
        count: sql<number>`COUNT(*)`,
      })
        .from(dailyReports)
        .where(
          and(
            gte(dailyReports.date, startDate),
            lte(dailyReports.date, endDate)
          )
        );
      
      return {
        totalHours: result[0]?.total || 0,
        reportCount: result[0]?.count || 0,
      };
    }),
});

