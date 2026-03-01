// 凭据管理 — 读写 ~/.asc-studio/credentials.json
// 所有敏感信息只存在本地文件系统，不传到浏览器
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';

// 凭据文件存储目录
const CONFIG_DIR = path.join(os.homedir(), '.asc-studio');
// 凭据文件路径
const CREDENTIALS_FILE = path.join(CONFIG_DIR, 'credentials.json');

// 凭据数据结构
export interface Credentials {
  issuerId: string;      // Apple API Issuer ID
  keyId: string;         // API Key ID
  privateKeyPath: string; // .p8 私钥文件路径
  geminiApiKey?: string;  // Gemini API Key（可选）
}

// 读取凭据文件
export async function getCredentials(): Promise<Credentials | null> {
  try {
    const data = await fs.readFile(CREDENTIALS_FILE, 'utf-8');
    return JSON.parse(data) as Credentials;
  } catch {
    // 文件不存在或解析失败，返回 null
    return null;
  }
}

// 保存凭据到文件
export async function saveCredentials(credentials: Credentials): Promise<void> {
  // 确保配置目录存在，权限 0700（仅属主可进入）
  await fs.mkdir(CONFIG_DIR, { recursive: true, mode: 0o700 });
  // 写入 JSON 文件（格式化便于调试）
  await fs.writeFile(
    CREDENTIALS_FILE,
    JSON.stringify(credentials, null, 2),
    'utf-8'
  );
  // 设置文件权限为 0600（仅属主可读写）
  // 防止同机器其他用户读取敏感凭据
  await fs.chmod(CREDENTIALS_FILE, 0o600);
}

// 删除凭据文件
export async function deleteCredentials(): Promise<void> {
  try {
    await fs.unlink(CREDENTIALS_FILE);
  } catch {
    // 文件不存在也不报错
  }
}

// 读取 .p8 私钥文件内容
export async function readPrivateKey(keyPath: string): Promise<string> {
  // 展开 ~ 为用户主目录
  const resolvedPath = keyPath.replace(/^~/, os.homedir());
  // 解析为绝对路径，消除 .. 和 . 等相对路径符号
  const absolutePath = path.resolve(resolvedPath);

  // 安全校验：私钥必须是 .p8 文件
  if (!absolutePath.endsWith('.p8')) {
    throw new Error('Private key file must have .p8 extension');
  }

  // 安全校验：禁止访问系统敏感目录
  const blockedPrefixes = ['/etc', '/var', '/usr', '/sys', '/proc'];
  if (blockedPrefixes.some((prefix) => absolutePath.startsWith(prefix))) {
    throw new Error('Access to system directories is not allowed');
  }

  return fs.readFile(absolutePath, 'utf-8');
}
