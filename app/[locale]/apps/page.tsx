// Apps 列表页 — 展示所有 App 的卡片网格
'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useAppStore } from '@/lib/store/app-store';
import { AppLayout } from '@/components/layout/app-layout';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import { ArrowRight } from 'lucide-react';

export default function AppsPage() {
  const t = useTranslations('apps');
  const { apps, isLoading, error, fetchApps } = useAppStore();

  // 组件挂载时加载 App 列表
  useEffect(() => {
    fetchApps();
  }, [fetchApps]);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div>
          <h1 className="text-2xl font-bold">{t('title')}</h1>
          <p className="text-muted-foreground">{t('subtitle')}</p>
        </div>

        {/* 加载中骨架屏 */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-48" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-4 w-24" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : error ? (
          // 错误状态 — 显示错误信息和重试按钮
          <ErrorState message={error} onRetry={fetchApps} />
        ) : apps.length === 0 ? (
          // 空状态
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <p className="text-lg">{t('noApps')}</p>
          </div>
        ) : (
          // App 卡片网格
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {apps.map((app) => (
              <Link key={app.id} href={`/apps/${app.id}`}>
                <Card className="cursor-pointer transition-all hover:shadow-md hover:border-primary/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-base">{app.name}</CardTitle>
                        <CardDescription className="font-mono text-xs">
                          {app.bundleId}
                        </CardDescription>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {app.sku}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {app.primaryLocale}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
