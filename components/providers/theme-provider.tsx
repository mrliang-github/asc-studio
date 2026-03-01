// 主题提供者 — 封装 next-themes 的 ThemeProvider
// 因为 next-themes 是客户端组件，需要 'use client' 指令
'use client';

import * as React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';

// 直接复用 next-themes 的 Props 类型
export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
