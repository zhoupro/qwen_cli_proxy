import { QwenCredentials } from '../types/qwen';
import * as fs from 'fs';
import * as path from 'path';
import { homedir } from 'os';

export interface Config {
  qwenCredentials?: QwenCredentials;
  openaiModel?: string;
  openaiBaseUrl?: string;
  openaiApiKey?: string;
  requireAuth?: boolean;
  allowedTokens?: string[];
}

export class ConfigService {
  private static readonly QWEN_OAUTH_FILE = path.join(homedir(), '.qwen', 'oauth_creds.json');

  /**
   * Get stored Qwen credentials (from oauth_creds.json)
   */
  static async getCredentials(): Promise<QwenCredentials | undefined> {
    // Directly read from oauth_creds.json
    if (fs.existsSync(this.QWEN_OAUTH_FILE)) {
      try {
        const oauthContent = fs.readFileSync(this.QWEN_OAUTH_FILE, 'utf8');
        const credentials = JSON.parse(oauthContent) as QwenCredentials;
        console.log("cfg:",{ qwenCredentials: credentials })
        return credentials;
      } catch (error) {
        console.warn(`Failed to load oauth credentials file: ${error}`);
        return undefined;
      }
    }
    console.log("cfg:", {})
    return undefined;
  }

  /**
   * Store Qwen credentials to oauth_creds.json
   */
  static async setCredentials(credentials: QwenCredentials): Promise<void> {
    // Create .qwen directory if it doesn't exist
    const qwenDir = path.dirname(this.QWEN_OAUTH_FILE);
    if (!fs.existsSync(qwenDir)) {
      fs.mkdirSync(qwenDir, { recursive: true });
    }

    // Write credentials directly to oauth_creds.json
    fs.writeFileSync(this.QWEN_OAUTH_FILE, JSON.stringify(credentials, null, 2));
  }

  /**
   * Clear stored credentials (from oauth_creds.json)
   */
  static async clearCredentials(): Promise<void> {
    // Remove the oauth_creds.json file if it exists
    if (fs.existsSync(this.QWEN_OAUTH_FILE)) {
      fs.unlinkSync(this.QWEN_OAUTH_FILE);
    }
  }
}
