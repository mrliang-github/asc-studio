// 服务端 i18n 请求配置
// Next.js 每个请求都会调用这个函数来获取当前 locale 的翻译消息
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  // requestLocale 来自中间件解析的 URL 路径
  let locale = await requestLocale;

  // 如果 locale 无效，回退到默认语言
  if (!locale || !routing.locales.includes(locale as typeof routing.locales[number])) {
    locale = routing.defaultLocale;
  }

  // 动态导入对应语言的翻译文件
  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default
  };
});
