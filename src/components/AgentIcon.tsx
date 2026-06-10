import { Search, Lightbulb, Box, Palette, Megaphone, Users, Headphones, BarChart3, type LucideIcon } from 'lucide-react';
import type { AgentType } from '@/types';
import { getAgentById } from '@/data/agents';
import { cn } from '@/lib/utils';

const ICON_MAP: Record<AgentType, LucideIcon> = {
  'market-research': Search,
  'startup-advisor': Lightbulb,
  'product-manager': Box,
  'design-creative': Palette,
  'content-marketing': Megaphone,
  'user-operations': Users,
  'customer-service': Headphones,
  'data-analysis': BarChart3,
};

interface AgentIconProps {
  agentId: string;
  size?: number;
  showPulse?: boolean;
}

export function AgentIcon({ agentId, size = 40, showPulse = false }: AgentIconProps) {
  const agent = getAgentById(agentId);
  const Icon = ICON_MAP[agentId as AgentType];
  const color = agent?.color ?? '#00F0B5';

  if (!Icon) return null;

  return (
    <div className="relative inline-flex items-center justify-center">
      {showPulse && (
        <span
          className="absolute rounded-full animate-ping opacity-30"
          style={{
            width: size + 8,
            height: size + 8,
            backgroundColor: color,
          }}
        />
      )}
      <div
        className={cn(
          'flex items-center justify-center rounded-xl',
          showPulse && 'animate-pulse-neon'
        )}
        style={{
          width: size,
          height: size,
          backgroundColor: `${color}20`,
        }}
      >
        <Icon
          className="shrink-0"
          style={{ color, width: size * 0.5, height: size * 0.5 }}
        />
      </div>
    </div>
  );
}
