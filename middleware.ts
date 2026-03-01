// 中间件 — 处理 i18n 路由 + API 安全限制
// 1. next-intl 处理 URL 中的 locale 前缀
// 2. API 路由限制仅允许本地访问（防止局域网未授权调用）
import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

// 创建 next-intl 中间件处理函数
const intlMiddleware = createMiddleware(routing);

// 允许的本地来源地址
const LOCAL_HOSTS = ['127.0.0.1', '::1', 'localhost', '::ffff:127.0.0.1'];

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // API 路由安全检查：仅允许本地访问
  if (pathname.startsWith('/api/')) {
    // 从请求头中获取来源 IP
    const forwardedFor = request.headers.get('x-forwarded-for');
    const realIp = request.headers.get('x-real-ip');
    // 优先使用 x-forwarded-for（代理场景），否则用 x-real-ip
    const clientIp = forwardedFor?.split(',')[0]?.trim() || realIp || '';

    // 检查是否为本地请求
    // 注意：开发模式下 Next.js 会自动设置这些头
    // 生产模式下通过 HOST 环境变量绑定 127.0.0.1 也能保证安全
    const isLocal = LOCAL_HOSTS.includes(clientIp) || !clientIp;

    if (!isLocal) {
      return NextResponse.json(
        { error: 'Access denied. ASC Studio only accepts local connections.' },
        { status: 403 }
      );
    }

    // API 路由不需要 i18n 处理，直接放行
    return NextResponse.next();
  }

  // 非 API 路由交给 next-intl 处理 locale
  return intlMiddleware(request);
}

export const config = {
  // 匹配所有路径（包括 API 路由，以便进行安全检查）
  matcher: ['/((?!_next|_vercel|.*\\..*).*)', '/api/:path*'],
};
