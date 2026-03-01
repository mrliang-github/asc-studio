// POST /api/auth/connect — 保存/更新凭据并测试连接
// 支持部分更新：如果只传 geminiApiKey，会和已有凭据合并
import { NextRequest, NextResponse } from 'next/server';
import { getCredentials, saveCredentials, type Credentials } from '@/lib/config/credentials';
import { getToken, clearTokenCache } from '@/lib/asc-api/auth';
import { ascGet } from '@/lib/asc-api/client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 读取已有凭据（用于合并更新）
    const existing = await getCredentials();

    // 合并新旧凭据 — 空字段保留旧值
    const merged: Credentials = {
      issuerId: body.issuerId || existing?.issuerId || '',
      keyId: body.keyId || existing?.keyId || '',
      privateKeyPath: body.privateKeyPath || existing?.privateKeyPath || '',
      geminiApiKey: body.geminiApiKey || existing?.geminiApiKey || undefined,
    };

    // Apple 凭据是必须的
    if (!merged.issuerId || !merged.keyId || !merged.privateKeyPath) {
      return NextResponse.json(
        { error: 'Missing required fields: issuerId, keyId, privateKeyPath' },
        { status: 400 }
      );
    }

    // 判断 Apple 凭据是否有变化（决定是否需要重新测试连接）
    const appleChanged =
      merged.issuerId !== existing?.issuerId ||
      merged.keyId !== existing?.keyId ||
      merged.privateKeyPath !== existing?.privateKeyPath;

    // 清除旧 Token 缓存
    if (appleChanged) {
      clearTokenCache();
    }

    // 保存合并后的凭据
    await saveCredentials(merged);

    // 只有 Apple 凭据变更时才测试连接
    if (appleChanged) {
      await getToken();
      await ascGet('/v1/apps', { 'limit': '1' });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Connection failed',
        detail: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 401 }
    );
  }
}
