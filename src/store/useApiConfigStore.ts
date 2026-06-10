import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getApiKey, setApiKey, removeApiKey, testApiKey, hasApiKey } from '@/services/mimoApi';

interface ApiConfigState {
  isConfigured: boolean;
  isTesting: boolean;
  testResult: { success: boolean; message: string } | null;
  lastTestedAt: string | null;

  initializeFromStorage: () => void;
  configureApiKey: (key: string) => Promise<void>;
  testConnection: () => Promise<void>;
  clearConfig: () => void;
  checkConfigured: () => boolean;
}

export const useApiConfigStore = create<ApiConfigState>()(
  persist(
    (set, get) => ({
      isConfigured: hasApiKey(),
      isTesting: false,
      testResult: null,
      lastTestedAt: null,

      initializeFromStorage: () => {
        set({ isConfigured: hasApiKey() });
      },

      configureApiKey: async (key: string) => {
        setApiKey(key);
        const result = await testApiKey(key);
        set({
          isConfigured: result.success,
          testResult: result,
          lastTestedAt: new Date().toISOString(),
        });
      },

      testConnection: async () => {
        const key = getApiKey();
        if (!key) {
          set({ testResult: { success: false, message: '未配置API密钥' } });
          return;
        }
        set({ isTesting: true });
        const result = await testApiKey(key);
        set({
          isTesting: false,
          testResult: result,
          isConfigured: result.success,
          lastTestedAt: new Date().toISOString(),
        });
      },

      clearConfig: () => {
        removeApiKey();
        set({
          isConfigured: hasApiKey(), // 硬编码模式下清除后仍为true
          testResult: null,
          lastTestedAt: null,
        });
      },

      checkConfigured: () => hasApiKey(),
    }),
    {
      name: 'opc-api-config',
      partialize: (state) => ({
        isConfigured: state.isConfigured,
        lastTestedAt: state.lastTestedAt,
      }),
    }
  )
);
