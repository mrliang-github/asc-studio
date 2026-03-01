// POST /api/app-shots/generate-copy — AI 自动生成截图营销文案
// 三层数据源：截屏图片（主要）+ ASC 元数据（辅助）+ 用户补充（可选）
// Gemini 直接看截屏理解 App 功能，比纯文本描述更准确
import { NextRequest, NextResponse } from 'next/server';
import { generateMarketingCopy } from '@/lib/gemini/client';
import { listAppInfos, listAppInfoLocalizations } from '@/lib/asc-api/app-info';
import { listAppVersions } from '@/lib/asc-api/apps';
import { listVersionLocalizations } from '@/lib/asc-api/versions';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      appId,           // App ID（用于拉取 ASC 元数据）
      screenshotBase64, // 截屏图片 base64（核心输入）
      mimeType,        // 截屏 MIME 类型
      extraContext,    // 用户补充的额外上下文
      locale,          // 目标语言
    } = body;

    if (!appId && !screenshotBase64 && !extraContext) {
      return NextResponse.json(
        { error: 'At least one input is needed: screenshot, appId, or extraContext' },
        { status: 400 }
      );
    }

    // ====== 从 ASC 拉取 App 元数据（尽力而为，失败不阻断） ======
    let appName = '';
    let subtitle = '';
    let description = '';
    let keywords = '';
    let promotionalText = '';

    if (appId) {
      try {
        // 获取 App 信息本地化（名称、副标题）
        const appInfos = await listAppInfos(appId);
        if (appInfos.length > 0) {
          const localizations = await listAppInfoLocalizations(appInfos[0].id);
          const targetLoc = localizations.find((l) => l.attributes.locale === locale)
            || localizations[0];
          if (targetLoc) {
            appName = targetLoc.attributes.name || '';
            subtitle = targetLoc.attributes.subtitle || '';
          }
        }

        // 获取最新版本的本地化（描述、关键词、推广文本）
        const versions = await listAppVersions(appId);
        if (versions.length > 0) {
          const versionLocs = await listVersionLocalizations(versions[0].id);
          const targetVLoc = versionLocs.find((l) => l.attributes.locale === locale)
            || versionLocs[0];
          if (targetVLoc) {
            description = targetVLoc.attributes.description || '';
            keywords = targetVLoc.attributes.keywords || '';
            promotionalText = targetVLoc.attributes.promotionalText || '';
          }
        }
      } catch {
        // ASC 数据拉取失败不阻断，用截屏图片兜底
      }
    }

    // ====== 调用 Gemini 生成文案（截屏图片 + 元数据 + 补充） ======
    const copies = await generateMarketingCopy({
      screenshotBase64,
      mimeType: mimeType || 'image/png',
      appName,
      subtitle,
      description,
      keywords,
      promotionalText,
      extraContext,
      locale,
    });

    return NextResponse.json({
      copies,
      // 返回拉取到的元数据（方便前端展示来源）
      metadata: {
        appName,
        subtitle,
        description: description.slice(0, 200),
        hasScreenshot: !!screenshotBase64,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate marketing copy' },
      { status: 500 }
    );
  }
}
