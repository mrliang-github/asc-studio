// 顶部导航栏 — Header 组件
// 包含搜索框（触发 Cmd+K）、连接状态、语言切换、主题切换
'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CommandSearch } from '@/components/shared/command-search';
import { Sun, Moon, Monitor, Globe, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/lib/store/auth-store';
import { useLocale } from 'next-intl';

export function Header() {
  const t = useTranslations('common');
  const tNav = useTranslations('nav');
  const { setTheme } = useTheme();
  const tSettings = useTranslations('settings');
  const { isConnected } = useAuthStore();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  // 搜索框点击触发 Cmd+K
  const [, setSearchOpen] = useState(false);
  const triggerSearch = () => {
    // 模拟 Cmd+K 事件让 CommandSearch 组件响应
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }));
  };

  // 切换语言
  const switchLocale = (newLocale: string) => {
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <>
      {/* Cmd+K 全局搜索 — 独立于 Header 渲染 */}
      <CommandSearch />

      <header className="flex h-14 items-center justify-between border-b bg-background px-6">
        {/* 左侧：搜索框（点击触发 Cmd+K） */}
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            className="w-64 justify-start gap-2 text-muted-foreground"
            onClick={triggerSearch}
          >
            <Search className="h-4 w-4" />
            <span>{tNav('searchPlaceholder')}</span>
            <kbd className="ml-auto pointer-events-none inline-flex h-5 items-center gap-1 rounded border bg-muted px-1.5 text-xs text-muted-foreground">
              <span className="text-xs">⌘</span>K
            </kbd>
          </Button>
        </div>

        {/* 右侧：状态 + 语言 + 主题 */}
        <div className="flex items-center gap-3">
          {/* 连接状态指示器 */}
          <Badge variant={isConnected ? 'default' : 'secondary'}>
            {isConnected ? t('connected') : t('notConnected')}
          </Badge>

          {/* 语言切换 */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Globe className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => switchLocale('en')}
                className={locale === 'en' ? 'font-bold' : ''}
              >
                English
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => switchLocale('zh')}
                className={locale === 'zh' ? 'font-bold' : ''}
              >
                中文
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* 主题切换 */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setTheme('light')}>
                <Sun className="mr-2 h-4 w-4" />
                {tSettings('light')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('dark')}>
                <Moon className="mr-2 h-4 w-4" />
                {tSettings('dark')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('system')}>
                <Monitor className="mr-2 h-4 w-4" />
                {tSettings('system')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
    </>
  );
}
