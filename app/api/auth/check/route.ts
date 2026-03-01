// GET /api/auth/check — 检查凭据状态 + 返回已保存的凭据信息
// 用于设置页回显，私钥内容不暴露，只返回路径
import { NextResponse } from 'next/server';
import { getCredentials } from '@/lib/config/credentials';
import { getToken } from '@/lib/asc-api/auth';

export async function GET() {
  try {
    // 读取凭据文件
    const credentials = await getCredentials();
    if (!credentials) {
      return NextResponse.json({ connected: false, reason: 'no_credentials' });
    }

    // 尝试生成 Token（验证私钥是否有效）
    await getToken();

    // 返回连接状态 + 凭据信息（供设置页回显）
    // 注意：只返回非敏感字段，私钥内容不暴露
    return NextResponse.json({
      connected: true,
      credentials: {
        issuerId: credentials.issuerId,
        keyId: credentials.keyId,
        privateKeyPath: credentials.privateKeyPath,
        // Gemini Key 做脱敏处理（只显示前 4 位 + 尾 4 位）
        geminiApiKey: credentials.geminiApiKey
          ? maskKey(credentials.geminiApiKey)
          : '',
        // 额外标记是否有 Gemini Key（用于前端判断）
        hasGeminiKey: !!credentials.geminiApiKey,
      },
    });
  } catch (error) {
    // Token 生成失败但凭据文件存在 — 仍然返回凭据用于回显
    const credentials = await getCredentials().catch(() => null);
    return NextResponse.json({
      connected: false,
      reason: 'invalid_credentials',
      error: error instanceof Error ? error.message : 'Unknown error',
      credentials: credentials
        ? {
            issuerId: credentials.issuerId,
            keyId: credentials.keyId,
            privateKeyPath: credentials.privateKeyPath,
            geminiApiKey: credentials.geminiApiKey
              ? maskKey(credentials.geminiApiKey)
              : '',
            hasGeminiKey: !!credentials.geminiApiKey,
          }
        : null,
    });
  }
}

// 脱敏处理 — 只显示前 4 位和尾 4 位
function maskKey(key: string): string {
  if (key.length <= 8) return '****';
  return `${key.slice(0, 4)}...${key.slice(-4)}`;
}
