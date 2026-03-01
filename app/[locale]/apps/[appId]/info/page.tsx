// App 信息本地化页 — 编辑 App 名称、副标题、隐私政策等
// 复用多语言对比编辑的模式
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { Save, Loader2, AlertCircle } from 'lucide-react';

interface AppInfoLocalization {
  id: string;
  locale: string;
  name: string;
  subtitle: string;
  privacyPolicyUrl: string;
  privacyChoicesUrl: string;
  privacyPolicyText: string;
}

// App 信息的可编辑字段
const FIELDS = [
  { key: 'name', label: 'App Name', maxLength: 30 },
  { key: 'subtitle', label: 'Subtitle', maxLength: 30 },
  { key: 'privacyPolicyUrl', label: 'Privacy Policy URL' },
  { key: 'privacyChoicesUrl', label: 'Privacy Choices URL' },
] as const;

type FieldKey = typeof FIELDS[number]['key'];

export default function AppInfoPage() {
  const params = useParams();
  const appId = params.appId as string;
  const t = useTranslations('appDetail');
  const tCommon = useTranslations('common');

  const [localizations, setLocalizations] = useState<AppInfoLocalization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [dirtyFields, setDirtyFields] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch(`/api/apps/${appId}/info`)
      .then((r) => r.json())
      .then((data) => {
        setLocalizations(data.localizations || []);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, [appId]);

  // 更新字段值
  const updateField = useCallback(
    (locale: string, field: FieldKey, value: string) => {
      setLocalizations((prev) =>
        prev.map((loc) =>
          loc.locale === locale ? { ...loc, [field]: value } : loc
        )
      );
      setDirtyFields((prev) => new Set(prev).add(`${locale}:${field}`));
    },
    []
  );

  // 保存所有修改
  const handleSave = async () => {
    if (dirtyFields.size === 0) return;
    setIsSaving(true);

    try {
      const modifiedLocales = new Set(
        Array.from(dirtyFields).map((k) => k.split(':')[0])
      );

      const updates = localizations
        .filter((loc) => modifiedLocales.has(loc.locale))
        .map((loc) => ({
          id: loc.id,
          name: loc.name,
          subtitle: loc.subtitle,
          privacyPolicyUrl: loc.privacyPolicyUrl,
          privacyChoicesUrl: loc.privacyChoicesUrl,
        }));

      const res = await fetch(`/api/apps/${appId}/info`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates }),
      });

      if (res.ok) {
        toast.success(tCommon('success'));
        setDirtyFields(new Set());
      } else {
        toast.error(tCommon('error'));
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
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (localizations.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">{t('appInfo')}</h1>
        <div className="flex items-center gap-2 py-8 text-muted-foreground justify-center">
          <AlertCircle className="h-5 w-5" />
          <p>{tCommon('noData')}</p>
        </div>
      </div>
    );
  }

  const hasDirty = dirtyFields.size > 0;

  return (
    <div className="space-y-6">
      {/* 标题 + 保存 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">{t('appInfo')}</h1>
          {localizations.map((loc) => (
            <Badge key={loc.locale} variant="outline">{loc.locale}</Badge>
          ))}
        </div>
        <Button onClick={handleSave} disabled={!hasDirty || isSaving}>
          {isSaving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          {tCommon('save')}
        </Button>
      </div>

      {/* 多语言对比编辑 */}
      <ScrollArea className="w-full">
        <div className="min-w-[600px] space-y-4">
          {FIELDS.map((field) => (
            <Card key={field.key}>
              <CardHeader className="py-3">
                <CardTitle className="text-sm">{field.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className="grid gap-4"
                  style={{
                    gridTemplateColumns: `repeat(${localizations.length}, 1fr)`,
                  }}
                >
                  {localizations.map((loc) => {
                    const value = loc[field.key];
                    const isDirty = dirtyFields.has(`${loc.locale}:${field.key}`);

                    return (
                      <div key={loc.locale} className="space-y-1">
                        <div className="flex items-center gap-1">
                          <Badge
                            variant={isDirty ? 'default' : 'outline'}
                            className="text-xs"
                          >
                            {loc.locale}
                          </Badge>
                        </div>
                        <Input
                          value={value}
                          onChange={(e) =>
                            updateField(loc.locale, field.key, e.target.value)
                          }
                          className="text-sm"
                          maxLength={'maxLength' in field ? field.maxLength : undefined}
                        />
                        {'maxLength' in field && (
                          <p className="text-xs text-muted-foreground text-right">
                            {value.length}/{field.maxLength}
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
