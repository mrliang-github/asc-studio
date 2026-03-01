// 版本列表页 — 展示 App 的所有版本
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ArrowRight } from 'lucide-react';

interface VersionInfo {
  id: string;
  platform: string;
  versionString: string;
  state: string;
  releaseType: string | null;
  createdDate: string;
  downloadable: boolean;
}

// 版本状态的颜色映射
function getStateBadgeVariant(state: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (state) {
    case 'READY_FOR_DISTRIBUTION':
      return 'default';
    case 'PREPARE_FOR_SUBMISSION':
    case 'WAITING_FOR_REVIEW':
      return 'secondary';
    case 'REJECTED':
    case 'METADATA_REJECTED':
    case 'DEVELOPER_REJECTED':
      return 'destructive';
    default:
      return 'outline';
  }
}

export default function VersionsPage() {
  const params = useParams();
  const appId = params.appId as string;
  const t = useTranslations('versions');

  const [versions, setVersions] = useState<VersionInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  // 错误状态 — 区分"加载失败"和"无数据"
  const [error, setError] = useState<string | null>(null);

  const loadVersions = () => {
    setIsLoading(true);
    setError(null);
    fetch(`/api/apps/${appId}/versions`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setVersions(data.versions || []);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    loadVersions();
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
    return <ErrorState message={error} onRetry={loadVersions} />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('title')}</h1>

      {versions.length === 0 ? (
        <p className="text-muted-foreground py-8 text-center">
          {t('noVersions')}
        </p>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('versionString')}</TableHead>
                  <TableHead>{t('platform')}</TableHead>
                  <TableHead>{t('state')}</TableHead>
                  <TableHead>{t('releaseType')}</TableHead>
                  <TableHead>{t('createdDate')}</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {versions.map((version) => (
                  <TableRow key={version.id}>
                    <TableCell className="font-medium">
                      {version.versionString}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{version.platform}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStateBadgeVariant(version.state)}>
                        {t(`states.${version.state}` as Parameters<typeof t>[0])}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {version.releaseType || '-'}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(version.createdDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Link href={`/apps/${appId}/versions/${version.id}`}>
                        <Button variant="ghost" size="icon">
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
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
