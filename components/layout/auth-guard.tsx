// 路由守卫 — 未连接 Apple API 时重定向到 /setup
'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';
import { useRouter } from '@/i18n/navigation';
import { Skeleton } from '@/components/ui/skeleton';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isConnected, isChecking, checkConnection } = useAuthStore();
  const router = useRouter();

  // 组件挂载时检查连接状态
  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  // 未连接时重定向到设置页
  useEffect(() => {
    if (!isChecking && !isConnected) {
      router.replace('/setup');
    }
  }, [isChecking, isConnected, router]);

  // 检查中显示骨架屏
  if (isChecking) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="space-y-4 w-96">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    );
  }

  // 未连接时不渲染子组件（等待重定向）
  if (!isConnected) {
    return null;
  }

  return <>{children}</>;
}
