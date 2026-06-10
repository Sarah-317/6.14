import { useState } from 'react';
import { motion } from 'framer-motion';
import { Key, Eye, EyeOff, CheckCircle, XCircle, Loader2, Trash2, ExternalLink } from 'lucide-react';
import { useApiConfigStore } from '@/store/useApiConfigStore';

export function Settings() {
  const { isConfigured, isTesting, testResult, testConnection, configureApiKey, clearConfig } = useApiConfigStore();
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSave = async () => {
    if (!apiKey.trim()) return;
    await configureApiKey(apiKey.trim());
    setApiKey('');
  };

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    localStorage.clear();
    window.location.reload();
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="section-title">系统设置</h1>

      {/* API Configuration */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Key size={20} className="text-neon" />
          <h2 className="text-lg font-semibold text-gray-100">Mimo API 配置</h2>
        </div>
        <p className="text-sm text-gray-400">配置Mimo v2.5模型API密钥以启用真实AI功能</p>

        <div className="relative">
          <input
            type={showKey ? 'text' : 'password'}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="输入API密钥..."
            className="w-full bg-deep-space/60 border border-glass-border rounded-lg px-4 py-2.5 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-neon/50 focus:shadow-neon transition-all pr-10"
          />
          <button
            type="button"
            onClick={() => setShowKey(!showKey)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
          >
            {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <div className="flex gap-3">
          <button
            onClick={testConnection}
            disabled={isTesting || !isConfigured}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neon/10 border border-neon/30 text-neon text-sm hover:bg-neon/20 hover:shadow-neon transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isTesting ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
            测试连接
          </button>
          <button
            onClick={handleSave}
            disabled={!apiKey.trim()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neon/10 border border-neon/30 text-neon text-sm hover:bg-neon/20 hover:shadow-neon transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            保存配置
          </button>
          <button
            onClick={clearConfig}
            disabled={!isConfigured}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm hover:bg-red-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            清除配置
          </button>
        </div>

        {testResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`flex items-center gap-2 text-sm ${testResult.success ? 'text-green-400' : 'text-red-400'}`}
          >
            {testResult.success ? <CheckCircle size={14} /> : <XCircle size={14} />}
            {testResult.message}
          </motion.div>
        )}

        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className={`w-2 h-2 rounded-full ${isConfigured ? 'bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.6)]' : 'bg-amber-400'}`} />
          {isConfigured ? 'API已连接' : '未连接API'}
        </div>

        <div className="text-xs text-gray-600 space-y-1 pt-2 border-t border-glass-border">
          <p>端点: /api/mimo/chat/completions (Vite代理 → https://token-plan-cn.xiaomimimo.com/v1)</p>
          <p>模型: mimo-v2.5</p>
          <p>认证: api-key 请求头 (Token Plan订阅密钥 tp-*)</p>
        </div>
      </motion.div>

      {/* Usage Guide */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-panel p-6 space-y-3"
      >
        <h2 className="text-lg font-semibold text-gray-100">使用说明</h2>
        <ol className="text-sm text-gray-400 space-y-2 list-decimal list-inside">
          <li>访问 Mimo 官网注册账号并获取API密钥</li>
          <li>在上方输入框中粘贴你的API密钥</li>
          <li>点击"保存配置"完成密钥配置</li>
          <li>点击"测试连接"验证密钥是否有效</li>
        </ol>
        <p className="text-xs text-gray-600 pt-2 border-t border-glass-border">
          💡 Mimo API 按用量计费，请注意控制使用量。建议设置使用额度提醒以避免意外费用。
        </p>
        <div className="flex items-center gap-1 text-xs text-neon/70">
          <ExternalLink size={12} />
          <a href="https://mimo-v2.com" target="_blank" rel="noopener noreferrer" className="hover:underline">
            访问 Mimo 官网
          </a>
        </div>
      </motion.div>

      {/* Danger Zone */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-panel p-6 space-y-3 border-red-500/30"
      >
        <h2 className="text-lg font-semibold text-red-400">危险操作</h2>
        <p className="text-sm text-gray-400">以下操作不可撤销，请谨慎执行。</p>
        <button
          onClick={handleClearAll}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
            confirmClear
              ? 'bg-red-500/20 border border-red-500 text-red-300 animate-pulse'
              : 'bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20'
          }`}
        >
          <Trash2 size={14} />
          {confirmClear ? '确认清除所有数据？再次点击确认' : '清除所有数据'}
        </button>
        {confirmClear && (
          <button
            onClick={() => setConfirmClear(false)}
            className="text-xs text-gray-500 hover:text-gray-300"
          >
            取消
          </button>
        )}
      </motion.div>
    </div>
  );
}
