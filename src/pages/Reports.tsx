import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Download, X, FileText, ChevronDown } from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';
import { AGENTS, getAgentById } from '@/data/agents';
import { AgentIcon } from '@/components/AgentIcon';
import type { AgentType, Report } from '@/types';

const AGENT_COLOR_BADGE: Record<string, string> = {
  'market-research': 'bg-[#00F0B5]/20 text-[#00F0B5]',
  'startup-advisor': 'bg-[#F5A623]/20 text-[#F5A623]',
  'product-manager': 'bg-[#4FC3F7]/20 text-[#4FC3F7]',
  'design-creative': 'bg-[#E040FB]/20 text-[#E040FB]',
  'content-marketing': 'bg-[#FF6E40]/20 text-[#FF6E40]',
  'user-operations': 'bg-[#69F0AE]/20 text-[#69F0AE]',
  'customer-service': 'bg-[#40C4FF]/20 text-[#40C4FF]',
  'data-analysis': 'bg-[#FFD740]/20 text-[#FFD740]',
};

function renderContent(text: string) {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    if (line.startsWith('```')) {
      return null;
    }
    if (line.startsWith('# ')) {
      return (
        <h2 key={i} className="text-xl font-orbitron font-bold text-neon mt-4 mb-2">
          {line.replace('# ', '')}
        </h2>
      );
    }
    if (line.startsWith('## ')) {
      return (
        <h3 key={i} className="text-lg font-semibold text-white mt-4 mb-2">
          {line.replace('## ', '')}
        </h3>
      );
    }
    if (line.startsWith('### ')) {
      return (
        <h4 key={i} className="text-base font-medium text-gray-200 mt-3 mb-1">
          {line.replace('### ', '')}
        </h4>
      );
    }
    if (line.startsWith('| ') && line.endsWith('|')) {
      const cells = line.split('|').filter(Boolean).map((c) => c.trim());
      return (
        <div key={i} className="grid gap-2 py-1 border-b border-white/5" style={{ gridTemplateColumns: `repeat(${cells.length}, 1fr)` }}>
          {cells.map((cell, j) => (
            <span key={j} className="text-sm text-gray-300">{cell}</span>
          ))}
        </div>
      );
    }
    if (line.startsWith('`') && line.endsWith('`') && !line.startsWith('```')) {
      return (
        <div key={i} className="bg-black/30 rounded p-3 my-2 font-mono text-sm text-neon-green">
          {line.replace(/`/g, '')}
        </div>
      );
    }
    if (line.trim() === '') {
      return <br key={i} />;
    }
    return (
      <p key={i} className="text-sm text-gray-300 leading-relaxed">
        {line}
      </p>
    );
  });
}

export function Reports() {
  const { reports, projects } = useProjectStore();
  const [projectFilter, setProjectFilter] = useState('');
  const [agentFilter, setAgentFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      if (projectFilter && r.projectId !== projectFilter) return false;
      if (agentFilter && r.agentId !== agentFilter) return false;
      if (search && !r.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [reports, projectFilter, agentFilter, search]);

  const handleDownload = () => {
    alert('报告下载功能模拟中...');
  };

  return (
    <div className="min-h-screen p-6 space-y-6">
      <h1 className="section-title neon-text">报告中心</h1>

      {/* Filter Bar */}
      <div className="glass-panel p-4 flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-400" />
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-gray-300 outline-none focus:border-neon/50"
          >
            <option value="">全部项目</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <ChevronDown size={16} className="text-gray-400" />
          <select
            value={agentFilter}
            onChange={(e) => setAgentFilter(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-gray-300 outline-none focus:border-neon/50"
          >
            <option value="">全部Agent</option>
            {AGENTS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search size={16} className="text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索报告..."
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-gray-300 outline-none focus:border-neon/50 flex-1"
          />
        </div>
      </div>

      {/* Report List */}
      {filtered.length === 0 ? (
        <div className="glass-panel p-12 text-center text-gray-500">
          <FileText size={48} className="mx-auto mb-4 opacity-30" />
          <p>暂无报告，请先创建项目并启动工作流</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((report) => {
            const agent = getAgentById(report.agentId);
            return (
              <motion.div
                key={report.id}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedReport(report)}
                className="glass-card-hover p-4 cursor-pointer space-y-3"
              >
                <div className="flex items-center gap-2">
                  {agent && (
                    <div
                      className="p-1 rounded"
                      style={{ backgroundColor: `${agent.color}15` }}
                    >
                      <AgentIcon agentId={report.agentId} size={16} />
                    </div>
                  )}
                  <span className="font-medium truncate flex-1">
                    {report.title}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      AGENT_COLOR_BADGE[report.agentId] || ''
                    }`}
                  >
                    {report.type}
                  </span>
                </div>
                <p className="text-sm text-gray-400 line-clamp-2">
                  {report.summary}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(report.createdAt).toLocaleString()}
                </p>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedReport && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-6"
            onClick={() => setSelectedReport(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-panel w-full max-w-3xl max-h-[85vh] overflow-y-auto p-6 relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedReport(null)}
                className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-400" />
              </button>

              <h2 className="text-2xl font-orbitron font-bold neon-text mb-4 pr-10">
                {selectedReport.title}
              </h2>

              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
                {(() => {
                  const agent = getAgentById(selectedReport.agentId);
                  if (!agent) return null;
                  return (
                    <>
                      <div
                        className="p-1.5 rounded"
                        style={{ backgroundColor: `${agent.color}15` }}
                      >
                        <AgentIcon agentId={selectedReport.agentId} size={20} />
                      </div>
                      <span className="font-medium">{agent.name}</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          AGENT_COLOR_BADGE[selectedReport.agentId] || ''
                        }`}
                      >
                        {selectedReport.type}
                      </span>
                    </>
                  );
                })()}
              </div>

              <div className="whitespace-pre-wrap">
                {renderContent(selectedReport.content)}
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex justify-end">
                <button
                  onClick={handleDownload}
                  className="neon-button flex items-center gap-2 text-sm"
                >
                  <Download size={14} />
                  下载报告
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
