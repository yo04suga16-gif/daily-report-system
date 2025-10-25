import { createTRPCProxyClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from '../../server/routers';

/**
 * tRPCクライアント
 * バックエンドAPIを呼び出すために使用します
 */
export const trpc = createTRPCProxyClient<AppRouter>({
  links: [
    httpBatchLink({
      // Viteのプロキシでバックエンドにリクエストを転送
      url: '/trpc',
    }),
  ],
});

