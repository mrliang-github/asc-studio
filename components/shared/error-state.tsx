// 统一错误状态组件 — 数据加载失败时显示
// 提供图标、错误消息和重试按钮
'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  // 错误消息（可选，默认使用 i18n 的通用错误文案）
  message?: string;
  // 重试回调（不传则不显示重试按钮）
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const t = useTranslations('common');

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-muted-foreground">
      {/* 错误图标 */}
      <AlertCircle className="h-12 w-12 text-destructive/60" />
      {/* 错误标题 */}
      <p className="text-lg font-medium text-foreground">{t('errorTitle')}</p>
      {/* 错误详情 */}
      <p className="max-w-md text-center text-sm">
        {message || t('errorDescription')}
      </p>
      {/* 重试按钮 */}
      {onRetry && (
        <Button variant="outline" onClick={onRetry} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          {t('retry')}
        </Button>
      )}
    </div>
  );
}
