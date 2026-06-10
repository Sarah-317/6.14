import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, ChevronRight, FileText, X, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';
import { WORKFLOW_STEPS, getAgentById, generateId } from '@/data/agents';
import { AgentIcon } from '@/components/AgentIcon';
import { executeAgent } from '@/services/agentExecutor';
import { useApiConfigStore } from '@/store/useApiConfigStore';
import { useCustomAgentStore } from '@/store/useCustomAgentStore';
import type { Report } from '@/types';

const NODE_STYLES = {
  pending: 'bg-gray-700 border-gray-600 text-gray-400',
  running: 'bg-neon/20 border-neon text-neon animate-pulse-neon',
  completed: 'bg-neon-green/20 border-neon-green text-neon-green',
  failed: 'bg-red-500/20 border-red-500 text-red-400',
};

const LINE_STYLES = {
  active: 'bg-neon/60',
  done: 'bg-neon-green/60',
  idle: 'bg-gray-700',
};

export function Project() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [streamingText, setStreamingText] = useState('');
  const isExecutingRef = useRef(false);

  const {
    projects, workflowNodes, chatMessages, reports,
    startWorkflow, runNextStep,
  } = useProjectStore();

  const isConfigured = useApiConfigStore((s) => s.isConfigured);
  const project = projects.find((p) => p.id === id);
  const nodes = workflowNodes.filter((n) => n.projectId === id);
  const messages = chatMessages.filter((m) => m.projectId === id);
  const projectReports = reports.filter((r) => r.projectId === id);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, streamingText]);

  const executeCurrentStep = useCallback(async () => {
    if (!id || isExecutingRef.current) return;
    const state = useProjectStore.getState();
    const proj = state.projects.find((p) => p.id === id);
    if (!proj || proj.status !== 'running') return;

    const node = state.workflowNodes.find(
      (n) => n.projectId === id && n.status === 'running'
    );
    if (!node) return;

    isExecutingRef.current = true;
    setStreamingText('');

    const customPrompt = node.agentId.startsWith('custom-')
      ? useCustomAgentStore.getState().getCustomAgent(node.agentId)?.customPrompt
      : undefined;

    await executeAgent(
      node.agentId, proj.goal, proj.industry, id,
      {
        onThinking: (content) => {
          useProjectStore.getState().addChatMessage({
            id: generateId(), agentId: node.agentId, type: 'thinking',
            content, timestamp: new Date().toISOString(), projectId: id,
          });
        },
        onOutput: (content) => setStreamingText((p) => p + content),
        onComplete: () => {
          setStreamingText('');
          isExecutingRef.current = false;
          useProjectStore.getState().runNextStep(id);
          setTimeout(() => executeCurrentStep(), 100);
        },
        onError: (error) => {
          useProjectStore.getState().addChatMessage({
            id: generateId(), agentId: node.agentId, type: 'output',
            content: `❌ 执行出错：${error}`,
            timestamp: new Date().toISOString(), projectId: id,
          });
          setStreamingText('');
          isExecutingRef.current = false;
        },
      },
      customPrompt
    );
  }, [id]);
  // Fallback: timer-based simulation when API not configured
  useEffect(() => {
    if (!id || !project || project.status !== 'running' || isConfigured) return;
    const timer = setInterval(() => {
      const cur = useProjectStore.getState().projects.find((p) => p.id === id);
      if (!cur || cur.status === 'completed') { clearInterval(timer); return; }
      runNextStep(id);
    }, 4000);
    return () => clearInterval(timer);
  }, [id, project?.status, isConfigured, runNextStep]);
  if (!project) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-gray-400">项目不存在</p>
      </div>
    );
  }

  const getNodeStatus = (order: number) =>
    nodes.find((n) => n.order === order)?.status ?? 'pending';

  const getLineStyle = (order: number) => {
    const status = getNodeStatus(order);
    if (status === 'completed') return LINE_STYLES.done;
    if (status === 'running') return LINE_STYLES.active;
    return LINE_STYLES.idle;
  };

  const handleStart = () => {
    if (!id) return;
    startWorkflow(id);
    if (isConfigured) {
      setTimeout(() => executeCurrentStep(), 500);
    } else {
      setTimeout(() => runNextStep(id), 500);
    }
  };
  const runningNode = nodes.find((n) => n.status === 'running');

  return (
    <div className="flex h-screen gap-4 p-4">
      {/* Left Column */}
      <div className="flex w-2/3 flex-col gap-4">
        {/* Workflow Progress */}
        <div className="glass-panel p-4">
          <div className="flex items-center gap-1 overflow-x-auto pb-2">
            {WORKFLOW_STEPS.map((step, i) => {
              const status = getNodeStatus(step.order);
              return (
                <div key={step.order} className="flex items-center shrink-0">
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold ${NODE_STYLES[status]}`}
                    >
                      {status === 'completed' ? (
                        <CheckCircle size={14} />
                      ) : status === 'failed' ? (
                        <AlertCircle size={14} />
                      ) : status === 'running' ? (
                        <Clock size={14} />
                      ) : (
                        step.order + 1
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400 whitespace-nowrap">{step.name}</span>
                  </div>
                  {i < WORKFLOW_STEPS.length - 1 && (
                    <div className={`mx-1 h-0.5 w-6 ${getLineStyle(step.order)}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Chat Area */}
        <div className="glass-panel flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg: any) => {
              const agent = getAgentById(msg.agentId);
              if (msg.type === 'system') {
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center text-sm text-amber-glow italic py-2"
                  >
                    {msg.content}
                  </motion.div>
                );
              }
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-2"
                >
                  <div
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: `${agent?.color}20`, color: agent?.color }}
                  >
                    <AgentIcon agentId={msg.agentId} size={12} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-medium" style={{ color: agent?.color }}>
                      {agent?.name}
                    </span>
                    <p
                      className={`text-sm mt-0.5 ${
                        msg.type === 'thinking'
                          ? 'text-gray-500 italic'
                          : 'text-gray-200'
                      }`}
                    >
                      {msg.type === 'thinking' ? `🤔 ${msg.content}` : `✅ ${msg.content}`}
                    </p>
                  </div>
                </motion.div>
              );
            })}
            {streamingText && runningNode && (
              <div className="flex items-start gap-2">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neon/20 text-neon">
                  <AgentIcon agentId={runningNode.agentId} size={12} />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-medium text-neon">
                    {getAgentById(runningNode.agentId)?.name}
                  </span>
                  <p className="text-sm mt-0.5 text-gray-200 whitespace-pre-wrap">
                    {streamingText}<span className="animate-pulse">▊</span>
                  </p>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Action Bar */}
        <div className="glass-panel flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="text-sm text-gray-400">
              {project.status === 'draft' && '准备启动工作流'}
              {project.status === 'running' && `正在执行第 ${project.currentStep + 1} 步`}
              {project.status === 'completed' && '工作流已完成'}
            </div>
            <span className={`text-xs ${isConfigured ? 'text-neon-green' : 'text-amber-glow'}`}>
              {isConfigured ? '🔗 Mimo API 已连接' : '⚠️ 未连接API，使用模拟模式'}
            </span>
          </div>
          {project.status === 'draft' && (
            <button className="neon-button-primary flex items-center gap-2" onClick={handleStart}>
              <Play size={16} /> 启动工作流
            </button>
          )}
          {project.status === 'running' && (
            <button
              className="neon-button flex items-center gap-2"
              onClick={() => id && runNextStep(id)}
            >
              <ChevronRight size={16} /> 执行下一步
            </button>
          )}
          {project.status === 'completed' && (
            <button
              className="neon-button-primary flex items-center gap-2"
              onClick={() => navigate('/reports')}
            >
              <FileText size={16} /> 查看报告
            </button>
          )}
        </div>
      </div>

      {/* Right Column */}
      <div className="flex w-1/3 flex-col">
        <div className="glass-panel flex flex-1 flex-col overflow-hidden p-4">
          <h2 className="section-title neon-text mb-4">产出物</h2>
          {projectReports.length === 0 ? (
            <div className="flex flex-1 items-center justify-center">
              <p className="text-gray-500 text-sm">暂无产出物</p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-3">
              {projectReports.map((report) => {
                const agent = getAgentById(report.agentId);
                return (
                  <motion.div
                    key={report.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass-card-hover cursor-pointer p-3"
                    onClick={() => setSelectedReport(report)}
                  >
                    <div className="flex items-start gap-2">
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                        style={{ backgroundColor: `${agent?.color}20`, color: agent?.color }}
                      >
                        <FileText size={14} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-200 truncate">
                          {report.title}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {agent?.name} · {new Date(report.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Report Detail Modal */}
      <AnimatePresence>
        {selectedReport && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6"
            onClick={() => setSelectedReport(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-panel neon-border relative max-h-[80vh] w-full max-w-3xl overflow-y-auto p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="absolute right-4 top-4 text-gray-400 hover:text-white"
                onClick={() => setSelectedReport(null)}
              >
                <X size={20} />
              </button>
              <h3 className="section-title neon-text mb-4 pr-8">{selectedReport.title}</h3>
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-gray-300">
                {selectedReport.content}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
