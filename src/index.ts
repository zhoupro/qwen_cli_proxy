import { Hono } from 'hono';
import { registerChatRoutes } from './routes/chat';
import { registerHealthRoutes } from './routes/health';
import { registerModelsRoutes } from './routes/models';
import type { Bindings } from './types/bindings';

// 创建应用实例的函数，可以传入环境变量
export function createApp(env?: any) {
  const app = new Hono<{ Bindings: Bindings }>();
  
  // 如果提供了环境变量，将其作为默认环境
  if (env) {
    app.use('*', async (c, next) => {
      c.env = { ...c.env, ...env };
      await next();
    });
  }

  registerHealthRoutes(app);
  registerChatRoutes(app);
  registerModelsRoutes(app);

  return app;
}

// 保持默认导出，以兼容 Cloudflare Workers 环境
export default createApp();
