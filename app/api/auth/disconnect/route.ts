// POST /api/auth/disconnect — 删除凭据并清除缓存
import { NextResponse } from 'next/server';
import { deleteCredentials } from '@/lib/config/credentials';
import { clearTokenCache } from '@/lib/asc-api/auth';

export async function POST() {
  try {
    // 清除内存中的 Token 缓存
    clearTokenCache();
    // 删除凭据文件
    await deleteCredentials();

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to disconnect' },
      { status: 500 }
    );
  }
}
