// 证书管理页 — 展示所有证书及其状态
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
import { Shield, AlertTriangle } from 'lucide-react';

interface CertInfo {
  id: string;
  name: string;
  type: string;
  displayName: string;
  expirationDate: string;
  serialNumber: string;
  platform: string | null;
}

export default function CertificatesPage() {
  const t = useTranslations('certificates');
  const tCommon = useTranslations('common');

  const [certs, setCerts] = useState<CertInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCerts = () => {
    setIsLoading(true);
    setError(null);
    fetch('/api/certificates')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setCerts(data.certificates || []);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    loadCerts();
  }, []);

  // 判断证书是否即将过期（30 天内）
  const isExpiringSoon = (date: string) => {
    const diff = new Date(date).getTime() - Date.now();
    return diff < 30 * 24 * 60 * 60 * 1000 && diff > 0;
  };

  const isExpired = (date: string) => new Date(date).getTime() < Date.now();

  return (
    <AppLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">{t('title')}</h1>

        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : error ? (
          <ErrorState message={error} onRetry={loadCerts} />
        ) : certs.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-muted-foreground">
            <Shield className="h-12 w-12" />
            <p>{tCommon('noData')}</p>
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('name')}</TableHead>
                    <TableHead>{t('type')}</TableHead>
                    <TableHead>{t('serial')}</TableHead>
                    <TableHead>{t('expires')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {certs.map((cert) => (
                    <TableRow key={cert.id}>
                      <TableCell className="font-medium">
                        {cert.displayName || cert.name}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{cert.type}</Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {cert.serialNumber}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {new Date(cert.expirationDate).toLocaleDateString()}
                          {isExpired(cert.expirationDate) && (
                            <Badge variant="destructive">{t('expired')}</Badge>
                          )}
                          {isExpiringSoon(cert.expirationDate) && (
                            <Badge variant="secondary" className="gap-1">
                              <AlertTriangle className="h-3 w-3" />
                              {t('expiring')}
                            </Badge>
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
