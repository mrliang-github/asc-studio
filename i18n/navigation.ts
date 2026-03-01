// 国际化导航工具 — 替代 next/link 和 next/navigation
// 这些组件和函数会自动处理 locale 前缀
import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

// 创建带 i18n 感知的导航 API
// Link: 替代 next/link，自动添加 locale 前缀
// redirect: 替代 next/navigation 的 redirect
// usePathname: 返回不含 locale 前缀的路径
// useRouter: 替代 next/navigation 的 useRouter
export const { Link, redirect, usePathname, useRouter } =
  createNavigation(routing);
