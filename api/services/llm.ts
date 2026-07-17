/**
 * 多 Provider LLM 封装
 *
 * 智谱 GLM: https://open.bigmodel.cn/api/paas/v4/chat/completions
 * DeepSeek:  https://api.deepseek.com/v1/chat/completions (OpenAI 兼容)
 *
 * 使用方式：
 *   chat(prompt, msg, { provider: 'deepseek' }) → 调用 DeepSeek
 *   chat(prompt, msg, { provider: 'glm' })       → 调用智谱 GLM (默认)
 */

// ============================================
// Provider 配置
// ============================================
const GLM_BASE = 'https://open.bigmodel.cn/api/paas/v4';
const DEEPSEEK_BASE = 'https://api.deepseek.com/v1';

let currentModel = 'glm-4-flash';

export function setModel(model: string) { currentModel = model || 'glm-4-flash'; }
export function getCurrentModel(): string { return currentModel; }

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMCallOptions {
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  provider?: 'glm' | 'deepseek';
}

export interface LLMResponse {
  content: string;
  tokensUsed: number;
  promptTokens: number;
  completionTokens: number;
}

// ============================================
// 智谱 GLM 调用
// ============================================
async function callGLM(messages: Message[], options: LLMCallOptions): Promise<LLMResponse> {
  const apiKey = process.env.GLM_API_KEY || '';
  if (!apiKey) throw new Error('GLM_API_KEY not configured');

  const body: any = {
    model: currentModel,
    messages,
    temperature: options.temperature ?? 0.7,
    max_tokens: options.maxTokens ?? 4096,
    stream: false,
  };

  const res = await fetch(`${GLM_BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`GLM API error ${res.status}: ${err.slice(0, 500)}`);
  }

  const data = await res.json() as any;
  return {
    content: data.choices?.[0]?.message?.content || '',
    tokensUsed: data.usage?.total_tokens || 0,
    promptTokens: data.usage?.prompt_tokens || 0,
    completionTokens: data.usage?.completion_tokens || 0,
  };
}

// ============================================
// DeepSeek 调用 (OpenAI 兼容格式)
// ============================================
async function callDeepSeek(messages: Message[], options: LLMCallOptions): Promise<LLMResponse> {
  const apiKey = process.env.DEEPSEEK_API_KEY || '';
  if (!apiKey) throw new Error('DEEPSEEK_API_KEY not configured');

  const body: any = {
    model: 'deepseek-chat', // DeepSeek V3 / R1
    messages,
    temperature: options.temperature ?? 0.3, // DeepSeek 适合低温度推理
    max_tokens: options.maxTokens ?? 8192,
    stream: false,
  };

  const res = await fetch(`${DEEPSEEK_BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`DeepSeek API error ${res.status}: ${err.slice(0, 500)}`);
  }

  const data = await res.json() as any;
  return {
    content: data.choices?.[0]?.message?.content || '',
    tokensUsed: data.usage?.total_tokens || 0,
    promptTokens: data.usage?.prompt_tokens || 0,
    completionTokens: data.usage?.completion_tokens || 0,
  };
}

// ============================================
// 统一调用入口 (自动路由到对应 Provider)
// ============================================
export async function callLLM(
  messages: Message[],
  options: LLMCallOptions = {}
): Promise<LLMResponse> {
  const provider = options.provider || 'glm';
  if (provider === 'deepseek') return callDeepSeek(messages, options);
  return callGLM(messages, options);
}

// ============================================
// 便捷函数
// ============================================
export async function chat(
  systemPrompt: string,
  userMessage: string,
  options?: LLMCallOptions
): Promise<LLMResponse> {
  return callLLM([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userMessage },
  ], options || {});
}

export async function chatWithDeepSeek(
  systemPrompt: string,
  userMessage: string,
  options?: Omit<LLMCallOptions, 'provider'>
): Promise<LLMResponse> {
  return chat(systemPrompt, userMessage, { ...options, provider: 'deepseek' });
}

// ============================================
// 可用模型列表（前端展示）
// ============================================
export const AVAILABLE_MODELS = [
  { id: 'glm-4-flash', name: 'GLM-4 Flash', provider: 'glm' as const, desc: '快速响应，适合大批量任务', speed: 5, intelligence: 3, cost: 1 },
  { id: 'deepseek-chat', name: 'DeepSeek V3', provider: 'deepseek' as const, desc: '顶级推理+128K上下文，策略分析专用', speed: 3, intelligence: 5, cost: 2 },
] as const;

export type ModelId = typeof AVAILABLE_MODELS[number]['id'];
