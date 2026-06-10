import type { Agent } from '@/types';

export const AGENTS: Agent[] = [
  {
    id: 'market-research',
    name: '市场调研',
    role: 'Market Research Agent',
    icon: 'Search',
    color: '#00F0B5',
    description: '负责行业分析、用户画像、竞品分析、市场机会发现和趋势分析',
    capabilities: ['行业分析', '用户画像分析', '竞品分析', '市场机会发现', '趋势分析', '创业方向推荐'],
  },
  {
    id: 'startup-advisor',
    name: '创业顾问',
    role: 'Startup Advisor Agent',
    icon: 'Lightbulb',
    color: '#F5A623',
    description: '负责商业模式设计、盈利模式设计、创业风险评估和商业可行性分析',
    capabilities: ['商业模式设计', '盈利模式设计', '创业风险评估', '商业可行性分析', '资源规划'],
  },
  {
    id: 'product-manager',
    name: '产品经理',
    role: 'Product Manager Agent',
    icon: 'Box',
    color: '#4FC3F7',
    description: '负责需求分析、产品定位、MVP设计、功能规划和PRD生成',
    capabilities: ['需求分析', '产品定位', 'MVP设计', '功能规划', 'PRD生成', '路线图规划'],
  },
  {
    id: 'design-creative',
    name: '设计创意',
    role: 'Design Creative Agent',
    icon: 'Palette',
    color: '#E040FB',
    description: '负责品牌设计建议、Logo创意、宣传素材规划和视觉风格设计',
    capabilities: ['品牌设计建议', 'Logo创意', '宣传素材规划', '视觉风格设计', '页面设计建议'],
  },
  {
    id: 'content-marketing',
    name: '内容营销',
    role: 'Content Marketing Agent',
    icon: 'Megaphone',
    color: '#FF6E40',
    description: '负责多平台内容生成、推广计划制定和内容日历管理',
    capabilities: ['小红书内容生成', '抖音脚本生成', '视频创意生成', '海报文案生成', '公众号文章生成', 'SEO内容生成'],
  },
  {
    id: 'user-operations',
    name: '用户运营',
    role: 'User Operations Agent',
    icon: 'Users',
    color: '#69F0AE',
    description: '负责用户增长分析、社群运营建议、用户反馈分析和裂变策略设计',
    capabilities: ['用户增长分析', '社群运营建议', '用户反馈分析', '用户留存优化', '裂变策略设计'],
  },
  {
    id: 'customer-service',
    name: '客服',
    role: 'Customer Service Agent',
    icon: 'Headphones',
    color: '#40C4FF',
    description: '负责自动问答、FAQ生成、用户咨询处理和问题分类',
    capabilities: ['自动问答', 'FAQ生成', '用户咨询处理', '问题分类'],
  },
  {
    id: 'data-analysis',
    name: '数据分析',
    role: 'Data Analysis Agent',
    icon: 'BarChart3',
    color: '#FFD740',
    description: '负责数据收集、指标监控、转化分析、A/B测试分析和增长分析',
    capabilities: ['数据收集', '指标监控', '转化分析', 'A/B测试分析', '增长分析'],
  },
];

export const WORKFLOW_STEPS = [
  { order: 0, agentId: 'market-research' as const, name: '市场调研' },
  { order: 1, agentId: 'startup-advisor' as const, name: '商业分析' },
  { order: 2, agentId: 'product-manager' as const, name: '产品规划' },
  { order: 3, agentId: 'design-creative' as const, name: '设计创意' },
  { order: 4, agentId: 'content-marketing' as const, name: '内容营销' },
  { order: 5, agentId: 'user-operations' as const, name: '用户运营' },
  { order: 6, agentId: 'customer-service' as const, name: '客服体系' },
  { order: 7, agentId: 'data-analysis' as const, name: '数据分析' },
];

export const INDUSTRIES = [
  'AI/人工智能',
  '教育科技',
  '电商零售',
  '内容创作',
  'SaaS工具',
  '健康医疗',
  '金融科技',
  '社交娱乐',
  '本地生活',
  '企业服务',
];

export function getAgentById(id: string): Agent | undefined {
  return AGENTS.find((a) => a.id === id);
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}
