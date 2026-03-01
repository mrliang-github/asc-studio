// GET /api/apps/[appId] — 获取单个 App 详情
import { NextRequest, NextResponse } from 'next/server';
import { getApp } from '@/lib/asc-api/apps';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string }> }
) {
  try {
    const { appId } = await params;
    const response = await getApp(appId);
    const app = response.data;

    return NextResponse.json({
      id: app.id,
      name: app.attributes.name,
      bundleId: app.attributes.bundleId,
      sku: app.attributes.sku,
      primaryLocale: app.attributes.primaryLocale,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch app' },
      { status: 500 }
    );
  }
}
