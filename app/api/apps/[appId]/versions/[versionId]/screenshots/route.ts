// GET /api/apps/[appId]/versions/[versionId]/screenshots — 获取截图信息
// POST — 预留截图上传位置
import { NextRequest, NextResponse } from 'next/server';
import { listVersionLocalizations } from '@/lib/asc-api/versions';
import {
  listScreenshotSets,
  listScreenshots,
  reserveScreenshot,
  createScreenshotSet,
} from '@/lib/asc-api/screenshots';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string; versionId: string }> }
) {
  try {
    const { versionId } = await params;

    // 1. 获取版本的所有本地化
    const localizations = await listVersionLocalizations(versionId);

    // 2. 对每个本地化，获取截图集和截图
    const screenshotData = await Promise.all(
      localizations.map(async (loc) => {
        const sets = await listScreenshotSets(loc.id);

        const setsWithScreenshots = await Promise.all(
          sets.map(async (set) => {
            const screenshots = await listScreenshots(set.id);
            return {
              id: set.id,
              displayType: set.attributes.screenshotDisplayType,
              screenshots: screenshots.map((s) => ({
                id: s.id,
                fileName: s.attributes.fileName,
                fileSize: s.attributes.fileSize,
                imageUrl: s.attributes.imageAsset
                  ? s.attributes.imageAsset.templateUrl
                      .replace('{w}', String(s.attributes.imageAsset.width))
                      .replace('{h}', String(s.attributes.imageAsset.height))
                      .replace('{f}', 'png')
                  : null,
                state: s.attributes.assetDeliveryState?.state || 'UNKNOWN',
              })),
            };
          })
        );

        return {
          locale: loc.attributes.locale,
          localizationId: loc.id,
          screenshotSets: setsWithScreenshots,
        };
      })
    );

    return NextResponse.json({ screenshots: screenshotData });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch screenshots' },
      { status: 500 }
    );
  }
}

// 预留截图位置（上传前第一步）
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { localizationId, displayType, fileName, fileSize } = body;

    // 先确保截图集存在
    let screenshotSetId: string;
    try {
      const sets = await listScreenshotSets(localizationId);
      const existing = sets.find(
        (s) => s.attributes.screenshotDisplayType === displayType
      );
      screenshotSetId = existing
        ? existing.id
        : (await createScreenshotSet(localizationId, displayType)).data.id;
    } catch {
      // 如果获取失败，尝试创建新的
      screenshotSetId = (
        await createScreenshotSet(localizationId, displayType)
      ).data.id;
    }

    // 预留截图位置，获取上传 URL
    const result = await reserveScreenshot(screenshotSetId, fileName, fileSize);

    return NextResponse.json({
      screenshotId: result.data.id,
      uploadOperations: result.data.attributes.uploadOperations,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to reserve screenshot' },
      { status: 500 }
    );
  }
}
