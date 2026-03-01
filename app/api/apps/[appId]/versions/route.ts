// GET /api/apps/[appId]/versions — 获取 App 的所有版本
import { NextRequest, NextResponse } from 'next/server';
import { listAppVersions } from '@/lib/asc-api/apps';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string }> }
) {
  try {
    const { appId } = await params;
    const versions = await listAppVersions(appId);

    // 转换为前端友好的格式
    const formatted = versions.map((v) => ({
      id: v.id,
      platform: v.attributes.platform,
      versionString: v.attributes.versionString,
      state: v.attributes.appStoreState,
      releaseType: v.attributes.releaseType,
      createdDate: v.attributes.createdDate,
      downloadable: v.attributes.downloadable,
    }));

    return NextResponse.json({ versions: formatted });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch versions' },
      { status: 500 }
    );
  }
}
