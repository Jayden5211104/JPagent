/**
 * Verdia AI 前端 API 客户端
 */

// Vite dev proxy 转发 /api → localhost:3001, Vercel 同域部署
const BASE = '/api';

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<{ success: boolean; data?: T; error?: string }> {
  try {
    const res = await fetch(`${BASE}${endpoint}`, {
      headers: { 'Content-Type': 'application/json', ...options.headers as Record<string, string> },
      ...options,
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error || '请求失败' };
    return { success: true, ...data };
  } catch (e: any) {
    return { success: false, error: e.message || '网络错误' };
  }
}

// 分析需求（Clarify页面调用 - 动态识别领域和竞品）
export function analyzeQuery(query: string, model?: string) {
  return request<{
    domain: string; targetProduct: string;
    competitors: string[]; dimensions: string[];
    suggestedPerspective: string; briefing: string;
  }>('/research/analyze', {
    method: 'POST',
    body: JSON.stringify({ query, model }),
  });
}

// 启动调研
export function startResearch(params: {
  query: string;
  mode: string;
  model?: string;
  customPrompts?: Record<string, string>;
  selectedCompetitors: string[];
  selectedDimensions: string[];
  perspective: string;
  targetMarket: string;
  targetUserGroup: string;
  timeOption: string;
  additionalInfo?: string;
  recognitionConfirm?: string;
}) {
  return request<{ taskId: string }>('/research/start', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

// 获取任务详情
export function getResearchTask(taskId: string) {
  return request<any>(`/research/${taskId}`);
}

// 获取历史调研列表
export function getResearchHistory() {
  return request<any[]>('/research');
}

// 获取报告
export function getReport(taskId: string) {
  return request<any>(`/report/${taskId}`);
}

// 获取知识库
export function getKnowledge() {
  return request<any[]>('/knowledge');
}

// 知识库 CRUD
export function deleteEvidence(id: string) {
  return request(`/knowledge/evidence/${id}`, { method: 'DELETE' });
}
export function updateEvidence(id: string, data: any) {
  return request(`/knowledge/evidence/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}
export function addEvidence(data: { task_id: string; title: string; url?: string; snippet?: string; competitor_name?: string; dimension?: string; credibility?: number }) {
  return request('/knowledge/evidence', { method: 'POST', body: JSON.stringify(data) });
}
export function deleteKnowledgeFolder(taskId: string) {
  return request(`/knowledge/task/${taskId}`, { method: 'DELETE' });
}

// 获取专家列表
export function getExperts() {
  return request<any[]>('/experts');
}

// 获取竞争情报
export function getIntelligence() {
  return request<any>('/intelligence');
}

// SSE 订阅
export function subscribeToTask(taskId: string, onLog: (log: any) => void, onDone: (status: string) => void): () => void {
  const es = new EventSource(`${BASE}/research/${taskId}/stream`);

  es.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data.type === 'log' && data.data) onLog(data.data);
      else if (data.type === 'done') { onDone(data.status); es.close(); }
      else if (data.type === 'error') { onDone('error'); es.close(); }
    } catch { /* ignore parse errors */ }
  };

  es.onerror = () => { es.close(); onDone('error'); };

  return () => es.close();
}
