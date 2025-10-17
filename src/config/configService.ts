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
  private static readonly CONFIG_DIR = path.join(homedir(), '.qwen-cli');
  private static readonly CONFIG_FILE = path.join(ConfigService.CONFIG_DIR, 'config.json');
  private static config: Config | null = null;

  /**
   * Load configuration from file
   */
  static async loadConfig(): Promise<Config> {
    if (this.config) {
      return this.config;
    }

    // Create config directory if it doesn't exist
    if (!fs.existsSync(this.CONFIG_DIR)) {
      fs.mkdirSync(this.CONFIG_DIR, { recursive: true });
    }

    // Load config file if it exists
    if (fs.existsSync(this.CONFIG_FILE)) {
      try {
        const configContent = fs.readFileSync(this.CONFIG_FILE, 'utf8');
        this.config = JSON.parse(configContent) as Config;
        return this.config;
      } catch (error) {
        console.warn(`Failed to load config file: ${error}`);
        // Return empty config if file is corrupted
        return {};
      }
    }

    // Return empty config if file doesn't exist
    return {};
  }

  /**
   * Save configuration to file
   */
  static async saveConfig(config: Config): Promise<void> {
    // Create config directory if it doesn't exist
    if (!fs.existsSync(this.CONFIG_DIR)) {
      fs.mkdirSync(this.CONFIG_DIR, { recursive: true });
    }

    // Write config to file
    fs.writeFileSync(this.CONFIG_FILE, JSON.stringify(config, null, 2));
    this.config = config;
  }

  /**
   * Get stored Qwen credentials
   */
  static async getCredentials(): Promise<QwenCredentials | undefined> {
    const config = await this.loadConfig();
    console.log("cfg:",config)
    return config.qwenCredentials;
  }

  /**
   * Store Qwen credentials
   */
  static async setCredentials(credentials: QwenCredentials): Promise<void> {
    const config = await this.loadConfig();
    config.qwenCredentials = credentials;
    await this.saveConfig(config);
  }

  /**
   * Clear stored credentials
   */
  static async clearCredentials(): Promise<void> {
    const config = await this.loadConfig();
    delete config.qwenCredentials;
    await this.saveConfig(config);
  }

  /**
   * Get other config values
   */
  static async getOpenaiModel(): Promise<string | undefined> {
    const config = await this.loadConfig();
    return config.openaiModel;
  }

  static async getOpenaiBaseUrl(): Promise<string | undefined> {
    const config = await this.loadConfig();
    return config.openaiBaseUrl;
  }

  static async getOpenaiApiKey(): Promise<string | undefined> {
    const config = await this.loadConfig();
    return config.openaiApiKey;
  }

  static async getRequireAuth(): Promise<boolean | undefined> {
    const config = await this.loadConfig();
    return config.requireAuth;
  }

  static async getAllowedTokens(): Promise<string[] | undefined> {
    const config = await this.loadConfig();
    return config.allowedTokens;
  }
}
