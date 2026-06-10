import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CustomAgent } from '@/types';
import { generateId } from '@/data/agents';

const CUSTOM_AGENT_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
];

const CUSTOM_AGENT_ICONS = [
  'Bot', 'Cpu', 'Globe', 'Wand2', 'Zap', 'Target', 'TrendingUp', 'Shield',
];

interface CustomAgentState {
  customAgents: CustomAgent[];

  addCustomAgent: (agent: Omit<CustomAgent, 'id' | 'createdAt'>) => string;
  updateCustomAgent: (id: string, updates: Partial<CustomAgent>) => void;
  deleteCustomAgent: (id: string) => void;
  getCustomAgent: (id: string) => CustomAgent | undefined;
  getAllCustomAgents: () => CustomAgent[];
}

export const useCustomAgentStore = create<CustomAgentState>()(
  persist(
    (set, get) => ({
      customAgents: [],

      addCustomAgent: (agent) => {
        const id = `custom-${generateId()}`;
        const newAgent: CustomAgent = {
          ...agent,
          id,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          customAgents: [...state.customAgents, newAgent],
        }));
        return id;
      },

      updateCustomAgent: (id, updates) => {
        set((state) => ({
          customAgents: state.customAgents.map((a) =>
            a.id === id ? { ...a, ...updates } : a
          ),
        }));
      },

      deleteCustomAgent: (id) => {
        set((state) => ({
          customAgents: state.customAgents.filter((a) => a.id !== id),
        }));
      },

      getCustomAgent: (id) => get().customAgents.find((a) => a.id === id),

      getAllCustomAgents: () => get().customAgents,
    }),
    {
      name: 'opc-custom-agents',
    }
  )
);

export { CUSTOM_AGENT_COLORS, CUSTOM_AGENT_ICONS };
