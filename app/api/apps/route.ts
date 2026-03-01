// GET /api/apps — 获取所有 App 列表
import { NextResponse } from 'next/server';
import { listApps } from '@/lib/asc-api/apps';

export async function GET() {
  try {
    const apps = await listApps();

    // 转换为前端友好的格式
    const formatted = apps.map((app) => ({
      id: app.id,
      name: app.attributes.name,
      bundleId: app.attributes.bundleId,
      sku: app.attributes.sku,
      primaryLocale: app.attributes.primaryLocale,
    }));

    return NextResponse.json({ apps: formatted });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch apps' },
      { status: 500 }
    );
  }
}
