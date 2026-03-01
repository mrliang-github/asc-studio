// GET /api/apps/[appId]/info — 获取 App 信息本地化
// PATCH — 批量更新 App 信息本地化
import { NextRequest, NextResponse } from 'next/server';
import {
  listAppInfos,
  listAppInfoLocalizations,
  updateAppInfoLocalization,
} from '@/lib/asc-api/app-info';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string }> }
) {
  try {
    const { appId } = await params;

    // 获取活跃的 AppInfo
    const appInfos = await listAppInfos(appId);
    if (appInfos.length === 0) {
      return NextResponse.json({ localizations: [] });
    }

    // 取第一个（通常只有一个活跃的）
    const appInfo = appInfos[0];

    // 获取所有本地化
    const localizations = await listAppInfoLocalizations(appInfo.id);

    const formatted = localizations.map((loc) => ({
      id: loc.id,
      locale: loc.attributes.locale,
      name: loc.attributes.name || '',
      subtitle: loc.attributes.subtitle || '',
      privacyPolicyUrl: loc.attributes.privacyPolicyUrl || '',
      privacyChoicesUrl: loc.attributes.privacyChoicesUrl || '',
      privacyPolicyText: loc.attributes.privacyPolicyText || '',
    }));

    return NextResponse.json({
      appInfoId: appInfo.id,
      localizations: formatted,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch app info' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { updates } = body as {
      updates: Array<{
        id: string;
        name?: string;
        subtitle?: string;
        privacyPolicyUrl?: string;
        privacyChoicesUrl?: string;
        privacyPolicyText?: string;
      }>;
    };

    await Promise.allSettled(
      updates.map((update) =>
        updateAppInfoLocalization(update.id, {
          name: update.name,
          subtitle: update.subtitle,
          privacyPolicyUrl: update.privacyPolicyUrl,
          privacyChoicesUrl: update.privacyChoicesUrl,
          privacyPolicyText: update.privacyPolicyText,
        })
      )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update app info' },
      { status: 500 }
    );
  }
}
