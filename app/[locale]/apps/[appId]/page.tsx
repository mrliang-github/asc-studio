// App 概览页 — 展示 App 基本信息和快捷操作
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import {
  FileText,
  Image as ImageIcon,
  Send,
  Package,
} from 'lucide-react';

interface AppDetail {
  id: string;
  name: string;
  bundleId: string;
  sku: string;
  primaryLocale: string;
}

interface VersionInfo {
  id: string;
  platform: string;
  versionString: string;
  state: string;
  createdDate: string;
}

export default function AppOverviewPage() {
  const params = useParams();
  const appId = params.appId as string;
  const t = useTranslations('apps');
  const tVersions = useTranslations('versions');
  const tNav = useTranslations('appDetail');

  const [app, setApp] = useState<AppDetail | null>(null);
  const [versions, setVersions] = useState<VersionInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 并行加载 App 详情和版本列表
  const loadData = () => {
    setIsLoading(true);
    setError(null);
    Promise.all([
      fetch(`/api/apps/${appId}`).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      }),
      fetch(`/api/apps/${appId}/versions`).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      }),
    ])
      .then(([appData, versionsData]) => {
        setApp(appData);
        setVersions(versionsData.versions || []);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, [appId]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  if (error || !app) {
    return <ErrorState message={error || undefined} onRetry={loadData} />;
  }

  // 找到最新版本（最近创建的）
  const latestVersion = versions[0];

  return (
    <div className="space-y-6">
      {/* App 基本信息 */}
      <div>
        <h1 className="text-2xl font-bold">{app.name}</h1>
        <div className="flex gap-2 mt-2">
          <Badge variant="secondary" className="font-mono">{app.bundleId}</Badge>
          <Badge variant="outline">{app.sku}</Badge>
          <Badge variant="outline">{app.primaryLocale}</Badge>
        </div>
      </div>

      {/* 快捷操作卡片 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href={`/apps/${appId}/versions`}>
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <FileText className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-sm">{tNav('versions')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{versions.length}</p>
            </CardContent>
          </Card>
        </Link>

        <Link href={`/apps/${appId}/builds`}>
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <Package className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-sm">{tNav('builds')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {tNav('builds')}
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href={`/apps/${appId}/app-shots`}>
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <ImageIcon className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-sm">{tNav('appShots')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{tNav('appShots')}</p>
            </CardContent>
          </Card>
        </Link>

        <Link href={`/apps/${appId}/testflight`}>
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <Send className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-sm">{tNav('testflight')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">TestFlight</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* 最新版本信息 */}
      {latestVersion && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {tVersions('currentVersion')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div>
                <p className="text-2xl font-bold">{latestVersion.versionString}</p>
                <p className="text-sm text-muted-foreground">{latestVersion.platform}</p>
              </div>
              <Badge
                variant={
                  latestVersion.state === 'READY_FOR_DISTRIBUTION'
                    ? 'default'
                    : latestVersion.state === 'PREPARE_FOR_SUBMISSION'
                    ? 'secondary'
                    : 'outline'
                }
              >
                {tVersions(`states.${latestVersion.state}` as Parameters<typeof tVersions>[0])}
              </Badge>
              <div className="ml-auto">
                <Link href={`/apps/${appId}/versions`}>
                  <Button variant="outline" size="sm">
                    {tVersions('editVersion')}
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
