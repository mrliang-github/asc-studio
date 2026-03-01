// 多语言对比编辑器 — ASC Studio 核心差异化组件
// 一屏显示所有语言的所有字段，支持并排对比编辑
// 设计灵感：Excel 表格式编辑，行=字段，列=语言
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { Save, Loader2, AlertCircle } from 'lucide-react';

// 本地化数据结构
interface Localization {
  id: string;
  locale: string;
  description: string;
  keywords: string;
  whatsNew: string;
  promotionalText: string;
  marketingUrl: string;
  supportUrl: string;
}

// 可编辑的字段列表
const EDITABLE_FIELDS = [
  { key: 'description', multiline: true },
  { key: 'whatsNew', multiline: true },
  { key: 'keywords', multiline: false },
  { key: 'promotionalText', multiline: true },
  { key: 'supportUrl', multiline: false },
  { key: 'marketingUrl', multiline: false },
] as const;

type EditableField = typeof EDITABLE_FIELDS[number]['key'];

interface LocalizationEditorProps {
  appId: string;
  versionId: string;
}

export function LocalizationEditor({ appId, versionId }: LocalizationEditorProps) {
  const t = useTranslations('localization');
  const tVersions = useTranslations('versions');
  const tCommon = useTranslations('common');

  const [localizations, setLocalizations] = useState<Localization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  // 追踪哪些字段被修改过（locale:field 格式）
  const [dirtyFields, setDirtyFields] = useState<Set<string>>(new Set());

  // 加载本地化数据
  useEffect(() => {
    fetch(`/api/apps/${appId}/versions/${versionId}/localizations`)
      .then((r) => r.json())
      .then((data) => {
        setLocalizations(data.localizations || []);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, [appId, versionId]);

  // 更新单个字段的值
  const updateField = useCallback(
    (locale: string, field: EditableField, value: string) => {
      setLocalizations((prev) =>
        prev.map((loc) =>
          loc.locale === locale ? { ...loc, [field]: value } : loc
        )
      );
      // 标记为已修改
      setDirtyFields((prev) => new Set(prev).add(`${locale}:${field}`));
    },
    []
  );

  // 保存所有修改
  const handleSaveAll = async () => {
    if (dirtyFields.size === 0) return;

    setIsSaving(true);
    try {
      // 构建更新请求 — 只发送有修改的本地化
      const modifiedLocales = new Set(
        Array.from(dirtyFields).map((key) => key.split(':')[0])
      );

      const updates = localizations
        .filter((loc) => modifiedLocales.has(loc.locale))
        .map((loc) => ({
          id: loc.id,
          locale: loc.locale,
          description: loc.description,
          keywords: loc.keywords,
          whatsNew: loc.whatsNew,
          promotionalText: loc.promotionalText,
          marketingUrl: loc.marketingUrl,
          supportUrl: loc.supportUrl,
        }));

      const res = await fetch(
        `/api/apps/${appId}/versions/${versionId}/localizations`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ updates }),
        }
      );

      if (res.ok) {
        toast.success(tCommon('success'));
        setDirtyFields(new Set());
      } else {
        const data = await res.json();
        toast.error(data.error || tCommon('error'));
      }
    } catch {
      toast.error(tCommon('error'));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (localizations.length === 0) {
    return (
      <div className="flex items-center gap-2 py-8 text-muted-foreground justify-center">
        <AlertCircle className="h-5 w-5" />
        <p>{tCommon('noData')}</p>
      </div>
    );
  }

  const hasDirtyFields = dirtyFields.size > 0;

  return (
    <div className="space-y-4">
      {/* 工具栏 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">{t('compareEditor')}</h2>
          {/* 显示支持的语言标签 */}
          {localizations.map((loc) => (
            <Badge key={loc.locale} variant="outline">
              {loc.locale}
            </Badge>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {hasDirtyFields && (
            <Badge variant="secondary">
              <AlertCircle className="mr-1 h-3 w-3" />
              {t('unsavedChanges')}
            </Badge>
          )}
          <Button onClick={handleSaveAll} disabled={!hasDirtyFields || isSaving}>
            {isSaving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {t('saveAll')}
          </Button>
        </div>
      </div>

      {/* 多语言对比表格 */}
      <ScrollArea className="w-full">
        <div className="min-w-[800px]">
          {/* 对每个可编辑字段创建一行 */}
          {EDITABLE_FIELDS.map((fieldConfig) => (
            <Card key={fieldConfig.key} className="mb-4">
              <CardHeader className="py-3">
                <CardTitle className="text-sm font-medium">
                  {tVersions(fieldConfig.key as Parameters<typeof tVersions>[0])}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* 每种语言一列 */}
                <div
                  className="grid gap-4"
                  style={{
                    gridTemplateColumns: `repeat(${localizations.length}, 1fr)`,
                  }}
                >
                  {localizations.map((loc) => {
                    const isDirty = dirtyFields.has(
                      `${loc.locale}:${fieldConfig.key}`
                    );
                    const value = loc[fieldConfig.key];

                    return (
                      <div key={loc.locale} className="space-y-1">
                        {/* 语言标签 + 修改标记 */}
                        <div className="flex items-center gap-1">
                          <Badge
                            variant={isDirty ? 'default' : 'outline'}
                            className="text-xs"
                          >
                            {loc.locale}
                          </Badge>
                          {isDirty && (
                            <span className="text-xs text-orange-500">*</span>
                          )}
                        </div>

                        {/* 输入框 — 多行字段用 Textarea，单行用 Input */}
                        {fieldConfig.multiline ? (
                          <Textarea
                            value={value}
                            onChange={(e) =>
                              updateField(
                                loc.locale,
                                fieldConfig.key,
                                e.target.value
                              )
                            }
                            rows={4}
                            className="text-sm"
                          />
                        ) : (
                          <Input
                            value={value}
                            onChange={(e) =>
                              updateField(
                                loc.locale,
                                fieldConfig.key,
                                e.target.value
                              )
                            }
                            className="text-sm"
                          />
                        )}

                        {/* 字符数统计（对 keywords 和 description 有用） */}
                        {(fieldConfig.key === 'keywords' ||
                          fieldConfig.key === 'description') && (
                          <p className="text-xs text-muted-foreground text-right">
                            {value.length}
                            {fieldConfig.key === 'keywords' ? '/100' : ''}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
