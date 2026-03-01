// GET /api/apps/[appId]/builds — 获取 App 的所有构建
import { NextRequest, NextResponse } from 'next/server';
import { listAppBuilds } from '@/lib/asc-api/apps';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string }> }
) {
  try {
    const { appId } = await params;
    const builds = await listAppBuilds(appId);

    // 转换为前端友好的格式
    const formatted = builds.map((b) => ({
      id: b.id,
      version: b.attributes.version,
      uploadedDate: b.attributes.uploadedDate,
      expirationDate: b.attributes.expirationDate,
      expired: b.attributes.expired,
      minOsVersion: b.attributes.minOsVersion,
      processingState: b.attributes.processingState,
      // 构建图标（Apple CDN 模板 URL）
      iconUrl: b.attributes.iconAssetToken
        ? b.attributes.iconAssetToken.templateUrl
            .replace('{w}', '64')
            .replace('{h}', '64')
            .replace('{f}', 'png')
        : null,
    }));

    return NextResponse.json({ builds: formatted });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch builds' },
      { status: 500 }
    );
  }
}
