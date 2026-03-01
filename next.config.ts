// Next.js 配置 — 集成 next-intl 插件 + standalone 输出
import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

// 创建 next-intl 插件，指定 i18n 请求配置文件路径
const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  // standalone 模式：将所有依赖打包到 .next/standalone 目录
  // 使得 node server.js 即可启动，无需 node_modules
  // 这是 npx 分发和 Docker 部署的基础
  output: 'standalone',

  // 允许从外部加载图片（App Store Connect 的 App 图标等）
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'is1-ssl.mzstatic.com', // Apple CDN（App 图标）
      },
      {
        protocol: 'https',
        hostname: '*.mzstatic.com', // Apple CDN 通配
      },
    ],
  },
};

// withNextIntl 包装 nextConfig，注入 i18n 编译支持
export default withNextIntl(nextConfig);
