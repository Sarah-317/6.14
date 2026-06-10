export type AgentType =
  | 'market-research'
  | 'startup-advisor'
  | 'product-manager'
  | 'design-creative'
  | 'content-marketing'
  | 'user-operations'
  | 'customer-service'
  | 'data-analysis';

export type NodeStatus = 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
export type ProjectStatus = 'draft' | 'running' | 'paused' | 'completed';
export type TaskStatus = 'queued' | 'running' | 'completed' | 'failed';

export interface Agent {
  id: AgentType;
  name: string;
  role: string;
  icon: string;
  color: string;
  description: string;
  capabilities: string[];
  isCustom?: boolean;
  customPrompt?: string;
}

// 自定义Agent定义
export interface CustomAgent {
  id: string;
  name: string;
  role: string;
  icon: string;
  color: string;
  description: string;
  capabilities: string[];
  customPrompt: string;
  domain: string;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  goal: string;
  industry: string;
  status: ProjectStatus;
  createdAt: string;
  currentStep: number;
}

export interface WorkflowNode {
  id: string;
  projectId: string;
  agentId: string;
  name: string;
  status: NodeStatus;
  order: number;
  input: string;
  output: string;
  startedAt?: string;
  completedAt?: string;
}

export interface AgentTask {
  id: string;
  agentId: string;
  projectId: string;
  type: string;
  status: TaskStatus;
  input: string;
  output: string;
  createdAt: string;
  completedAt?: string;
}

export interface Report {
  id: string;
  projectId: string;
  taskId: string;
  agentId: string;
  type: string;
  title: string;
  content: string;
  summary: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  agentId: string;
  type: 'thinking' | 'output' | 'system';
  content: string;
  timestamp: string;
  projectId?: string;
}

// API配置状态
export interface ApiConfig {
  apiKey: string;
  isConnected: boolean;
  lastTestedAt?: string;
}
