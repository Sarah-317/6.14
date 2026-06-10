import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Trash2, Rocket, ArrowRight, X, Sparkles } from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';
import { AGENTS, INDUSTRIES } from '@/data/agents';
import { AgentIcon } from '@/components/AgentIcon';

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { projects, createProject, deleteProject } = useProjectStore();
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [industry, setIndustry] = useState(INDUSTRIES[0]);

  const handleCreate = () => {
    if (!name.trim() || !goal.trim()) return;
    const id = createProject(name.trim(), goal.trim(), industry);
    setShowModal(false);
    setName('');
    setGoal('');
    setIndustry(INDUSTRIES[0]);
    navigate(`/project/${id}`);
  };

  const statusConfig: Record<string, { label: string; cls: string }> = {
    draft: { label: '草稿', cls: 'bg-gray-500/20 text-gray-400' },
    running: { label: '执行中', cls: 'bg-neon/20 text-neon' },
    paused: { label: '已暂停', cls: 'bg-amber-glow/20 text-amber-glow' },
    completed: { label: '已完成', cls: 'bg-neon-green/20 text-neon-green' },
  };

  return (
    <div className="min-h-screen p-6 space-y-8">
      {/* Hero Section */}
      <motion.section {...fadeUp} className="relative animated-gradient rounded-2xl p-10 overflow-hidden">
        {/* Floating decorations */}
        <div className="absolute top-6 right-12 w-3 h-3 rounded-full bg-neon/40 animate-float" />
        <div className="absolute top-16 right-32 w-2 h-2 rounded-full bg-ice-blue/40 animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-8 right-20 w-4 h-4 rounded-full bg-neon-purple/30 animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-10 left-1/2 w-2 h-2 rounded-full bg-amber-glow/30 animate-float" style={{ animationDelay: '3s' }} />
        <div className="absolute bottom-12 left-1/3 w-3 h-3 rounded-full bg-neon-green/30 animate-float" style={{ animationDelay: '1.5s' }} />
        <div className="absolute top-20 right-1/4 w-1.5 h-1.5 rounded-full bg-ice-blue/50 animate-float" style={{ animationDelay: '2.5s' }} />

        <div className="relative z-10 max-w-2xl">
          <h1 className="font-orbitron text-5xl font-black neon-text tracking-wider">OPC</h1>
          <h2 className="text-2xl font-bold text-white mt-2">超级个体创业系统</h2>
          <p className="text-gray-400 mt-3 text-lg">
            一人即公司，AI即团队 — 让普通人拥有5-10人创业团队的生产力
          </p>
          <div className="flex gap-4 mt-6">
            <button
              onClick={() => setShowModal(true)}
              className="neon-button-primary flex items-center gap-2"
            >
              <Rocket size={18} />
              开始创业
            </button>
            <button className="neon-button flex items-center gap-2">
              <Sparkles size={18} />
              了解更多
            </button>
          </div>
        </div>
      </motion.section>

      {/* Projects Section */}
      <motion.section {...fadeUp} transition={{ delay: 0.1 }}>
        <h2 className="section-title neon-text mb-4">我的项目</h2>
        {projects.length === 0 ? (
          <div className="glass-panel p-12 text-center">
            <Rocket size={48} className="mx-auto mb-4 text-gray-600" />
            <p className="text-gray-400 mb-4">还没有项目，开始你的第一次创业吧</p>
            <button
              onClick={() => setShowModal(true)}
              className="neon-button-primary flex items-center gap-2 mx-auto"
            >
              <Plus size={18} />
              创建第一个项目
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project, i) => {
              const status = statusConfig[project.status] || statusConfig.draft;
              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ y: -4, boxShadow: '0 0 30px rgba(0, 240, 181, 0.15)' }}
                  className="glass-card-hover p-5 cursor-pointer relative group"
                  onClick={() => navigate(`/project/${project.id}`)}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteProject(project.id);
                    }}
                    className="absolute top-3 right-3 p-1.5 rounded-lg bg-red-500/10 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/20"
                  >
                    <Trash2 size={14} />
                  </button>
                  <h3 className="font-medium text-white text-lg pr-8">{project.name}</h3>
                  <p className="text-sm text-gray-400 mt-2 line-clamp-2">{project.goal}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-xs bg-white/5 rounded-full px-2.5 py-0.5 text-gray-300">
                      {project.industry}
                    </span>
                    <span className={`text-xs rounded-full px-2.5 py-0.5 ${status.cls}`}>
                      {status.label}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-3">
                    {new Date(project.createdAt).toLocaleDateString('zh-CN')}
                  </p>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.section>

      {/* Agent Team Overview */}
      <motion.section {...fadeUp} transition={{ delay: 0.2 }}>
        <h2 className="section-title neon-text mb-4">AI团队</h2>
        <div className="glass-panel p-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {AGENTS.map((agent) => (
              <div key={agent.id} className="flex flex-col items-center gap-2">
                <AgentIcon agentId={agent.id} size={48} />
                <span className="text-xs text-gray-400">{agent.name}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Create Project Modal */}
      {showModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-6"
          onClick={() => setShowModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-panel neon-border w-full max-w-lg p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>

            <h2 className="section-title neon-text mb-6">创建创业项目</h2>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-1 block">项目名称</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例如：AI科研助手"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white outline-none focus:border-neon/50 transition-colors placeholder:text-gray-600"
                />
              </div>

              <div>
                <label className="text-sm text-gray-400 mb-1 block">创业目标</label>
                <textarea
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="描述你的创业目标，例如：我想做一个帮助研究生快速阅读论文和整理文献的AI工具..."
                  rows={4}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white outline-none focus:border-neon/50 transition-colors placeholder:text-gray-600 resize-none"
                />
              </div>

              <div>
                <label className="text-sm text-gray-400 mb-1 block">行业选择</label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white outline-none focus:border-neon/50 transition-colors"
                >
                  {INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind} className="bg-deep-space-light">
                      {ind}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleCreate}
                disabled={!name.trim() || !goal.trim()}
                className="neon-button-primary w-full flex items-center justify-center gap-2 mt-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ArrowRight size={18} />
                启动创业工作流
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
