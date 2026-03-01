// GET /api/apps/[appId]/versions/[versionId]/localizations — 获取版本的所有本地化
// PATCH — 批量更新本地化
import { NextRequest, NextResponse } from 'next/server';
import {
  listVersionLocalizations,
  updateVersionLocalization,
  createVersionLocalization,
} from '@/lib/asc-api/versions';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string; versionId: string }> }
) {
  try {
    const { versionId } = await params;
    const localizations = await listVersionLocalizations(versionId);

    // 转换为前端友好的格式
    const formatted = localizations.map((loc) => ({
      id: loc.id,
      locale: loc.attributes.locale,
      description: loc.attributes.description || '',
      keywords: loc.attributes.keywords || '',
      whatsNew: loc.attributes.whatsNew || '',
      promotionalText: loc.attributes.promotionalText || '',
      marketingUrl: loc.attributes.marketingUrl || '',
      supportUrl: loc.attributes.supportUrl || '',
    }));

    return NextResponse.json({ localizations: formatted });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch localizations' },
      { status: 500 }
    );
  }
}

// 批量更新本地化
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ appId: string; versionId: string }> }
) {
  try {
    const { versionId } = await params;
    const body = await request.json();
    const { updates } = body as {
      updates: Array<{
        id?: string;
        locale: string;
        description?: string;
        keywords?: string;
        whatsNew?: string;
        promotionalText?: string;
        marketingUrl?: string;
        supportUrl?: string;
      }>;
    };

    // 并行更新所有本地化
    const results = await Promise.allSettled(
      updates.map((update) => {
        const attributes = {
          description: update.description,
          keywords: update.keywords,
          whatsNew: update.whatsNew,
          promotionalText: update.promotionalText,
          marketingUrl: update.marketingUrl,
          supportUrl: update.supportUrl,
        };

        if (update.id) {
          // 更新已有的本地化
          return updateVersionLocalization(update.id, attributes);
        } else {
          // 创建新的本地化
          return createVersionLocalization(versionId, update.locale, attributes);
        }
      })
    );

    // 检查是否有失败的更新
    const failures = results.filter((r) => r.status === 'rejected');
    if (failures.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `${failures.length} update(s) failed`,
          details: failures.map((f) =>
            f.status === 'rejected' ? f.reason?.message : ''
          ),
        },
        { status: 207 } // 207 Multi-Status
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update localizations' },
      { status: 500 }
    );
  }
}
