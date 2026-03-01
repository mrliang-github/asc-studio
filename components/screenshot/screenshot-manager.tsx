// 截图管理器 — 按设备/语言分 Tab，支持上传和排序
// 核心交互：选择语言 → 选择设备 → 查看/上传截图
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { Upload, Trash2, GripVertical, ImageIcon } from 'lucide-react';

// 截图数据结构
interface ScreenshotInfo {
  id: string;
  fileName: string;
  fileSize: number;
  imageUrl: string | null;
  state: string;
}

interface ScreenshotSetInfo {
  id: string;
  displayType: string;
  screenshots: ScreenshotInfo[];
}

interface LocaleScreenshots {
  locale: string;
  localizationId: string;
  screenshotSets: ScreenshotSetInfo[];
}

// 设备类型到友好名称的映射
const DEVICE_LABELS: Record<string, string> = {
  'APP_IPHONE_67': 'iPhone 6.7"',
  'APP_IPHONE_61': 'iPhone 6.1"',
  'APP_IPHONE_65': 'iPhone 6.5"',
  'APP_IPHONE_55': 'iPhone 5.5"',
  'APP_IPAD_PRO_3GEN_129': 'iPad Pro 12.9"',
  'APP_IPAD_PRO_3GEN_11': 'iPad Pro 11"',
  'APP_DESKTOP': 'Mac',
};

interface ScreenshotManagerProps {
  appId: string;
  versionId: string;
}

export function ScreenshotManager({ appId, versionId }: ScreenshotManagerProps) {
  const t = useTranslations('screenshots');
  const tCommon = useTranslations('common');

  const [data, setData] = useState<LocaleScreenshots[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeLocale, setActiveLocale] = useState<string>('');

  // 加载截图数据
  const loadScreenshots = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/apps/${appId}/versions/${versionId}/screenshots`
      );
      const json = await res.json();
      const screenshots = json.screenshots || [];
      setData(screenshots);
      // 默认选中第一个语言
      if (screenshots.length > 0 && !activeLocale) {
        setActiveLocale(screenshots[0].locale);
      }
      setIsLoading(false);
    } catch {
      setIsLoading(false);
    }
  }, [appId, versionId, activeLocale]);

  useEffect(() => {
    loadScreenshots();
  }, [loadScreenshots]);

  // 处理文件上传
  const handleUpload = async (
    localizationId: string,
    displayType: string,
    files: FileList
  ) => {
    for (const file of Array.from(files)) {
      try {
        // Step 1: 预留截图位置，获取上传 URL
        const reserveRes = await fetch(
          `/api/apps/${appId}/versions/${versionId}/screenshots`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              localizationId,
              displayType,
              fileName: file.name,
              fileSize: file.size,
            }),
          }
        );

        if (!reserveRes.ok) {
          const err = await reserveRes.json();
          toast.error(err.error || 'Upload failed');
          continue;
        }

        const { uploadOperations } = await reserveRes.json();

        // Step 2: 上传文件数据到 Apple 提供的 URL
        if (uploadOperations) {
          const buffer = await file.arrayBuffer();
          for (const op of uploadOperations) {
            const chunk = buffer.slice(op.offset, op.offset + op.length);
            const headers: Record<string, string> = {};
            op.requestHeaders.forEach(
              (h: { name: string; value: string }) => {
                headers[h.name] = h.value;
              }
            );
            await fetch(op.url, {
              method: op.method,
              headers,
              body: chunk,
            });
          }
        }

        toast.success(`${file.name} uploaded`);
      } catch {
        toast.error(`Failed to upload ${file.name}`);
      }
    }

    // 刷新截图列表
    loadScreenshots();
  };

  // 删除截图
  const handleDelete = async (screenshotId: string) => {
    try {
      const res = await fetch(
        `/api/apps/${appId}/versions/${versionId}/screenshots/${screenshotId}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        toast.success(tCommon('success'));
        loadScreenshots();
      }
    } catch {
      toast.error(tCommon('error'));
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
        <ImageIcon className="h-12 w-12" />
        <p>{t('noScreenshots')}</p>
      </div>
    );
  }

  // 当前选中语言的截图数据
  const currentLocaleData = data.find((d) => d.locale === activeLocale);

  return (
    <div className="space-y-4">
      {/* 语言 Tab 切换 */}
      <Tabs value={activeLocale} onValueChange={setActiveLocale}>
        <TabsList>
          {data.map((locale) => (
            <TabsTrigger key={locale.locale} value={locale.locale}>
              {locale.locale}
              <Badge variant="outline" className="ml-2 text-xs">
                {locale.screenshotSets.reduce(
                  (sum, set) => sum + set.screenshots.length,
                  0
                )}
              </Badge>
            </TabsTrigger>
          ))}
        </TabsList>

        {data.map((localeData) => (
          <TabsContent key={localeData.locale} value={localeData.locale}>
            <div className="space-y-6">
              {/* 按设备类型分组 */}
              {Object.entries(DEVICE_LABELS).map(([deviceType, label]) => {
                const set = localeData.screenshotSets.find(
                  (s) => s.displayType === deviceType
                );

                return (
                  <Card key={deviceType}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-medium">{label}</h3>
                        {/* 上传按钮 */}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            // 创建隐藏的 file input 触发文件选择
                            const input = document.createElement('input');
                            input.type = 'file';
                            input.multiple = true;
                            input.accept = 'image/png,image/jpeg';
                            input.onchange = () => {
                              if (input.files) {
                                handleUpload(
                                  localeData.localizationId,
                                  deviceType,
                                  input.files
                                );
                              }
                            };
                            input.click();
                          }}
                        >
                          <Upload className="mr-2 h-3 w-3" />
                          {t('uploadScreenshots')}
                        </Button>
                      </div>

                      {/* 截图网格 */}
                      {set && set.screenshots.length > 0 ? (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                          {set.screenshots.map((screenshot) => (
                            <div
                              key={screenshot.id}
                              className="group relative rounded-lg border overflow-hidden bg-muted aspect-[9/19.5]"
                            >
                              {/* 截图图片 */}
                              {screenshot.imageUrl ? (
                                <img
                                  src={screenshot.imageUrl}
                                  alt={screenshot.fileName}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center">
                                  <ImageIcon className="h-8 w-8 text-muted-foreground" />
                                </div>
                              )}

                              {/* 悬浮操作 */}
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-white hover:text-white"
                                >
                                  <GripVertical className="h-4 w-4" />
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="text-white hover:text-red-400"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>
                                        {tCommon('delete')}
                                      </AlertDialogTitle>
                                      <AlertDialogDescription>
                                        {t('deleteConfirm')}
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>
                                        {tCommon('cancel')}
                                      </AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() =>
                                          handleDelete(screenshot.id)
                                        }
                                      >
                                        {tCommon('delete')}
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>

                              {/* 状态标记 */}
                              {screenshot.state !== 'COMPLETE' && (
                                <Badge
                                  variant="secondary"
                                  className="absolute bottom-1 left-1 text-xs"
                                >
                                  {screenshot.state}
                                </Badge>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        // 空状态 — 拖拽提示
                        <div className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed p-8 text-muted-foreground">
                          <Upload className="h-8 w-8" />
                          <p className="text-sm">{t('dragDrop')}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
