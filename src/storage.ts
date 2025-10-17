/**
 * 模拟 Cloudflare KV 命名空间的实现
 * 用于在 Node.js 环境中运行应用
 */

interface KVNamespace {
  get(key: string): Promise<any>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
}

class InMemoryKV implements KVNamespace {
  private store: Map<string, string> = new Map();

  async get(key: string): Promise<any> {
    const value = this.store.get(key);
    return value || null;
  }

  async put(key: string, value: string): Promise<void> {
    this.store.set(key, value);
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }
}

// 创建 KV 命名空间的函数
export function createKvNamespace(): KVNamespace {
  return new InMemoryKV();
}