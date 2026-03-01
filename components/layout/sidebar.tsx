// 侧边栏导航 — 全局 Sidebar 组件
// 包含主导航（Apps、证书等）和当前 App 的子导航
'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutGrid,
  Shield,
  Key,
  Smartphone,
  FileCheck,
  Settings,
  ChevronLeft,
  Box,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

// 导航项定义
interface NavItem {
  href: string;
  labelKey: string;
  icon: React.ElementType;
}

// 主导航项
const mainNavItems: NavItem[] = [
  { href: '/apps', labelKey: 'apps', icon: LayoutGrid },
  { href: '/certificates', labelKey: 'certificates', icon: Shield },
  { href: '/bundle-ids', labelKey: 'bundleIds', icon: Box },
  { href: '/devices', labelKey: 'devices', icon: Smartphone },
  { href: '/profiles', labelKey: 'profiles', icon: FileCheck },
];

interface SidebarProps {
  // 当前 App 信息（在 App 详情页时显示子导航）
  currentApp?: { id: string; name: string } | null;
}

export function Sidebar({ currentApp }: SidebarProps) {
  const t = useTranslations('nav');
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-60 flex-col border-r bg-sidebar text-sidebar-foreground">
      {/* Logo 区域 */}
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
          A
        </div>
        <span className="font-semibold text-lg">ASC Studio</span>
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        {/* 如果在 App 详情页，显示返回按钮和子导航 */}
        {currentApp ? (
          <AppSubNav appId={currentApp.id} appName={currentApp.name} />
        ) : (
          // 主导航
          <nav className="space-y-1">
            {mainNavItems.map((item) => {
              // 判断当前路径是否匹配（高亮活跃状态）
              const isActive = pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {t(item.labelKey)}
                </Link>
              );
            })}
          </nav>
        )}
      </ScrollArea>

      {/* 底部设置入口 */}
      <Separator />
      <div className="p-3">
        <Link
          href="/settings"
          className={cn(
            'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
            pathname === '/settings'
              ? 'bg-sidebar-accent text-sidebar-accent-foreground'
              : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'
          )}
        >
          <Settings className="h-4 w-4" />
          {t('settings')}
        </Link>
      </div>
    </aside>
  );
}

// App 子导航组件 — App 详情页内的导航
function AppSubNav({ appId, appName }: { appId: string; appName: string }) {
  const t = useTranslations('appDetail');
  const pathname = usePathname();

  // App 详情页的子导航项
  const subNavItems: NavItem[] = [
    { href: `/apps/${appId}`, labelKey: 'overview', icon: LayoutGrid },
    { href: `/apps/${appId}/versions`, labelKey: 'versions', icon: LayoutGrid },
    { href: `/apps/${appId}/builds`, labelKey: 'builds', icon: LayoutGrid },
    { href: `/apps/${appId}/testflight`, labelKey: 'testflight', icon: LayoutGrid },
    { href: `/apps/${appId}/info`, labelKey: 'appInfo', icon: LayoutGrid },
    { href: `/apps/${appId}/iap`, labelKey: 'iap', icon: LayoutGrid },
    { href: `/apps/${appId}/subscriptions`, labelKey: 'subscriptions', icon: LayoutGrid },
    { href: `/apps/${appId}/app-shots`, labelKey: 'appShots', icon: LayoutGrid },
  ];

  return (
    <div className="space-y-4">
      {/* 返回按钮 */}
      <Link href="/apps">
        <Button variant="ghost" size="sm" className="w-full justify-start gap-2">
          <ChevronLeft className="h-4 w-4" />
          All Apps
        </Button>
      </Link>

      {/* App 名称 */}
      <div className="px-3">
        <h3 className="truncate text-sm font-semibold">{appName}</h3>
      </div>

      <Separator />

      {/* 子导航 */}
      <nav className="space-y-1">
        {subNavItems.map((item) => {
          // 精确匹配概览页，前缀匹配其他页面
          const isActive =
            item.href === `/apps/${appId}`
              ? pathname === `/apps/${appId}`
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'
              )}
            >
              {t(item.labelKey)}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
