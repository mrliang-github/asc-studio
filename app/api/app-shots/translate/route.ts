// POST /api/app-shots/translate — 翻译营销文案到多语言
import { NextRequest, NextResponse } from 'next/server';
import { translateMarketingText } from '@/lib/gemini/client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, sourceLocale, targetLocales } = body;

    if (!text || !sourceLocale || !targetLocales?.length) {
      return NextResponse.json(
        { error: 'Missing required fields: text, sourceLocale, targetLocales' },
        { status: 400 }
      );
    }

    // 调用 Gemini 翻译
    const translations = await translateMarketingText({
      text,
      sourceLocale,
      targetLocales,
    });

    return NextResponse.json({ translations });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to translate' },
      { status: 500 }
    );
  }
}
