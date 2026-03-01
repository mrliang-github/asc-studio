// 构建列表页 — 展示 App 的所有 Build
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Package, Clock, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

interface BuildInfo {
  id: string;
  version: string;
  uploadedDate: string;
  expirationDate: string;
  expired: boolean;
  minOsVersion: string;
  processingState: string;
  iconUrl: string | null;
}

// 处理状态对应的图标和颜色
function ProcessingBadge({ state, t }: { state: string; t: (key: string) => string }) {
  switch (state) {
    case 'VALID':
      return (
        <Badge variant="default" className="gap-1">
          <CheckCircle className="h-3 w-3" />
          {t('states.VALID')}
        </Badge>
      );
    case 'PROCESSING':
      return (
        <Badge variant="secondary" className="gap-1">
          <Clock className="h-3 w-3 animate-spin" />
          {t('states.PROCESSING')}
        </Badge>
      );
    case 'FAILED':
      return (
        <Badge variant="destructive" className="gap-1">
          <XCircle className="h-3 w-3" />
          {t('states.FAILED')}
        </Badge>
      );
    case 'INVALID':
      return (
        <Badge variant="destructive" className="gap-1">
          <AlertTriangle className="h-3 w-3" />
          {t('states.INVALID')}
        </Badge>
      );
    default:
      return <Badge variant="outline">{state}</Badge>;
  }
}

export default function BuildsPage() {
  const params = useParams();
  const appId = params.appId as string;
  const t = useTranslations('buildPages');
  const tCommon = useTranslations('common');

  const [builds, setBuilds] = useState<BuildInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBuilds = () => {
    setIsLoading(true);
    setError(null);
    fetch(`/api/apps/${appId}/builds`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setBuilds(data.builds || []);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setIsLoading(false);
      });
  };

  // 加载构建列表
  useEffect(() => {
    loadBuilds();
  }, [appId]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadBuilds} />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('title')}</h1>

      {builds.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-muted-foreground">
          <Package className="h-12 w-12" />
          <p>{tCommon('noData')}</p>
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('build')}</TableHead>
                  <TableHead>{tCommon('status')}</TableHead>
                  <TableHead>{t('minOs')}</TableHead>
                  <TableHead>{t('uploaded')}</TableHead>
                  <TableHead>{t('expires')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {builds.map((build) => (
                  <TableRow
                    key={build.id}
                    className={build.expired ? 'opacity-50' : ''}
                  >
                    {/* 构建版本号 + 图标 */}
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {build.iconUrl ? (
                          <img
                            src={build.iconUrl}
                            alt=""
                            className="h-8 w-8 rounded-lg"
                          />
                        ) : (
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                            <Package className="h-4 w-4 text-muted-foreground" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium">{build.version}</p>
                          {build.expired && (
                            <p className="text-xs text-destructive">{t('expired')}</p>
                          )}
                        </div>
                      </div>
                    </TableCell>

                    {/* 处理状态 */}
                    <TableCell>
                      <ProcessingBadge state={build.processingState} t={(key) => t(key as Parameters<typeof t>[0])} />
                    </TableCell>

                    {/* 最低系统版本 */}
                    <TableCell className="text-muted-foreground">
                      {build.minOsVersion}
                    </TableCell>

                    {/* 上传时间 */}
                    <TableCell className="text-muted-foreground">
                      {new Date(build.uploadedDate).toLocaleDateString()}
                    </TableCell>

                    {/* 过期时间 */}
                    <TableCell className="text-muted-foreground">
                      {new Date(build.expirationDate).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
