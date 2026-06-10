import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Play, CheckCircle, Clock, AlertCircle,
  ChevronDown, ChevronUp, RotateCcw, ArrowDown,
} from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';
import { WORKFLOW_STEPS, getAgentById } from '@/data/agents';
import { AgentIcon } from '@/components/AgentIcon';
import type { NodeStatus, WorkflowNode } from '@/types';

const statusConfig: Record<NodeStatus, { label: string; color: string; icon: typeof Clock }> = {
  pending: { label: '待执行', color: 'text-gray-500', icon: Clock },
  running: { label: '执行中', color: 'text-amber-glow', icon: Play },
  completed: { label: '已完成', color: 'text-neon-green', icon: CheckCircle },
  failed: { label: '失败', color: 'text-red-400', icon: AlertCircle },
  skipped: { label: '已跳过', color: 'text-gray-600', icon: Clock },
};

function makeFallbackNodes(): WorkflowNode[] {
  return WORKFLOW_STEPS.map((s) => ({
    id: s.agentId,
    projectId: '',
    agentId: s.agentId,
    name: s.name,
    status: 'pending' as NodeStatus,
    order: s.order,
    input: '',
    output: '',
    startedAt: undefined,
    completedAt: undefined,
  }));
}

export default function Workflow() {
  const { currentProjectId, workflowNodes } = useProjectStore();
  const [selectedOrder, setSelectedOrder] = useState<number | null>(null);
  const [logOpen, setLogOpen] = useState(true);

  const nodes: WorkflowNode[] = currentProjectId
    ? workflowNodes.filter((n) => n.projectId === currentProjectId).sort((a, b) => a.order - b.order)
    : makeFallbackNodes();

  const completedCount = nodes.filter((n) => n.status === 'completed').length;
  const runningCount = nodes.filter((n) => n.status === 'running').length;
  const pendingCount = nodes.filter((n) => n.status === 'pending').length;

  const selectedNode = selectedOrder !== null ? nodes.find((n) => n.order === selectedOrder) : null;
  const selectedAgent = selectedNode ? getAgentById(selectedNode.agentId) : null;

  const logEntries = nodes
    .filter((n) => n.startedAt || n.completedAt)
    .flatMap((n) => {
      const entries: { time: string; text: string; agent: string }[] = [];
      if (n.startedAt) entries.push({ time: n.startedAt, text: `${n.name}Agent开始执行`, agent: n.name });
      if (n.completedAt) entries.push({ time: n.completedAt, text: `${n.name}完成，生成报告`, agent: n.name });
      return entries;
    })
    .sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

  return (
    <div className="flex flex-col h-full gap-6">
      <h1 className="section-title neon-text">工作流管理</h1>

      <div className="flex gap-6 flex-1 min-h-0">
        {/* Left: Flow Canvas */}
        <div className="w-2/3 overflow-y-auto pr-2">
          <div className="flex flex-col items-center">
            {nodes.map((node, idx) => {
              const agent = getAgentById(node.agentId);
              const cfg = statusConfig[node.status];
              const StatusIcon = cfg.icon;
              const isCompleted = node.status === 'completed';
              const isRunning = node.status === 'running';

              return (
                <div key={node.id} className="flex flex-col items-center">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.08 }}
                    onClick={() => setSelectedOrder(node.order)}
                    className={`glass-panel p-4 w-full cursor-pointer transition-all duration-300 hover:border-white/20 ${
                      selectedOrder === node.order ? 'border-neon/40 shadow-neon' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {/* Step number */}
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                          isCompleted ? 'bg-neon/20 text-neon' : isRunning ? 'bg-amber-glow/20 text-amber-glow' : 'bg-white/5 text-gray-500'
                        }`}
                      >
                        {isCompleted ? <CheckCircle size={18} /> : node.order + 1}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-white">{node.name}</div>
                        <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                          {agent && <AgentIcon agentId={node.agentId} size={14} />}
                          <span>{agent?.name ?? node.agentId}</span>
                        </div>
                      </div>

                      {/* Status badge */}
                      <div className={`flex items-center gap-1 text-xs ${cfg.color}`}>
                        <StatusIcon size={14} />
                        <span>{cfg.label}</span>
                      </div>
                    </div>

                    {/* Running progress bar */}
                    {isRunning && (
                      <div className="mt-3 h-1.5 rounded-full bg-white/5 overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: 'linear-gradient(90deg, #00F0B5, #4FC3F7, #E040FB)' }}
                          initial={{ width: '0%' }}
                          animate={{ width: '80%' }}
                          transition={{ duration: 8, ease: 'easeOut' }}
                        />
                      </div>
                    )}

                    {/* Completed info */}
                    {isCompleted && node.completedAt && (
                      <div className="mt-2 flex items-center gap-1 text-xs text-neon-green/70">
                        <CheckCircle size={12} />
                        <span>完成于 {new Date(node.completedAt).toLocaleTimeString()}</span>
                      </div>
                    )}
                  </motion.div>

                  {/* Connector line */}
                  {idx < nodes.length - 1 && (
                    <div className="flex flex-col items-center py-1">
                      <ArrowDown size={16} className={isCompleted ? 'text-neon/60' : 'text-gray-600'} />
                      <div className={`w-px h-4 ${isCompleted ? 'bg-neon/40' : 'bg-gray-700'}`} />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Loop back node */}
            <div className="flex flex-col items-center mt-2">
              <ArrowDown size={16} className="text-neon-purple/60" />
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="glass-panel p-3 flex items-center gap-3 border-neon-purple/20"
              >
                <RotateCcw size={18} className="text-neon-purple" />
                <span className="text-sm font-medium text-neon-purple">循环优化</span>
                <span className="text-xs text-gray-500">→ 回到市场调研</span>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Right: Details Panel */}
        <div className="w-1/3 overflow-y-auto">
          <div className="glass-panel p-5 sticky top-0">
            {!selectedNode ? (
              <>
                <h2 className="text-sm font-medium text-gray-400 mb-4">工作流概览</h2>
                <div className="space-y-3">
                  <StatRow label="总步骤" value={String(nodes.length)} color="text-white" />
                  <StatRow label="已完成" value={String(completedCount)} color="text-neon-green" />
                  <StatRow label="进行中" value={String(runningCount)} color="text-amber-glow" />
                  <StatRow label="待执行" value={String(pendingCount)} color="text-gray-400" />
                </div>
                <div className="mt-4 h-2 rounded-full bg-white/5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-neon to-ice-blue transition-all duration-500"
                    style={{ width: `${(completedCount / nodes.length) * 100}%` }}
                  />
                </div>
              </>
            ) : (
              <>
                <h2 className="text-lg font-medium text-white mb-1">{selectedNode.name}</h2>
                <p className="text-xs text-gray-400 mb-4">{selectedAgent?.description}</p>

                {selectedAgent && (
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <AgentIcon agentId={selectedNode.agentId} size={32} />
                      <div>
                        <div className="text-sm font-medium text-white">{selectedAgent.name}</div>
                        <div className="text-xs text-gray-500">{selectedAgent.role}</div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedAgent && (
                  <div className="mb-4">
                    <div className="text-xs text-gray-400 mb-2">能力列表</div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedAgent.capabilities.map((c) => (
                        <span key={c} className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-gray-300 border border-glass-border">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mb-4">
                  <div className="text-xs text-gray-400 mb-1">输入</div>
                  <div className="text-xs text-gray-300 bg-white/5 rounded p-2 line-clamp-3">
                    {selectedNode.input || '暂无输入'}
                  </div>
                </div>

                <div className="mb-4">
                  <div className="text-xs text-gray-400 mb-1">输出</div>
                  <div className="text-xs text-gray-300 bg-white/5 rounded p-2 line-clamp-3">
                    {selectedNode.output || '暂无输出'}
                  </div>
                </div>

                {selectedNode.completedAt && (
                  <div>
                    <div className="text-xs text-gray-400 mb-1">执行耗时</div>
                    <div className="text-xs text-neon-green">
                      {selectedNode.startedAt
                        ? `${((new Date(selectedNode.completedAt).getTime() - new Date(selectedNode.startedAt).getTime()) / 1000).toFixed(1)}s`
                        : '—'}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bottom: Execution Log */}
      <div className="glass-panel">
        <button
          onClick={() => setLogOpen(!logOpen)}
          className="w-full flex items-center justify-between p-4 text-sm font-medium text-gray-300 hover:text-white transition-colors"
        >
          <span>执行日志</span>
          {logOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {logOpen && (
          <div className="px-4 pb-4 max-h-48 overflow-y-auto">
            {logEntries.length === 0 ? (
              <p className="text-xs text-gray-500 py-2">暂无执行记录</p>
            ) : (
              <div className="space-y-2">
                {logEntries.map((entry, i) => (
                  <div key={i} className="flex items-start gap-3 text-xs">
                    <span className="text-gray-600 font-mono shrink-0">
                      {new Date(entry.time).toLocaleTimeString()}
                    </span>
                    <span className="text-gray-300">{entry.text}</span>
                    <span className="text-neon/60 shrink-0">{entry.agent}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function StatRow({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-gray-400">{label}</span>
      <span className={`text-sm font-medium ${color}`}>{value}</span>
    </div>
  );
}
