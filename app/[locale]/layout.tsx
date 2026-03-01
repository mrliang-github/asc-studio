// Locale 布局 — 提供 i18n 上下文和主题
// 每个 locale（en/zh）共享这个布局
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from 'sonner';

// 告诉 Next.js 预生成哪些 locale 路径（SSG 优化）
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // 如果 URL 中的 locale 不在支持列表中，返回 404
  if (!routing.locales.includes(locale as typeof routing.locales[number])) {
    notFound();
  }

  // 启用静态渲染优化
  setRequestLocale(locale);

  // 加载当前 locale 的所有翻译消息
  const messages = await getMessages();

  return (
    // ThemeProvider 处理深色/浅色模式切换
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {/* NextIntlClientProvider 让客户端组件也能使用 useTranslations */}
      <NextIntlClientProvider locale={locale} messages={messages}>
        <TooltipProvider>
          {children}
          {/* 全局通知 Toast */}
          <Toaster position="top-right" richColors />
        </TooltipProvider>
      </NextIntlClientProvider>
    </ThemeProvider>
  );
}
