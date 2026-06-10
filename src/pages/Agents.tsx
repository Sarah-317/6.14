import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Clock, Play, Zap, Bot, Cpu, Globe, Wand2, Target, TrendingUp, Shield, X, Trash2, Edit3, Plus } from 'lucide-react';
import { AGENTS, getAgentById } from '@/data/agents';
import { useAgentStore } from '@/store/useAgentStore';
import { useProjectStore } from '@/store/useProjectStore';
import { useApiConfigStore } from '@/store/useApiConfigStore';
import { useCustomAgentStore, CUSTOM_AGENT_COLORS, CUSTOM_AGENT_ICONS } from '@/store/useCustomAgentStore';
import { chatWithAgent } from '@/services/agentExecutor';
import { AgentIcon } from '@/components/AgentIcon';
import type { AgentType, CustomAgent } from '@/types';

const STATUS_MAP: Record<string, string> = {
  idle: 'status-dot-idle',
  active: 'status-dot-active',
  busy: 'status-dot-busy',
};

const TASK_STATUS_BADGE: Record<string, string> = {
  queued: 'bg-gray-500/20 text-gray-400',
  running: 'bg-neon/20 text-neon',
  completed: 'bg-neon-green/20 text-neon-green',
  failed: 'bg-red-500/20 text-red-400',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ICON_COMPONENTS: Record<string, React.ComponentType<any>> = {
  Bot, Cpu, Globe, Wand2, Zap, Target, TrendingUp, Shield,
};

interface CreateForm {
  name: string; role: string; domain: string; capabilities: string;
  customPrompt: string; color: string; icon: string;
}

const EMPTY_FORM: CreateForm = { name: '', role: '', domain: '', capabilities: '', customPrompt: '', color: CUSTOM_AGENT_COLORS[0], icon: CUSTOM_AGENT_ICONS[0] };

export function Agents() {
  const { selectedAgentId, selectAgent, getAgentStatus } = useAgentStore();
  const { tasks } = useProjectStore();
  const { isConfigured } = useApiConfigStore();
  const { customAgents, addCustomAgent, deleteCustomAgent } = useCustomAgentStore();

  const [simulating, setSimulating] = useState(false);
  const [simText, setSimText] = useState('');
  const [simDone, setSimDone] = useState(false);
  const [userMessage, setUserMessage] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<CreateForm>(EMPTY_FORM);

  const selectedBuiltIn = selectedAgentId ? getAgentById(selectedAgentId) : null;
  const selectedCustom = selectedAgentId ? customAgents.find(a => a.id === selectedAgentId) : undefined;
  const selectedAgent = selectedBuiltIn || selectedCustom;
  const selectedColor = selectedAgent?.color ?? '#00F0B5';
  const selectedCapabilities = selectedAgent?.capabilities ?? [];
  const agentTasks = selectedAgentId ? tasks.filter(t => t.agentId === selectedAgentId) : [];

  const handleRun = useCallback(async () => {
    if (simulating || !selectedAgentId || !userMessage.trim()) return;
    if (!isConfigured) return;
    setSimulating(true);
    setSimDone(false);
    setSimText('');
    try {
      await chatWithAgent(
        selectedAgentId, '通用', '通用', userMessage,
        {
          onThinking: () => {},
          onOutput: (c) => setSimText(prev => prev + c),
          onComplete: () => { setSimulating(false); setSimDone(true); },
          onError: (e) => { setSimText(prev => prev + '\n❌ ' + e); setSimulating(false); },
        },
        selectedCustom?.customPrompt,
      );
    } catch { setSimulating(false); }
  }, [simulating, selectedAgentId, userMessage, isConfigured, selectedCustom]);

  useEffect(() => { setSimDone(false); setSimText(''); setSimulating(false); setUserMessage(''); }, [selectedAgentId]);

  const handleCreate = () => {
    if (!form.name.trim()) return;
    addCustomAgent({
      name: form.name, role: form.role, icon: form.icon, color: form.color,
      description: form.role, capabilities: form.capabilities.split(',').map(s => s.trim()).filter(Boolean),
      customPrompt: form.customPrompt, domain: form.domain,
    });
    setForm(EMPTY_FORM);
    setShowCreate(false);
  };

  // Collaboration network
  const networkWidth = 720; const cx = networkWidth / 2; const cy = 50; const r = 260;
  const positions = AGENTS.map((_, i) => {
    const angle = (Math.PI * 2 * i) / AGENTS.length - Math.PI / 2;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  });

  const renderAgentCard = (agent: { id: string; name: string; role: string; color: string; capabilities: string[]; icon: string }, isCustom?: boolean) => {
    const status = isCustom ? 'idle' : getAgentStatus(agent.id as AgentType);
    const isSelected = selectedAgentId === agent.id;
    return (
      <motion.div key={agent.id} whileHover={{ scale: 1.03, y: -4 }} whileTap={{ scale: 0.98 }}
        onClick={() => selectAgent(agent.id)}
        className={`glass-card-hover p-4 cursor-pointer ${isSelected ? 'neon-border' : ''}`}>
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg" style={{ backgroundColor: `${agent.color}15` }}>
            {isCustom ? (
              <div className="flex items-center justify-center" style={{ width: 48, height: 48 }}>
                {(() => { const Ic = ICON_COMPONENTS[agent.icon]; return Ic ? <Ic size={24} style={{ color: agent.color }} /> : <Bot size={24} style={{ color: agent.color }} />; })()}
              </div>
            ) : <AgentIcon agentId={agent.id} size={48} />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium">{agent.name}</span>
              {isCustom && <span className="text-xs bg-neon/20 text-neon rounded px-1.5 py-0.5">自定义</span>}
              <span className={STATUS_MAP[status] ?? 'status-dot-idle'} />
            </div>
            <p className="text-xs text-gray-400">{agent.role}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1 mt-3">
          {agent.capabilities.slice(0, 3).map(cap => (
            <span key={cap} className="text-xs bg-white/5 rounded-full px-2 py-0.5">{cap}</span>
          ))}
          {agent.capabilities.length > 3 && <span className="text-xs text-gray-500">+{agent.capabilities.length - 3}</span>}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen p-6 space-y-6">
      {/* API Status */}
      <div className="flex items-center gap-3">
        <h1 className="section-title neon-text">AI 团队工作区</h1>
        <div className="flex items-center gap-1.5 text-sm">
          <span className={`w-2 h-2 rounded-full ${isConfigured ? 'bg-green-400' : 'bg-amber-400'}`} />
          <span className={isConfigured ? 'text-green-400' : 'text-amber-400'}>
            {isConfigured ? 'Mimo API 已连接' : '未连接API'}
          </span>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Agent Grid */}
        <div className="flex-1">
          <div className="grid grid-cols-2 gap-4">
            {AGENTS.map(a => renderAgentCard(a))}
            {customAgents.map(a => renderAgentCard(a, true))}
          </div>

          {/* Collaboration Network */}
          <div className="mt-6 glass-panel p-4">
            <h3 className="section-title text-sm mb-4">Agent协同网络</h3>
            <svg viewBox={`0 0 ${networkWidth} 100`} className="w-full h-24" style={{ overflow: 'visible' }}>
              {AGENTS.map((_, i) => AGENTS.map((_, j) => i < j ? (
                <line key={`${i}-${j}`} x1={positions[i].x} y1={positions[i].y} x2={positions[j].x} y2={positions[j].y}
                  stroke="#00F0B5" strokeWidth={0.5} opacity={0.15} />
              ) : null))}
              {AGENTS.map((agent, i) => (
                <g key={agent.id}>
                  <circle cx={positions[i].x} cy={positions[i].y} r={6} fill={agent.color} opacity={0.8} />
                  <text x={positions[i].x} y={positions[i].y + 18} textAnchor="middle" fill="#94a3b8" fontSize={7}>{agent.name}</text>
                </g>
              ))}
            </svg>
          </div>

          {/* Create Custom Agent */}
          <div className="mt-4">
            <button onClick={() => setShowCreate(true)} className="neon-button flex items-center gap-2 text-sm">
              <Plus size={14} /> 创建自定义Agent
            </button>
          </div>
        </div>

        {/* Detail Panel */}
        <div className="w-[380px] shrink-0">
          <AnimatePresence mode="wait">
            {!selectedAgent ? (
              <motion.div key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="glass-panel p-8 h-full flex items-center justify-center text-gray-500">
                选择一个Agent查看详情
              </motion.div>
            ) : (
              <motion.div key={selectedAgent.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="glass-panel p-6 space-y-5">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-orbitron font-bold" style={{ color: selectedColor }}>{selectedAgent.name}</h2>
                    {selectedCustom && (
                      <div className="flex gap-1 ml-auto">
                        <button onClick={() => deleteCustomAgent(selectedCustom.id)} className="p-1 text-red-400 hover:bg-red-400/10 rounded"><Trash2 size={14} /></button>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-gray-400 mt-1">{selectedAgent.description || selectedAgent.role}</p>
                </div>

                <div>
                  <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-2">能力列表</h4>
                  <ul className="space-y-1">
                    {selectedCapabilities.map(cap => (
                      <li key={cap} className="flex items-center gap-2 text-sm">
                        <Check size={14} style={{ color: selectedColor }} />{cap}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Run Task */}
                <div>
                  <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-2">运行任务</h4>
                  {!isConfigured && (
                    <p className="text-xs text-amber-400 mb-2">⚠️ 未连接API，请先在设置中配置Mimo API密钥</p>
                  )}
                  <input value={userMessage} onChange={e => setUserMessage(e.target.value)}
                    placeholder="输入问题或指令..."
                    className="w-full mb-2 px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-neon/50" />
                  <button onClick={handleRun} disabled={simulating || !isConfigured || !userMessage.trim()}
                    className="neon-button flex items-center gap-2 text-sm disabled:opacity-40">
                    <Play size={14} />{simulating ? '执行中...' : '运行任务'}
                  </button>
                  {(simulating || simDone) && (
                    <div className="mt-3 p-3 bg-black/30 rounded-lg text-sm font-mono whitespace-pre-wrap">
                      {simText}
                      {simulating && <span className="typing-cursor" />}
                      {simDone && <p className="mt-2 text-neon-green">✅ 任务完成！</p>}
                    </div>
                  )}
                </div>

                {/* History Tasks */}
                <div>
                  <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-2">历史任务</h4>
                  {agentTasks.length === 0 ? (
                    <p className="text-sm text-gray-600">暂无历史任务</p>
                  ) : (
                    <ul className="space-y-2">
                      {agentTasks.map(task => (
                        <li key={task.id} className="flex items-center justify-between text-sm p-2 bg-white/5 rounded-lg">
                          <span className="truncate flex-1">{task.type}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ml-2 ${TASK_STATUS_BADGE[task.status] || ''}`}>{task.status}</span>
                          <span className="text-xs text-gray-500 ml-2 flex items-center gap-1"><Clock size={10} />{new Date(task.createdAt).toLocaleDateString()}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Create Agent Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setShowCreate(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="glass-panel p-6 w-[440px] space-y-4" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">创建自定义Agent</h3>
                <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-white"><X size={18} /></button>
              </div>
              <input placeholder="名称" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-neon/50" />
              <input placeholder="角色描述" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-neon/50" />
              <input placeholder="专业领域" value={form.domain} onChange={e => setForm(f => ({ ...f, domain: e.target.value }))}
                className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-neon/50" />
              <input placeholder="能力列表（逗号分隔）" value={form.capabilities} onChange={e => setForm(f => ({ ...f, capabilities: e.target.value }))}
                className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-neon/50" />
              <textarea placeholder="自定义提示词" value={form.customPrompt} onChange={e => setForm(f => ({ ...f, customPrompt: e.target.value }))}
                className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-neon/50 h-24 resize-none" />
              <div>
                <p className="text-xs text-gray-500 mb-1">颜色</p>
                <div className="flex gap-2">
                  {CUSTOM_AGENT_COLORS.map(c => (
                    <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                      className={`w-6 h-6 rounded-full border-2 ${form.color === c ? 'border-white' : 'border-transparent'}`}
                      style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">图标</p>
                <div className="flex gap-2">
                  {CUSTOM_AGENT_ICONS.map(ic => {
                    const Ic = ICON_COMPONENTS[ic];
                    return (
                      <button key={ic} onClick={() => setForm(f => ({ ...f, icon: ic }))}
                        className={`p-2 rounded-lg ${form.icon === ic ? 'bg-neon/20 border border-neon' : 'bg-white/5 border border-transparent'}`}>
                        {Ic ? <Ic size={16} style={{ color: form.color }} /> : null}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button onClick={handleCreate} disabled={!form.name.trim()}
                className="neon-button w-full text-sm disabled:opacity-40">创建</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
