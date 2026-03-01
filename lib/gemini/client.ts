// Gemini AI 客户端 — 截图生成 & 多语言翻译
// 使用 @google/genai SDK（新版）
import { GoogleGenAI } from '@google/genai';
import { getCredentials } from '@/lib/config/credentials';

// 模型配置 — 图片生成和纯文本分别用不同模型
// 图片生成模型（支持 responseModalities: ['IMAGE', 'TEXT']）
const IMAGE_MODEL = 'gemini-2.5-flash-image';
// 纯文本模型（翻译、文案生成等）
const TEXT_MODEL = 'gemini-2.5-flash';

// 获取已配置的 Gemini 客户端实例
async function getClient(): Promise<GoogleGenAI> {
  const credentials = await getCredentials();
  if (!credentials?.geminiApiKey) {
    throw new Error('Gemini API Key not configured. Go to Settings to add it.');
  }
  // 使用 API Key 初始化客户端
  return new GoogleGenAI({ apiKey: credentials.geminiApiKey });
}

// ====== 截图生成 ======

// 生成 App Store 截图
// 输入：原始 App 截屏 + 营销文案 + 设备类型
// 输出：带设备边框和文案的完整 App Store 截图
export async function generateAppScreenshot(params: {
  // 原始截屏的 base64 数据
  screenshotBase64: string;
  // 截屏的 MIME 类型（如 image/png）
  mimeType: string;
  // 营销文案（显示在截图上方或下方）
  marketingText: string;
  // 背景颜色/渐变（可选）
  backgroundColor?: string;
  // 设备类型（决定截图尺寸和边框样式）
  deviceType: string;
  // 额外的风格指令（可选）
  stylePrompt?: string;
}): Promise<{ imageBase64: string; mimeType: string }> {
  const client = await getClient();

  // 构建生成提示词 — 详细描述希望 AI 生成的截图样式
  const prompt = `Generate a professional App Store screenshot with these specifications:

TASK: Create a polished App Store product screenshot that combines the provided app screen with marketing text.

MARKETING TEXT: "${params.marketingText}"

STYLE REQUIREMENTS:
- Place the marketing text prominently at the top or bottom of the image
- Use a clean, modern design style similar to top App Store listings
- The app screen should be displayed in a device frame (${params.deviceType})
- Use a gradient or solid background color: ${params.backgroundColor || 'a subtle gradient matching the app colors'}
- Text should be large, bold, and easily readable
- Keep the overall design clean and professional
${params.stylePrompt ? `- Additional style: ${params.stylePrompt}` : ''}

OUTPUT: A complete, ready-to-upload App Store screenshot image.`;

  // 调用 Gemini 生成内容（图片 + 文字模式）
  const response = await client.models.generateContent({
    model: IMAGE_MODEL,
    contents: [
      {
        role: 'user',
        parts: [
          // 文本提示部分
          { text: prompt },
          // 原始截屏图片部分
          {
            inlineData: {
              mimeType: params.mimeType,
              data: params.screenshotBase64,
            },
          },
        ],
      },
    ],
    config: {
      // 请求返回图片和文字
      responseModalities: ['IMAGE', 'TEXT'],
    },
  });

  // 从响应中提取生成的图片
  const result = extractImageFromResponse(response);
  if (!result) {
    throw new Error('Gemini did not return an image. Try adjusting your prompt.');
  }

  return result;
}

// ====== 多语言翻译 ======

// 翻译营销文案到目标语言
export async function translateMarketingText(params: {
  // 原始文案
  text: string;
  // 源语言
  sourceLocale: string;
  // 目标语言列表
  targetLocales: string[];
}): Promise<Record<string, string>> {
  const client = await getClient();

  // 构建翻译提示词 — 要求返回 JSON 格式
  const prompt = `Translate the following App Store marketing text from ${params.sourceLocale} to these languages: ${params.targetLocales.join(', ')}.

TEXT TO TRANSLATE:
"${params.text}"

REQUIREMENTS:
- Keep it concise and punchy (suitable for App Store screenshots)
- Maintain the marketing tone and impact
- Adapt for cultural context, don't just literal translate
- Return ONLY a JSON object with locale codes as keys and translated text as values

Example format:
{"zh-Hans": "翻译结果", "ja": "翻訳結果", "ko": "번역 결과"}`;

  // 调用 Gemini 纯文本模式生成翻译
  const response = await client.models.generateContent({
    model: TEXT_MODEL,
    contents: prompt,
  });

  // 解析 JSON 响应
  const text = response.text || '';
  // 从响应中提取 JSON（可能被 markdown 代码块包裹）
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to parse translation response');
  }

  return JSON.parse(jsonMatch[0]) as Record<string, string>;
}

// ====== 用翻译后的文案重新生成截图 ======

