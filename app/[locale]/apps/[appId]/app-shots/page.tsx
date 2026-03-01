// AI 截图生成页 — 上传截屏 → AI 生成 → 多语言翻译 → 批量生成
'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import {
  Upload,
  Wand2,
  Loader2,
  Download,
  Languages,
  ImagePlus,
  AlertCircle,
  Check,
  X,
  Settings,
  Sparkles,
  FileText,
} from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';

// 支持的设备类型列表（对应 App Store Connect 截图尺寸）
const DEVICE_TYPES = [
  'iphone_6_7',
  'iphone_6_1',
  'iphone_6_5',
  'iphone_5_5',
  'ipad_12_9',
  'ipad_11',
  'mac',
] as const;

// App Store Connect 支持的常用语言列表
const AVAILABLE_LOCALES = [
  'en-US', 'zh-Hans', 'zh-Hant', 'ja', 'ko',
  'fr', 'de', 'es-ES', 'pt-BR', 'it',
  'nl-NL', 'ru', 'ar-SA', 'th', 'vi',
  'id', 'ms', 'tr', 'uk', 'pl',
  'sv', 'da', 'fi', 'no', 'el',
  'he', 'hi', 'cs', 'ro', 'hu',
  'sk', 'ca', 'hr', 'en-GB', 'en-AU',
  'es-MX', 'pt-PT', 'fr-CA',
] as const;

// 单语言生成结果
interface GeneratedImage {
  imageBase64: string;
  mimeType: string;
}

// 多语言生成结果
interface LocalizedResults {
  results: Record<string, GeneratedImage>;
  errors: Record<string, string>;
}

