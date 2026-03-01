// App 详情布局 — 加载 App 信息并传给 Sidebar 显示子导航
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AppLayout } from '@/components/layout/app-layout';
import { Skeleton } from '@/components/ui/skeleton';

interface AppBasicInfo {
  id: string;
  name: string;
}

export default function AppDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const appId = params.appId as string;
  const [app, setApp] = useState<AppBasicInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 加载 App 基本信息（用于 Sidebar 显示 App 名称）
  useEffect(() => {
    fetch(`/api/apps/${appId}`)
      .then((res) => res.json())
      .then((data) => {
        setApp({ id: data.id, name: data.name });
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, [appId]);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96" />
        </div>
      </AppLayout>
    );
  }

  return <AppLayout currentApp={app}>{children}</AppLayout>;
}
