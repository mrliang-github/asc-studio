// 版本详情页 — 编辑版本信息、本地化、截图，一键提交审核
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { Send, Loader2 } from 'lucide-react';
import { LocalizationEditor } from '@/components/localization/localization-editor';
import { ScreenshotManager } from '@/components/screenshot/screenshot-manager';

interface VersionDetail {
  id: string;
  platform: string;
  versionString: string;
  state: string;
  releaseType: string | null;
  createdDate: string;
}

export default function VersionDetailPage() {
  const params = useParams();
  const appId = params.appId as string;
  const versionId = params.versionId as string;
  const t = useTranslations('versions');
  const tCommon = useTranslations('common');

  const [version, setVersion] = useState<VersionDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 加载版本详情
  useEffect(() => {
    fetch(`/api/apps/${appId}/versions`)
      .then((r) => r.json())
      .then((data) => {
        // 从版本列表中找到当前版本
        const found = (data.versions || []).find(
          (v: VersionDetail) => v.id === versionId
        );
        setVersion(found || null);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, [appId, versionId]);

  // 提交审核
  const handleSubmitForReview = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch(
        `/api/apps/${appId}/versions/${versionId}/submit`,
        { method: 'POST' }
      );
      if (res.ok) {
        toast.success(t('submitSuccess'));
        // 刷新版本状态
        setVersion((v) =>
          v ? { ...v, state: 'WAITING_FOR_REVIEW' } : v
        );
      } else {
        const data = await res.json();
        toast.error(data.error || 'Submit failed');
      }
    } catch {
      toast.error(tCommon('error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !version) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  // 只有 PREPARE_FOR_SUBMISSION 状态才能提交审核
  const canSubmit = version.state === 'PREPARE_FOR_SUBMISSION';

  return (
    <div className="space-y-6">
      {/* 版本头部信息 */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">
            v{version.versionString}
          </h1>
          <div className="flex gap-2">
            <Badge variant="outline">{version.platform}</Badge>
            <Badge>{t(`states.${version.state}` as Parameters<typeof t>[0])}</Badge>
          </div>
        </div>

        {/* 提交审核按钮 */}
        {canSubmit && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button>
                <Send className="mr-2 h-4 w-4" />
                {t('submitForReview')}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t('submitForReview')}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t('confirmSubmit')}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{tCommon('cancel')}</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleSubmitForReview}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {tCommon('confirm')}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {/* Tab 切换：本地化 / 截图 */}
      <Tabs defaultValue="localizations">
        <TabsList>
          <TabsTrigger value="localizations">
            {t('localizations')}
          </TabsTrigger>
          <TabsTrigger value="screenshots">
            {t('screenshots')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="localizations" className="mt-4">
          <LocalizationEditor appId={appId} versionId={versionId} />
        </TabsContent>

        <TabsContent value="screenshots" className="mt-4">
          <ScreenshotManager appId={appId} versionId={versionId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
