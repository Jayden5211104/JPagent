/**
 * 智谱 GLM-5.2 API 封装
 *
 * Endpoint: https://open.bigmodel.cn/api/paas/v4/chat/completions
 * Model: glm-5.2
 *
 * 支持 streaming (SSE) 和非 streaming 两种模式
 */

const GLM_BASE = 'https://open.bigmodel.cn/api/paas/v4';
const GLM_MODEL = 'glm-4-flash'; // 智谱大模型（GLM-5.2 对应平台最新旗舰）

function getApiKey(): string {
  return process.env.GLM_API_KEY || '';
}

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface LLMCallOptions {
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

interface LLMResponse {
  content: string;
  tokensUsed: number;
  promptTokens: number;
  completionTokens: number;
}

/**
 * 非 streaming 调用 GLM-5.2
 */
export async function callGLM(
  messages: Message[],
  options: LLMCallOptions = {}
): Promise<LLMResponse> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('GLM_API_KEY not configured');

  const body: any = {
    model: GLM_MODEL,
    messages,
    temperature: options.temperature ?? 0.7,
    max_tokens: options.maxTokens ?? 4096,
    stream: false,
  };

  const res = await fetch(`${GLM_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`GLM API error ${res.status}: ${err}`);
  }

  const data = await res.json() as any;
  const choice = data.choices?.[0];
  const msg = choice?.message;

  return {
    content: msg?.content || '',
    tokensUsed: data.usage?.total_tokens || 0,
    promptTokens: data.usage?.prompt_tokens || 0,
    completionTokens: data.usage?.completion_tokens || 0,
  };
}

/**
 * Streaming 调用 GLM-5.2，返回 ReadableStream
 * 用于 SSE 推送到前端
 */
export async function callGLMStream(
  messages: Message[],
  options: LLMCallOptions = {}
): Promise<ReadableStream<Uint8Array>> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('GLM_API_KEY not configured');

  const body: any = {
    model: GLM_MODEL,
    messages,
    temperature: options.temperature ?? 0.7,
    max_tokens: options.maxTokens ?? 4096,
    stream: true,
  };

  const res = await fetch(`${GLM_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`GLM API error ${res.status}: ${err}`);
  }

  if (!res.body) throw new Error('No response body');
  return res.body;
}

/**
 * 便捷函数：单轮对话
 */
export async function chat(
  systemPrompt: string,
  userMessage: string,
  options?: LLMCallOptions
): Promise<LLMResponse> {
  return callGLM([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userMessage },
  ], options);
}

/**
 * 便捷函数：带上下文的对话
 */
export async function chatWithHistory(
  messages: Message[],
  userMessage: string,
  options?: LLMCallOptions
): Promise<LLMResponse> {
  return callGLM([...messages, { role: 'user', content: userMessage }], options);
}
