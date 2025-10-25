import { initTRPC } from '@trpc/server';

/**
 * tRPCの初期化
 * APIルーターを作成するための基本設定
 */
const t = initTRPC.create();

/**
 * エクスポート: ルーター作成用
 */
export const router = t.router;

/**
 * エクスポート: プロシージャ(API関数)作成用
 */
export const publicProcedure = t.procedure;

