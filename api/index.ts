/**
 * Vercel Serverless Function用のエントリーポイント
 * Express + tRPCサーバーをVercelで動作させるためのラッパー
 */
import express from 'express';
import cors from 'cors';
import { createExpressMiddleware } from '@trpc/server/adapters/express';
import { appRouter } from '../server/routers';
import { createContext } from '../server/trpc';

const app = express();

// CORS設定
app.use(cors());
app.use(express.json());

// ヘルスチェック
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'サーバーは正常に動作しています' });
});

// tRPCミドルウェア
app.use(
  '/api/trpc',
  createExpressMiddleware({
    router: appRouter,
    createContext,
  })
);

// Vercel用のエクスポート
export default app;

