// 全局错误边界 — 捕获未处理的渲染异常
// Next.js App Router 要求 error.tsx 必须是客户端组件
'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('common');

  // 将错误记录到控制台（生产环境可替换为错误追踪服务）
  useEffect(() => {
    console.error('Unhandled error:', error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6">
      {/* 错误图标 */}
      <AlertCircle className="h-16 w-16 text-destructive/60" />
      {/* 错误标题 */}
      <h2 className="text-xl font-bold">{t('errorTitle')}</h2>
      {/* 错误描述 */}
      <p className="max-w-md text-center text-muted-foreground">
        {t('errorDescription')}
      </p>
      {/* 开发模式下显示错误详情 */}
      {process.env.NODE_ENV === 'development' && (
        <pre className="max-w-lg overflow-auto rounded-lg bg-muted p-4 text-xs">
          {error.message}
        </pre>
      )}
      {/* 重试按钮 — 调用 reset() 会尝试重新渲染该路由段 */}
      <Button onClick={reset} className="gap-2">
        <RefreshCw className="h-4 w-4" />
        {t('retry')}
      </Button>
    </div>
  );
}
