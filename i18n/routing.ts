// i18n 路由配置 — 所有 i18n 配置的单一真相源
// middleware 和 navigation 都从这里导入，确保配置一致性
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  // 支持的语言列表
  locales: ['en', 'zh'],
  // 默认语言
  defaultLocale: 'en',
  // 'as-needed' 表示默认语言不显示前缀（/apps 而非 /en/apps）
  localePrefix: 'as-needed'
});

// 导出类型供其他文件使用
export type Locale = (typeof routing.locales)[number];
