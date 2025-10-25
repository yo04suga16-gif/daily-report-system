import express from 'express';
import cors from 'cors';
import { createExpressMiddleware } from '@trpc/server/adapters/express';
import { appRouter } from './routers/index';

/**
 * Expressアプリケーションの作成
 */
const app = express();
const PORT = 3000;

/**
 * CORS設定
 * フロントエンド(Vite)からのアクセスを許可
 */
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));

/**
 * tRPCミドルウェアの設定
 * /trpc パスでAPIにアクセスできるようにします
 */
app.use(
  '/trpc',
  createExpressMiddleware({
    router: appRouter,
  })
);

/**
 * ヘルスチェック用エンドポイント
 * サーバーが起動しているか確認できます
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'サーバーは正常に動作しています' });
});

/**
 * サーバーの起動
 */
app.listen(PORT, () => {
  console.log(`🚀 サーバーが起動しました: http://localhost:${PORT}`);
  console.log(`📡 tRPC API: http://localhost:${PORT}/trpc`);
  console.log(`💚 ヘルスチェック: http://localhost:${PORT}/health`);
});

