// App 状态管理 — 缓存 App 列表和当前选中的 App
'use client';

import { create } from 'zustand';

// 前端用的简化 App 类型
export interface AppInfo {
  id: string;
  name: string;
  bundleId: string;
  sku: string;
  primaryLocale: string;
}

interface AppState {
  // App 列表
  apps: AppInfo[];
  // 是否正在加载
  isLoading: boolean;
  // 错误信息
  error: string | null;
  // 加载 App 列表
  fetchApps: () => Promise<void>;
}

export const useAppStore = create<AppState>((set) => ({
  apps: [],
  isLoading: false,
  error: null,

  fetchApps: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch('/api/apps');
      if (!res.ok) throw new Error('Failed to fetch apps');
      const data = await res.json();
      set({ apps: data.apps, isLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Unknown error',
        isLoading: false,
      });
    }
  },
}));
