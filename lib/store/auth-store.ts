// 认证状态管理 — 全局追踪连接状态
'use client';

import { create } from 'zustand';

interface AuthState {
  // 是否已连接到 App Store Connect
  isConnected: boolean;
  // 是否正在检查连接状态
  isChecking: boolean;
  // 错误信息
  error: string | null;
  // 设置连接状态
  setConnected: (connected: boolean) => void;
  // 检查连接状态（调用 API）
  checkConnection: () => Promise<void>;
  // 断开连接
  disconnect: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  isConnected: false,
  isChecking: true,
  error: null,

  setConnected: (connected) => set({ isConnected: connected, error: null }),

  checkConnection: async () => {
    set({ isChecking: true, error: null });
    try {
      const res = await fetch('/api/auth/check');
      const data = await res.json();
      set({ isConnected: data.connected, isChecking: false });
    } catch {
      set({ isConnected: false, isChecking: false, error: 'Failed to check connection' });
    }
  },

  disconnect: async () => {
    try {
      await fetch('/api/auth/disconnect', { method: 'POST' });
      set({ isConnected: false, error: null });
    } catch {
      set({ error: 'Failed to disconnect' });
    }
  },
}));
