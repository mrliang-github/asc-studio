// POST /api/app-shots/generate — AI 生成 App Store 截图
import { NextRequest, NextResponse } from 'next/server';
import { generateAppScreenshot } from '@/lib/gemini/client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      screenshotBase64,
      mimeType,
      marketingText,
      backgroundColor,
      deviceType,
      stylePrompt,
    } = body;

    // 验证必填字段
    if (!screenshotBase64 || !marketingText || !deviceType) {
      return NextResponse.json(
        { error: 'Missing required fields: screenshotBase64, marketingText, deviceType' },
        { status: 400 }
      );
    }

    // 调用 Gemini 生成截图
    const result = await generateAppScreenshot({
      screenshotBase64,
      mimeType: mimeType || 'image/png',
      marketingText,
      backgroundColor,
      deviceType,
      stylePrompt,
    });

    return NextResponse.json({
      imageBase64: result.imageBase64,
      mimeType: result.mimeType,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate screenshot' },
      { status: 500 }
    );
  }
}
