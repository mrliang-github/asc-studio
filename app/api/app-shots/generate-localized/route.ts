// POST /api/app-shots/generate-localized — 批量生成多语言截图
// 输入：原始截屏 + 多语言文案映射
// 输出：每种语言的生成截图
import { NextRequest, NextResponse } from 'next/server';
import { generateLocalizedScreenshot } from '@/lib/gemini/client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      screenshotBase64,
      mimeType,
      translations,  // Record<locale, marketingText>
      backgroundColor,
      deviceType,
      stylePrompt,
    } = body;

    if (!screenshotBase64 || !translations || !deviceType) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // 逐个语言生成（避免并行请求过多被限流）
    const results: Record<string, { imageBase64: string; mimeType: string }> = {};
    const errors: Record<string, string> = {};

    for (const [locale, text] of Object.entries(translations as Record<string, string>)) {
      try {
        const result = await generateLocalizedScreenshot({
          screenshotBase64,
          mimeType: mimeType || 'image/png',
          marketingText: text,
          locale,
          backgroundColor,
          deviceType,
          stylePrompt,
        });
        results[locale] = result;
      } catch (err) {
        errors[locale] = err instanceof Error ? err.message : 'Generation failed';
      }
    }

    return NextResponse.json({ results, errors });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate localized screenshots' },
      { status: 500 }
    );
  }
}
