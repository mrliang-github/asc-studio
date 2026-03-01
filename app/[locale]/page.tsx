// 首页 — 根据认证状态重定向
// 已连接 → /apps，未连接 → /setup
import { redirect } from '@/i18n/navigation';
import { getCredentials } from '@/lib/config/credentials';

export default async function HomePage() {
  // 检查是否已配置 API 凭据
  const credentials = await getCredentials();

  if (credentials) {
    // 已配置，跳转到应用列表
    redirect({ href: '/apps', locale: 'en' });
  } else {
    // 未配置，跳转到初始设置
    redirect({ href: '/setup', locale: 'en' });
  }
}
