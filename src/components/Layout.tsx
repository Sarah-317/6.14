import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, GitBranch, Plus, ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import { useApiConfigStore } from '@/store/useApiConfigStore';

const navItems = [
  { to: '/', label: '工作台', icon: LayoutDashboard },
  { to: '/agents', label: 'AI团队', icon: Users },
  { to: '/reports', label: '报告中心', icon: FileText },
  { to: '/workflow', label: '工作流', icon: GitBranch },
  { to: '/settings', label: '设置', icon: Settings },
];

export default function Layout() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const isConfigured = useApiConfigStore((s) => s.isConfigured);

  return (
    <div className="flex h-screen overflow-hidden bg-deep-space">
      {/* Sidebar */}
      <aside
        className={`flex flex-col border-r border-glass-border bg-deep-space-light/80 backdrop-blur-xl transition-all duration-300 ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-glass-border">
          <div className="w-9 h-9 rounded-lg bg-neon/20 flex items-center justify-center shrink-0 shadow-neon">
            <span className="text-neon font-orbitron text-sm font-bold">OP</span>
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <h1 className="font-orbitron text-neon text-sm font-bold tracking-wider">OPC</h1>
              <p className="text-[10px] text-gray-500 truncate">超级个体创业系统</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                  isActive
                    ? 'bg-neon/10 text-neon border-l-2 border-neon shadow-neon'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border-l-2 border-transparent'
                }`
              }
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span className="text-sm font-medium">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Create Project Button */}
        <div className="px-3 pb-3">
          <button
            onClick={() => navigate('/')}
            className={`flex items-center gap-2 w-full rounded-lg bg-neon/10 border border-neon/30 text-neon hover:bg-neon/20 hover:shadow-neon transition-all duration-300 ${
              collapsed ? 'justify-center p-2.5' : 'px-4 py-2.5'
            }`}
          >
            <Plus size={18} className="shrink-0" />
            {!collapsed && <span className="text-sm font-medium">创建项目</span>}
          </button>
        </div>

        {/* API Status */}
        <div className={`px-3 pb-2 ${collapsed ? 'flex justify-center' : ''}`}>
          <div className={`flex items-center gap-2 text-xs ${collapsed ? '' : 'px-2 py-1.5'}`}>
            <span className={`w-2 h-2 rounded-full shrink-0 ${isConfigured ? 'bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.6)]' : 'bg-amber-400'}`} />
            {!collapsed && (
              <span className={isConfigured ? 'text-green-400' : 'text-amber-400'}>
                {isConfigured ? 'API已连接' : '未连接API'}
              </span>
            )}
          </div>
        </div>

        {/* Collapse Toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center py-3 border-t border-glass-border text-gray-500 hover:text-gray-300 transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto grid-bg">
        <Outlet />
      </main>
    </div>
  );
}
