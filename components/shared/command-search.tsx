// 全局搜索命令面板 — Cmd+K 快捷键打开
// 搜索范围：App 名称（动态）+ 导航命令（静态）
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useAppStore } from '@/lib/store/app-store';
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from '@/components/ui/command';
import {
  LayoutGrid,
  Shield,
  Box,
  Smartphone,
  FileCheck,
  Settings,
  Search,
} from 'lucide-react';

export function CommandSearch() {
  const [open, setOpen] = useState(false);
  const t = useTranslations('nav');
  const router = useRouter();
  const { apps, fetchApps } = useAppStore();

  // 监听 Cmd+K 快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 打开搜索时确保 App 列表已加载
  useEffect(() => {
    if (open && apps.length === 0) {
      fetchApps();
    }
  }, [open, apps.length, fetchApps]);

  // 选择结果后跳转并关闭搜索框
  const handleSelect = useCallback((href: string) => {
    setOpen(false);
    router.push(href);
  }, [router]);

  // 静态导航命令
  const navItems = [
    { href: '/apps', label: t('apps'), icon: LayoutGrid },
    { href: '/certificates', label: t('certificates'), icon: Shield },
    { href: '/bundle-ids', label: t('bundleIds'), icon: Box },
    { href: '/devices', label: t('devices'), icon: Smartphone },
    { href: '/profiles', label: t('profiles'), icon: FileCheck },
    { href: '/settings', label: t('settings'), icon: Settings },
  ];

  return (
    <CommandDialog open={open} onOpenChange={setOpen} title={t('searchPlaceholder')}>
      <CommandInput placeholder={t('searchPlaceholder')} />
      <CommandList>
        <CommandEmpty>{t('noResults')}</CommandEmpty>

        {/* App 搜索结果 */}
        {apps.length > 0 && (
          <CommandGroup heading={t('apps')}>
            {apps.map((app) => (
              <CommandItem
                key={app.id}
                value={`${app.name} ${app.bundleId}`}
                onSelect={() => handleSelect(`/apps/${app.id}`)}
              >
                <Search className="mr-2 h-4 w-4" />
                <span>{app.name}</span>
                <span className="ml-2 font-mono text-xs text-muted-foreground">
                  {app.bundleId}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        <CommandSeparator />

        {/* 导航命令 */}
        <CommandGroup heading={t('goTo')}>
          {navItems.map((item) => (
            <CommandItem
              key={item.href}
              value={item.label}
              onSelect={() => handleSelect(item.href)}
            >
              <item.icon className="mr-2 h-4 w-4" />
              <span>{item.label}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
