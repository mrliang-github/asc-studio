// 描述文件管理页 — 列表展示
'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { AppLayout } from '@/components/layout/app-layout';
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
import { FileCheck, AlertTriangle } from 'lucide-react';

interface ProfileInfo {
  id: string;
  name: string;
  type: string;
  state: string;
  uuid: string;
  createdDate: string;
  expirationDate: string;
  platform: string | null;
}

export default function ProfilesPage() {
  const t = useTranslations('profilePages');
  const tCommon = useTranslations('common');
  const tCerts = useTranslations('certificates');

  const [profiles, setProfiles] = useState<ProfileInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfiles = () => {
    setIsLoading(true);
    setError(null);
    fetch('/api/profiles')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setProfiles(data.profiles || []);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    loadProfiles();
  }, []);

  const isExpiringSoon = (date: string) => {
    const diff = new Date(date).getTime() - Date.now();
    return diff < 30 * 24 * 60 * 60 * 1000 && diff > 0;
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">{t('title')}</h1>

        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : error ? (
          <ErrorState message={error} onRetry={loadProfiles} />
        ) : profiles.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-muted-foreground">
            <FileCheck className="h-12 w-12" />
            <p>{tCommon('noData')}</p>
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{tCommon('name')}</TableHead>
                    <TableHead>{tCommon('type')}</TableHead>
                    <TableHead>{tCommon('status')}</TableHead>
                    <TableHead>{t('uuid')}</TableHead>
                    <TableHead>{tCerts('expires')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {profiles.map((profile) => (
                    <TableRow key={profile.id}>
                      <TableCell className="font-medium">
                        {profile.name}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {t(`types.${profile.type}` as Parameters<typeof t>[0])}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            profile.state === 'ACTIVE' ? 'default' :
                            profile.state === 'INVALID' ? 'destructive' :
                            'secondary'
                          }
                        >
                          {profile.state}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground max-w-[180px] truncate">
                        {profile.uuid}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {new Date(profile.expirationDate).toLocaleDateString()}
                          {isExpiringSoon(profile.expirationDate) && (
                            <AlertTriangle className="h-3 w-3 text-orange-500" />
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
