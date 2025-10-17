import { serve } from '@hono/node-server';
import { createApp } from './index';
import { createKvNamespace } from './storage';
import { ConfigService } from './config/configService';

// 环境变量定义
interface Environment {
  QWEN_KV: any;
  QWEN_CLI_AUTH?: string;
  OPENAI_MODEL?: string;
  OPENAI_BASE_URL?: string;
  OPENAI_API_KEY?: string;
}

// Function to initialize environment with async config loading
async function createEnvironment(): Promise<Environment> {
  const config = await ConfigService.loadConfig();
  
  return {
    QWEN_KV: createKvNamespace(),
    QWEN_CLI_AUTH: process.env.QWEN_CLI_AUTH || undefined,
    OPENAI_MODEL: process.env.OPENAI_MODEL || config.openaiModel || 'qwen3-coder-plus',
    OPENAI_BASE_URL: process.env.OPENAI_BASE_URL || config.openaiBaseUrl,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || config.openaiApiKey
  };
}

async function startServer() {
  try {
    // Initialize environment with config
    const env = await createEnvironment();
    
    // Load stored credentials if available and no environment variable is set
    if (!env.QWEN_CLI_AUTH) {
      const storedCredentials = await ConfigService.getCredentials();
      if (storedCredentials) {
        // Convert credentials to the expected format for QWEN_CLI_AUTH
        env.QWEN_CLI_AUTH = JSON.stringify(storedCredentials);
      }
    }
    
    // 创建应用实例
    const app = createApp(env);

    // 从命令行参数或环境变量获取端口
    const port = parseInt(process.argv[2]) || parseInt(process.env.PORT || '8787');

    // 启动 Hono 服务器
    console.log(`Server is starting on port ${port}`);

    serve({
      fetch: app.fetch,
      port
    }, (info) => {
      console.log(`Listening on http://localhost:${info.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();