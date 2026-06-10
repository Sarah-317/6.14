import type { AgentType } from '@/types';
import { chatCompletionStream, parseSSEStream, hasApiKey } from '@/services/mimoApi';
import { buildAgentMessages } from '@/services/agentPrompts';
import { generateReport } from '@/data/reports';
import { generateId } from '@/data/agents';

export interface AgentExecutionCallbacks {
  onThinking: (content: string) => void;
  onOutput: (content: string) => void;
  onComplete: (fullContent: string) => void;
  onError: (error: string) => void;
}

// 使用Mimo API流式执行Agent
export async function executeAgentWithMimo(
  agentId: AgentType | string,
  goal: string,
  industry: string,
  callbacks: AgentExecutionCallbacks,
  previousContext?: string,
  customPrompt?: string
): Promise<void> {
  if (!hasApiKey()) {
    callbacks.onError('未配置Mimo API密钥，请在设置中配置API密钥');
    return;
  }

  const messages = buildAgentMessages(agentId, goal, industry, previousContext, customPrompt);

  try {
    const stream = await chatCompletionStream(messages, {
      maxTokens: 4096,
      temperature: 0.7,
    });

    let fullContent = '';
    let fullReasoning = '';
    let isReasoning = true;

    return new Promise<void>((resolve) => {
      parseSSEStream(
        stream,
        (content, reasoning) => {
          if (reasoning) {
            fullReasoning += reasoning;
            if (isReasoning) {
              callbacks.onThinking(reasoning);
            }
          }
          if (content) {
            isReasoning = false;
            fullContent += content;
            callbacks.onOutput(content);
          }
        },
        () => {
          callbacks.onComplete(fullContent || fullReasoning);
          resolve();
        },
        (error) => {
          callbacks.onError(error.message);
          resolve();
        }
      );
    });
  } catch (error) {
    callbacks.onError((error as Error).message);
  }
}

// 混合模式：优先使用Mimo API，失败时回退到模拟数据
export async function executeAgent(
  agentId: AgentType | string,
  goal: string,
  industry: string,
  projectId: string,
  callbacks: AgentExecutionCallbacks,
  customPrompt?: string
): Promise<string> {
  if (hasApiKey()) {
    // 使用真实API
    let fullContent = '';
    await executeAgentWithMimo(
      agentId,
      goal,
      industry,
      {
        onThinking: (content) => callbacks.onThinking(content),
        onOutput: (content) => {
          fullContent += content;
          callbacks.onOutput(content);
        },
        onComplete: (content) => {
          fullContent = content || fullContent;
          callbacks.onComplete(fullContent);
        },
        onError: (error) => {
          // API失败时回退到模拟
          callbacks.onError(error);
          executeFallback(agentId, goal, industry, projectId, callbacks);
        },
      },
      undefined,
      customPrompt
    );
    return fullContent;
  } else {
    // 使用模拟数据
    return executeFallback(agentId, goal, industry, projectId, callbacks);
  }
}

// 模拟执行（回退方案）
function executeFallback(
  agentId: AgentType | string,
  goal: string,
  industry: string,
  projectId: string,
  callbacks: AgentExecutionCallbacks
): string {
  const report = generateReport(agentId, goal, industry, projectId);

  // 模拟思考过程
  const thinkingSteps = [
    `正在分析"${goal}"的相关信息...`,
    '收集数据并进行深度分析...',
    '整理分析结果...',
  ];

  let delay = 0;
  thinkingSteps.forEach((step) => {
    setTimeout(() => callbacks.onThinking(step), delay);
    delay += 800;
  });

  // 模拟输出
  setTimeout(() => {
    callbacks.onComplete(report.content);
  }, delay + 500);

  return report.content;
}

// 单独对话模式（不绑定工作流）
export async function chatWithAgent(
  agentId: AgentType | string,
  goal: string,
  industry: string,
  userMessage: string,
  callbacks: AgentExecutionCallbacks,
  customPrompt?: string
): Promise<void> {
  if (!hasApiKey()) {
    callbacks.onError('未配置Mimo API密钥');
    return;
  }

  const messages = buildAgentMessages(agentId, goal, industry, undefined, customPrompt);
  // 添加用户的具体问题
  messages.push({ role: 'user', content: userMessage });

  try {
    const stream = await chatCompletionStream(messages, {
      maxTokens: 2048,
      temperature: 0.7,
    });

    let fullContent = '';

    return new Promise<void>((resolve) => {
      parseSSEStream(
        stream,
        (content, reasoning) => {
          if (reasoning) {
            callbacks.onThinking(reasoning);
          }
          if (content) {
            fullContent += content;
            callbacks.onOutput(content);
          }
        },
        () => {
          callbacks.onComplete(fullContent);
          resolve();
        },
        (error) => {
          callbacks.onError(error.message);
          resolve();
        }
      );
    });
  } catch (error) {
    callbacks.onError((error as Error).message);
  }
}

// 生成唯一ID（重导出）
export { generateId };
