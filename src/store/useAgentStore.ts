import { create } from 'zustand';
import type { AgentType } from '@/types';
import { AGENTS } from '@/data/agents';

interface AgentState {
  selectedAgentId: string | null;
  agentStatuses: Record<string, 'idle' | 'active' | 'busy'>;

  selectAgent: (id: string | null) => void;
  setAgentStatus: (id: string, status: 'idle' | 'active' | 'busy') => void;
  getAgentStatus: (id: string) => 'idle' | 'active' | 'busy';
}

const initialStatuses = AGENTS.reduce(
  (acc, agent) => {
    acc[agent.id] = 'idle' as const;
    return acc;
  },
  {} as Record<string, 'idle' | 'active' | 'busy'>
);

export const useAgentStore = create<AgentState>()((set, get) => ({
  selectedAgentId: null,
  agentStatuses: initialStatuses,

  selectAgent: (id) => set({ selectedAgentId: id }),
  setAgentStatus: (id, status) =>
    set((state) => ({
      agentStatuses: { ...state.agentStatuses, [id]: status },
    })),
  getAgentStatus: (id) => get().agentStatuses[id] || 'idle',
}));