export default function AppShotsPage() {
  const t = useTranslations('appShots');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const params = useParams();

  // ====== 上传相关状态 ======
  // 原始截屏的 base64 数据
  const [screenshotBase64, setScreenshotBase64] = useState<string>('');
  // 截屏 MIME 类型
  const [mimeType, setMimeType] = useState<string>('image/png');
  // 用于预览的 data URL
  const [previewUrl, setPreviewUrl] = useState<string>('');
  // 文件选择器引用
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ====== 表单字段 ======
  // 营销文案
  const [marketingText, setMarketingText] = useState('');
  // 设备类型
  const [deviceType, setDeviceType] = useState<string>('iphone_6_7');
  // 背景颜色
  const [backgroundColor, setBackgroundColor] = useState('');
  // 风格指令
  const [stylePrompt, setStylePrompt] = useState('');

  // ====== 生成状态 ======
  // 单图生成中
  const [isGenerating, setIsGenerating] = useState(false);
  // 生成的单张截图
  const [generatedImage, setGeneratedImage] = useState<GeneratedImage | null>(null);

  // ====== AI 文案生成状态 ======
  // 文案生成中
  const [isGeneratingCopy, setIsGeneratingCopy] = useState(false);
  // AI 生成的候选文案列表
  const [copySuggestions, setCopySuggestions] = useState<string[]>([]);
  // 用户补充的额外上下文（README、功能说明等）
  const [extraContext, setExtraContext] = useState('');
  // AI 分析到的 App 元数据（用于展示）
  const [appMetadata, setAppMetadata] = useState<{
    appName: string;
    subtitle: string;
    description: string;
    hasScreenshot?: boolean;
  } | null>(null);

  // ====== 多语言相关状态 ======
  // 源语言
  const [sourceLocale, setSourceLocale] = useState('en-US');
  // 已选择的目标语言
  const [targetLocales, setTargetLocales] = useState<string[]>([]);
  // 翻译中
  const [isTranslating, setIsTranslating] = useState(false);
  // 翻译结果
  const [translations, setTranslations] = useState<Record<string, string>>({});
  // 批量生成中
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  // 多语言生成结果
  const [localizedResults, setLocalizedResults] = useState<LocalizedResults | null>(null);

  // ====== 文件处理 ======

  // 处理文件选择/拖放 → 转换为 base64
  const handleFileSelect = useCallback((file: File) => {
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      // data:image/png;base64,xxxx → 拆分出 base64 部分
      const base64 = dataUrl.split(',')[1];
      setScreenshotBase64(base64);
      setMimeType(file.type);
      setPreviewUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  }, []);

  // 全局粘贴事件 — 支持 Cmd+V / Ctrl+V 粘贴截屏图片
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      // 遍历剪贴板内容，找到图片类型
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) handleFileSelect(file);
          return;
        }
      }
    };
    // 监听全局粘贴事件
    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, [handleFileSelect]);

  // 拖放事件处理
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }, [handleFileSelect]);

  // 阻止默认拖放行为（允许 drop）
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  // ====== AI 文案生成 ======

  const handleGenerateCopy = async () => {
    setIsGeneratingCopy(true);
    setCopySuggestions([]);

    try {
      // 同时发送截屏图片 + appId + 额外上下文
      // 截屏是核心输入（AI 直接看图理解 App），ASC 元数据是辅助
      const res = await fetch('/api/app-shots/generate-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appId: params.appId,
          screenshotBase64: screenshotBase64 || undefined,
          mimeType: mimeType || undefined,
          extraContext: extraContext || undefined,
          locale: sourceLocale,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Copy generation failed');
      }

      setCopySuggestions(data.copies || []);
      // 保存 AI 分析到的元数据
      if (data.metadata) setAppMetadata(data.metadata);
      toast.success(tCommon('success'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('error'));
    } finally {
      setIsGeneratingCopy(false);
    }
  };

  // ====== 单语言生成 ======

  const handleGenerate = async () => {
    if (!screenshotBase64 || !marketingText) return;
    setIsGenerating(true);
    setGeneratedImage(null);

    try {
      const res = await fetch('/api/app-shots/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          screenshotBase64,
          mimeType,
          marketingText,
          backgroundColor: backgroundColor || undefined,
          deviceType,
          stylePrompt: stylePrompt || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Generation failed');
      }

      setGeneratedImage(data);
      toast.success(tCommon('success'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('error'));
    } finally {
      setIsGenerating(false);
    }
  };

  // ====== 翻译文案 ======

  const handleTranslate = async () => {
    if (!marketingText || targetLocales.length === 0) return;
    setIsTranslating(true);

    try {
      const res = await fetch('/api/app-shots/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: marketingText,
          sourceLocale,
          targetLocales,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Translation failed');
      }

      setTranslations(data.translations);
      toast.success(tCommon('success'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('error'));
    } finally {
      setIsTranslating(false);
    }
  };

  // ====== 批量生成多语言截图 ======

  const handleGenerateAll = async () => {
    if (!screenshotBase64 || Object.keys(translations).length === 0) return;
    setIsGeneratingAll(true);
    setLocalizedResults(null);

    try {
      const res = await fetch('/api/app-shots/generate-localized', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          screenshotBase64,
          mimeType,
          translations,
          backgroundColor: backgroundColor || undefined,
          deviceType,
          stylePrompt: stylePrompt || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Batch generation failed');
      }

      setLocalizedResults(data);
      // 统计成功/失败数
      const successCount = Object.keys(data.results || {}).length;
      const errorCount = Object.keys(data.errors || {}).length;
      if (errorCount > 0) {
        toast.warning(`${successCount} succeeded, ${errorCount} failed`);
      } else {
        toast.success(`${successCount} screenshots generated!`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('error'));
    } finally {
      setIsGeneratingAll(false);
    }
  };

  // ====== 语言选择切换 ======

  const toggleLocale = (locale: string) => {
    setTargetLocales((prev) =>
      prev.includes(locale)
        ? prev.filter((l) => l !== locale)   // 已选 → 取消
        : [...prev, locale]                   // 未选 → 添加
    );
  };

  // ====== 下载图片 ======

  const downloadImage = (base64: string, imgMimeType: string, filename: string) => {
    // 创建临时下载链接
    const link = document.createElement('a');
    link.href = `data:${imgMimeType};base64,${base64}`;
    link.download = filename;
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="text-muted-foreground mt-1">{t('subtitle')}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ====== 左列：输入区 ====== */}
        <div className="space-y-6">
          {/* 截屏上传卡片 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                {t('uploadScreenshot')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {previewUrl ? (
                // 已上传：显示预览 + 更换按钮
                <div className="space-y-3">
                  <div className="relative rounded-lg border overflow-hidden bg-muted">
                    <img
                      src={previewUrl}
                      alt={t('uploadedImage')}
                      className="w-full h-auto max-h-[400px] object-contain"
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {t('changeImage')}
                  </Button>
                </div>
              ) : (
                // 未上传：显示拖放区域
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-12 cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors"
                >
                  <ImagePlus className="h-10 w-10 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground text-center">
                    {t('uploadHint')}
                  </p>
                </div>
              )}
              {/* 隐藏的文件输入 */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
              />
            </CardContent>
          </Card>

          {/* AI 文案生成卡片 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                {t('aiCopyTitle')}
              </CardTitle>
              <CardDescription>{t('aiCopyDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 补充上下文输入（可选） */}
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" />
                  {t('aiCopyExtraContext')}
                </Label>
                <Textarea
                  value={extraContext}
                  onChange={(e) => setExtraContext(e.target.value)}
                  placeholder={t('aiCopyExtraContextHint')}
                  rows={3}
                />
              </div>

              {/* AI 生成按钮 */}
              <Button
                variant="outline"
                onClick={handleGenerateCopy}
                disabled={isGeneratingCopy}
                className="w-full"
              >
                {isGeneratingCopy ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('aiCopyGenerating')}
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    {t('aiCopyGenerate')}
                  </>
                )}
              </Button>

              {/* AI 分析到的元数据提示 */}
              {appMetadata && (
                <div className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
                  <p className="font-medium mb-1">{t('aiCopyMetadata')}:</p>
                  {appMetadata.appName ? (
                    <p>{appMetadata.appName}{appMetadata.subtitle ? ` — ${appMetadata.subtitle}` : ''}</p>
                  ) : (
                    <p className="italic">ASC metadata not available</p>
                  )}
                  {appMetadata.description && (
                    <p className="mt-1 line-clamp-2">{appMetadata.description}</p>
                  )}
                  {/* 显示截屏是否被用于分析 */}
                  {appMetadata.hasScreenshot && (
                    <p className="mt-1 text-green-600">+ Screenshot analyzed</p>
                  )}
                </div>
              )}

              {/* 候选文案列表 — 点击填入营销文案 */}
              {copySuggestions.length > 0 && (
                <div className="space-y-2">
                  {copySuggestions.map((copy, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => {
                        setMarketingText(copy);
                        toast.success(t('aiCopySelect'));
                      }}
                      className="w-full text-left rounded-lg border p-3 text-sm hover:bg-accent hover:border-primary/50 transition-colors cursor-pointer"
                    >
                      <span className="font-medium">{copy}</span>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 生成参数卡片 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wand2 className="h-5 w-5" />
                {t('generate')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 营销文案 */}
              <div className="space-y-2">
                <Label>{t('marketingText')} *</Label>
                <Textarea
                  value={marketingText}
                  onChange={(e) => setMarketingText(e.target.value)}
                  placeholder={t('marketingTextHint')}
                  rows={2}
                />
              </div>

              {/* 设备类型 */}
              <div className="space-y-2">
                <Label>{t('deviceType')} *</Label>
                <Select value={deviceType} onValueChange={setDeviceType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEVICE_TYPES.map((d) => (
                      <SelectItem key={d} value={d}>
                        {t(`devices.${d}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 背景颜色 */}
              <div className="space-y-2">
                <Label>{t('backgroundColor')}</Label>
                <Input
                  value={backgroundColor}
                  onChange={(e) => setBackgroundColor(e.target.value)}
                  placeholder={t('backgroundColorHint')}
                />
              </div>

              {/* 风格指令 */}
              <div className="space-y-2">
                <Label>{t('stylePrompt')}</Label>
                <Input
                  value={stylePrompt}
                  onChange={(e) => setStylePrompt(e.target.value)}
                  placeholder={t('stylePromptHint')}
                />
              </div>

              {/* 生成按钮 */}
              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !screenshotBase64 || !marketingText}
                className="w-full"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('generating')}
                  </>
                ) : (
                  <>
                    <Wand2 className="mr-2 h-4 w-4" />
                    {t('generate')}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* ====== 右列：结果区 ====== */}
        <div className="space-y-6">
          {/* 单张生成结果 */}
          {isGenerating && (
            <Card>
              <CardContent className="p-6">
                <div className="space-y-3">
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-[400px] w-full rounded-lg" />
                </div>
              </CardContent>
            </Card>
          )}

          {generatedImage && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-green-500" />
                    {t('generatedResult')}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      downloadImage(
                        generatedImage.imageBase64,
                        generatedImage.mimeType,
                        `app-shot-${deviceType}.png`
                      )
                    }
                  >
                    <Download className="mr-2 h-4 w-4" />
                    {t('downloadImage')}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border overflow-hidden bg-muted">
                  <img
                    src={`data:${generatedImage.mimeType};base64,${generatedImage.imageBase64}`}
                    alt={t('generatedResult')}
                    className="w-full h-auto"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* 多语言生成区 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Languages className="h-5 w-5" />
                {t('multiLanguage')}
              </CardTitle>
              <CardDescription>{t('multiLanguageDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 源语言 */}
              <div className="space-y-2">
                <Label>{t('sourceLocale')}</Label>
                <Select value={sourceLocale} onValueChange={setSourceLocale}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABLE_LOCALES.map((locale) => (
                      <SelectItem key={locale} value={locale}>
                        {t(`locales.${locale}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 目标语言选择 — 用 Badge 按钮切换 */}
              <div className="space-y-2">
                <Label>{t('targetLocales')}</Label>
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_LOCALES.filter((l) => l !== sourceLocale).map((locale) => (
                    <Badge
                      key={locale}
                      variant={targetLocales.includes(locale) ? 'default' : 'outline'}
                      className="cursor-pointer select-none"
                      onClick={() => toggleLocale(locale)}
                    >
                      {t(`locales.${locale}`)}
                      {targetLocales.includes(locale) && (
                        <X className="ml-1 h-3 w-3" />
                      )}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* 翻译按钮 */}
              <Button
                variant="outline"
                onClick={handleTranslate}
                disabled={isTranslating || !marketingText || targetLocales.length === 0}
                className="w-full"
              >
                {isTranslating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('translating')}
                  </>
                ) : (
                  <>
                    <Languages className="mr-2 h-4 w-4" />
                    {t('translateFirst')}
                  </>
                )}
              </Button>

              {/* 翻译结果预览 */}
              {Object.keys(translations).length > 0 && (
                <div className="space-y-2">
                  <Label>{t('translations')}</Label>
                  <div className="rounded-lg border divide-y max-h-[300px] overflow-y-auto">
                    {Object.entries(translations).map(([locale, text]) => (
                      <div key={locale} className="flex items-start gap-3 p-3">
                        <Badge variant="secondary" className="shrink-0 mt-0.5">
                          {locale}
                        </Badge>
                        <p className="text-sm">{text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 批量生成按钮 */}
              {Object.keys(translations).length > 0 && (
                <Button
                  onClick={handleGenerateAll}
                  disabled={isGeneratingAll || !screenshotBase64}
                  className="w-full"
                >
                  {isGeneratingAll ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t('generatingAll')}
                    </>
                  ) : (
                    <>
                      <ImagePlus className="mr-2 h-4 w-4" />
                      {t('generateAll')}
                    </>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ====== 多语言生成结果网格 ====== */}
      {localizedResults && Object.keys(localizedResults.results).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t('generatedScreenshots')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Object.entries(localizedResults.results).map(([locale, img]) => (
                <div key={locale} className="space-y-2">
                  {/* 语言标签 + 下载按钮 */}
                  <div className="flex items-center justify-between">
                    <Badge>{t(`locales.${locale}`)}</Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        downloadImage(
                          img.imageBase64,
                          img.mimeType,
                          `app-shot-${locale}-${deviceType}.png`
                        )
                      }
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                  {/* 截图预览 */}
                  <div className="rounded-lg border overflow-hidden bg-muted">
                    <img
                      src={`data:${img.mimeType};base64,${img.imageBase64}`}
                      alt={`${locale} screenshot`}
                      className="w-full h-auto"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* 失败的语言 */}
            {Object.keys(localizedResults.errors).length > 0 && (
              <div className="mt-4 space-y-2">
                {Object.entries(localizedResults.errors).map(([locale, error]) => (
                  <div
                    key={locale}
                    className="flex items-center gap-2 text-sm text-destructive"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>
                      {t(`locales.${locale}`)}: {error}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* 批量生成中的骨架屏 */}
      {isGeneratingAll && (
        <Card>
          <CardContent className="p-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {targetLocales.map((locale) => (
                <div key={locale} className="space-y-2">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-[200px] w-full rounded-lg" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
