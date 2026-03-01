// 全局加载页 — 路由切换时显示
// Next.js App Router 在 navigation 时自动使用此组件
import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="flex h-full items-center justify-center p-6">
      <div className="w-full max-w-4xl space-y-6">
        {/* 页面标题骨架 */}
        <Skeleton className="h-8 w-48" />
        {/* 内容区域骨架 */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}