// 根据翻译后的文案生成对应语言的截图
export async function generateLocalizedScreenshot(params: {
  // 原始截屏的 base64
  screenshotBase64: string;
  mimeType: string;
  // 翻译后的营销文案
  marketingText: string;
  // 目标语言
  locale: string;
  // 背景颜色
  backgroundColor?: string;
  deviceType: string;
  stylePrompt?: string;
}): Promise<{ imageBase64: string; mimeType: string }> {
  // 复用 generateAppScreenshot，添加语言提示
  return generateAppScreenshot({
    screenshotBase64: params.screenshotBase64,
    mimeType: params.mimeType,
    marketingText: params.marketingText,
    backgroundColor: params.backgroundColor,
    deviceType: params.deviceType,
    // 追加语言信息到风格指令
    stylePrompt: params.stylePrompt
      ? `${params.stylePrompt}. The text is in ${params.locale} language.`
      : `The text is in ${params.locale} language.`,
  });
}

// ====== AI 文案生成 ======

// 基于截屏图片 + App 元数据自动生成截图营销文案
// 核心思路：Gemini 是多模态的，直接看截屏就能理解 App 功能
// 输入：截屏图片（主要） + App 元数据（辅助） + 额外上下文（可选）
// 输出：6 条候选营销文案
export async function generateMarketingCopy(params: {
  // 截屏图片 base64（核心输入 — AI 直接看图理解 App）
  screenshotBase64?: string;
  // 截屏 MIME 类型
  mimeType?: string;
  // App 名称（来自 ASC，可能为空）
  appName?: string;
  // App 副标题
  subtitle?: string;
  // App 描述
  description?: string;
  // 关键词
  keywords?: string;
  // 推广文本
  promotionalText?: string;
  // 用户额外补充的上下文（README、功能说明等）
  extraContext?: string;
  // 目标语言（文案使用的语言）
  locale?: string;
}): Promise<string[]> {
  const client = await getClient();

  // 构建文本上下文 — 把所有可用信息拼接
  const contextParts: string[] = [];
  if (params.appName) contextParts.push(`APP NAME: ${params.appName}`);
  if (params.subtitle) contextParts.push(`SUBTITLE: ${params.subtitle}`);
  if (params.description) contextParts.push(`DESCRIPTION:\n${params.description}`);
  if (params.keywords) contextParts.push(`KEYWORDS: ${params.keywords}`);
  if (params.promotionalText) contextParts.push(`PROMOTIONAL TEXT: ${params.promotionalText}`);
  if (params.extraContext) contextParts.push(`ADDITIONAL CONTEXT:\n${params.extraContext}`);

  const hasContext = contextParts.length > 0;
  const hasScreenshot = params.screenshotBase64 && params.mimeType;

  const prompt = `You are an expert App Store marketing copywriter.

TASK: Generate 6 short, punchy marketing headlines suitable for App Store screenshots.

${hasScreenshot ? 'I have provided a screenshot of the app. Analyze it carefully to understand what the app does, its UI style, and key features.' : ''}

${hasContext ? `APP INFORMATION:\n${contextParts.join('\n\n')}` : ''}

REQUIREMENTS:
- Each headline should be 3-8 words (short enough to display on a screenshot)
- Use action-oriented, benefit-focused language
- Highlight different features or benefits in each headline
- Make them compelling and attention-grabbing
- ${params.locale ? `Write all headlines in the language: ${params.locale}` : 'Write in the same language as the app name/description, or English if unclear'}
- Return ONLY a JSON array of strings, no other text

Example format:
["Track Your Fitness Journey", "Smart Insights at a Glance", "Achieve Goals Faster"]`;

  // 构建 contents — 有截屏图片就带图，否则纯文本
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const parts: any[] = [{ text: prompt }];
  if (hasScreenshot) {
    parts.push({
      inlineData: {
        mimeType: params.mimeType,
        data: params.screenshotBase64,
      },
    });
  }

  // 调用 Gemini 生成文案 — 始终用文本模型
  // 文本模型也能接收图片输入（多模态理解），只是不能生成图片输出
  // 这里只需要输出文字（JSON 数组），所以用文本模型即可
  const response = await client.models.generateContent({
    model: TEXT_MODEL,
    contents: [{ role: 'user', parts }],
  });

  // 解析 JSON 数组响应
  const text = response.text || '';
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('Failed to parse marketing copy response');
  }

  return JSON.parse(jsonMatch[0]) as string[];
}

// ====== 工具函数 ======

// 从 Gemini 响应中提取图片数据
// 新 SDK 的 response 有 .candidates[].content.parts[] 结构
function extractImageFromResponse(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  response: any
): { imageBase64: string; mimeType: string } | null {
  // 优先使用便捷 getter（如果有 inlineData）
  const candidates = response.candidates;
  if (!candidates || candidates.length === 0) return null;

  // 遍历所有候选项的 parts，找到 inlineData 类型的部分
  for (const candidate of candidates) {
    const parts = candidate.content?.parts;
    if (!parts) continue;

    for (const part of parts) {
      if (part.inlineData?.data && part.inlineData?.mimeType) {
        return {
          imageBase64: part.inlineData.data,
          mimeType: part.inlineData.mimeType,
        };
      }
    }
  }

  return null;
}
