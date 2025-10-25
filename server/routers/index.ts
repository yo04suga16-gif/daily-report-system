import { router, publicProcedure } from '../trpc';
import { z } from 'zod';
import { dailyReportsRouter } from './dailyReports';

/**
 * メインのtRPCルーター
 * すべてのAPIエンドポイントをここに集約します
 */
export const appRouter = router({
  // テスト用のエンドポイント
  hello: publicProcedure
    .input(z.object({ name: z.string().optional() }))
    .query(({ input }) => {
      return {
        message: `こんにちは、${input.name || 'ゲスト'}さん!`,
      };
    }),
  
  // 日報関連のAPI
  dailyReports: dailyReportsRouter,
});

// TypeScript用の型定義をエクスポート
export type AppRouter = typeof appRouter;

