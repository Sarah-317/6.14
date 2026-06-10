// Mimo API 配置
// tp- 前缀的API密钥为Token Plan订阅密钥，需使用专用端点
// 开发环境通过Vite代理 /api/mimo → https://token-plan-cn.xiaomimimo.com/v1，避免CORS
export const MIMO_CONFIG = {
  baseUrl: '/api/mimo',
  model: 'mimo-v2.5',
  defaultMaxTokens: 4096,
  defaultTemperature: 0.7,
};

// 硬编码API密钥
const HARDCODED_API_KEY = 'tp-ci2x114db83216h0pc55349zw5dwad05q0lz6jvhrpel5kpw';

// API密钥管理
const API_KEY_STORAGE_KEY = 'opc_mimo_api_key';

export function getApiKey(): string {
  return localStorage.getItem(API_KEY_STORAGE_KEY) || HARDCODED_API_KEY;
}

export function setApiKey(key: string): void {
  localStorage.setItem(API_KEY_STORAGE_KEY, key);
}

export function removeApiKey(): void {
  localStorage.removeItem(API_KEY_STORAGE_KEY);
}

export function hasApiKey(): boolean {
  return true; // 始终有硬编码密钥可用
}

// Mimo API 请求类型
export interface MimoMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface MimoChatRequest {
  model: string;
  messages: MimoMessage[];
  max_completion_tokens?: number;
  temperature?: number;
  stream?: boolean;
}

export interface MimoChatResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    index: number;
    message: {
      role: string;
      content: string;
      reasoning_content?: string;
    };
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

// 非流式调用
export async function chatCompletion(
  messages: MimoMessage[],
  options?: { maxTokens?: number; temperature?: number }
): Promise<MimoChatResponse> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('未配置Mimo API密钥，请在设置中配置');
  }

  const body: MimoChatRequest = {
    model: MIMO_CONFIG.model,
    messages,
    max_completion_tokens: options?.maxTokens ?? MIMO_CONFIG.defaultMaxTokens,
    temperature: options?.temperature ?? MIMO_CONFIG.defaultTemperature,
    stream: false,
  };

  const response = await fetch(`${MIMO_CONFIG.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = `API请求失败 (${response.status})`;
    try {
      const errorJson = JSON.parse(errorText);
      errorMessage = errorJson.error?.message || errorJson.message || errorMessage;
    } catch {
      // 使用默认错误消息
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

// 流式调用 - 返回ReadableStream
export async function chatCompletionStream(
  messages: MimoMessage[],
  options?: { maxTokens?: number; temperature?: number }
): Promise<ReadableStream<Uint8Array>> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('未配置Mimo API密钥，请在设置中配置');
  }

  const body: MimoChatRequest = {
    model: MIMO_CONFIG.model,
    messages,
    max_completion_tokens: options?.maxTokens ?? MIMO_CONFIG.defaultMaxTokens,
    temperature: options?.temperature ?? MIMO_CONFIG.defaultTemperature,
    stream: true,
  };

  const response = await fetch(`${MIMO_CONFIG.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = `API请求失败 (${response.status})`;
    try {
      const errorJson = JSON.parse(errorText);
      errorMessage = errorJson.error?.message || errorJson.message || errorMessage;
    } catch {
      // 使用默认错误消息
    }
    throw new Error(errorMessage);
  }

  if (!response.body) {
    throw new Error('流式响应体为空');
  }

  return response.body;
}

// 解析SSE流式数据
export function parseSSEStream(
  stream: ReadableStream<Uint8Array>,
  onChunk: (content: string, reasoning?: string) => void,
  onDone: () => void,
  onError: (error: Error) => void
): void {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  function processBuffer() {
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data: ')) continue;

      const data = trimmed.slice(6);
      if (data === '[DONE]') {
        onDone();
        return;
      }

      try {
        const json = JSON.parse(data);
        const delta = json.choices?.[0]?.delta;
        if (delta) {
          if (delta.content) {
            onChunk(delta.content);
          }
          if (delta.reasoning_content) {
            onChunk('', delta.reasoning_content);
          }
        }
      } catch {
        // 忽略解析错误
      }
    }
  }

  function read() {
    reader.read().then(({ done, value }) => {
      if (done) {
        processBuffer();
        onDone();
        return;
      }
      buffer += decoder.decode(value, { stream: true });
      processBuffer();
      read();
    }).catch(onError);
  }

  read();
}

// 测试API连接
export async function testApiKey(apiKey: string): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch(`${MIMO_CONFIG.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        model: MIMO_CONFIG.model,
        messages: [{ role: 'user', content: '你好' }],
        max_completion_tokens: 10,
      }),
    });

    if (response.ok) {
      return { success: true, message: 'API密钥验证成功' };
    }
    const errorText = await response.text();
    let msg = `验证失败 (${response.status})`;
    try {
      const errorJson = JSON.parse(errorText);
      msg = errorJson.error?.message || errorJson.message || msg;
    } catch {
      // 使用默认消息
    }
    return { success: false, message: msg };
  } catch (error) {
    return { success: false, message: `网络错误: ${(error as Error).message}` };
  }
}
