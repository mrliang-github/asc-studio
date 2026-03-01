// 主应用布局 — Sidebar + Header + Content 三栏布局
'use client';

import { Sidebar } from './sidebar';
import { Header } from './header';
import { AuthGuard } from './auth-guard';

interface AppLayoutProps {
  children: React.ReactNode;
  // 当前 App（在 App 详情页时传入，让 Sidebar 显示子导航）
  currentApp?: { id: string; name: string } | null;
}

export function AppLayout({ children, currentApp }: AppLayoutProps) {
  return (
    // AuthGuard 确保只有已连接的用户能看到主界面
    <AuthGuard>
      <div className="flex h-screen overflow-hidden">
        {/* 左侧固定侧边栏 */}
        <Sidebar currentApp={currentApp} />

        {/* 右侧主内容区 */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* 顶部导航 */}
          <Header />

          {/* 内容区域（可滚动） */}
          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
