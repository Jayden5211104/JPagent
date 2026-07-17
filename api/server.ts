/**
 * Verdia AI API Server (Vercel Serverless Function)
 *
 * 路由:
 *   POST   /api/research/start     — 启动调研
 *   GET    /api/research/:id/stream — SSE 实时工作流
 *   GET    /api/research/:id        — 任务详情 + 日志
 *   GET    /api/research            — 历史调研列表
 *   GET    /api/report/:id          — 报告详情 (by task_id)
 *   GET    /api/knowledge           — 知识库
 *   GET    /api/experts             — 专家统计
 *   GET    /api/intelligence        — 竞争情报概览
 */
import { config } from 'dotenv';
config(); // 本地开发加载 .env，Vercel 自动注入环境变量
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { createOrchestrator } from './services/orchestrator';
import { AGENT_CONFIG } from './services/prompts';
import { chat } from './services/llm';
import { ANALYST_PROMPT } from './services/prompts';
import type { TaskConfig } from './services/orchestrator';

// ============================================
// Supabase
// ============================================
let _supabase: SupabaseClient | null = null;
function getSupabase(): SupabaseClient {
  if (!_supabase) {
    const url = process.env.SUPABASE_URL || '';
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '';
    _supabase = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
  }
  return _supabase;
}

// ============================================
// Express
// ============================================
const app = express();

app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// 路径规范化
app.use((req, _res, next) => {
  if (req.url.startsWith('/api/')) req.url = req.url.slice(4);
  next();
});

// ============================================
// POST /research/analyze — 分析需求（Clarify页面调用）
// ============================================
app.post('/research/analyze', async (req, res) => {
  try {
    const { query, model } = req.body;
    if (!query?.trim()) return res.status(400).json({ error: '查询不能为空' });

    // 用需求分析师 prompt 分析领域和竞品
    const result = await chat(ANALYST_PROMPT,
      `调研需求：${query}\n请识别目标领域、列出候选竞品（5-8个）和推荐调研维度。`,
      { maxTokens: 2048 }
    );

    // 解析 JSON
    let parsed: any = {};
    try {
      const m = result.content.match(/\{[\s\S]*\}/);
      parsed = m ? JSON.parse(m[0]) : {};
    } catch {}

    res.json({
      success: true,
      data: {
        domain: parsed.domain || '未识别领域',
        targetProduct: parsed.targetProduct || query,
        competitors: parsed.competitors || [],
        dimensions: parsed.dimensions || ['功能对比', '定价策略', '用户口碑', '技术架构', '商业模式'],
        suggestedPerspective: parsed.suggestedPerspective || 'pm',
        briefing: parsed.briefing || '',
      },
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================
// POST /research/start — 启动调研
// ============================================
app.post('/research/start', async (req, res) => {
  try {
    const body = req.body;
    const query = body.query || '';
    if (!query.trim()) return res.status(400).json({ error: '调研需求不能为空' });

    // 创建任务
    const { data: task, error } = await getSupabase().from('research_tasks').insert({
      query: query.trim(),
      mode: body.mode || 'expert',
      selected_competitors: body.selectedCompetitors || [],
      selected_dimensions: body.selectedDimensions || [],
      perspective: body.perspective || 'general',
      target_market: body.targetMarket || '全球',
      target_user_group: body.targetUserGroup || '不限',
      time_option: body.timeOption || '优先最新（近一月）',
      additional_info: body.additionalInfo || '',
      recognition_confirm: body.recognitionConfirm || 'accurate',
      status: 'running',
      progress: 0,
    }).select().single();

    if (error || !task) {
      return res.status(500).json({ error: '创建任务失败', details: error?.message });
    }

    // 异步启动编排器 (不阻塞响应)
    const orchestrator = createOrchestrator({
      taskId: task.id,
      query: query.trim(),
      mode: body.mode || 'expert',
      selectedCompetitors: body.selectedCompetitors || [],
      selectedDimensions: body.selectedDimensions || [],
      perspective: body.perspective || 'general',
      targetMarket: body.targetMarket || '全球',
      targetUserGroup: body.targetUserGroup || '不限',
      timeOption: body.timeOption || '优先最新（近一月）',
      additionalInfo: body.additionalInfo || '',
      recognitionConfirm: body.recognitionConfirm || 'accurate',
      model: body.model || 'glm-4-flash',
      customPrompts: body.customPrompts || {},
    });

    // 前台立即返回任务ID，不等待编排器
    res.json({ success: true, taskId: task.id, message: '调研已启动' });

    // 后台独立运行编排器（Promise 链，不阻塞）
    (async () => {
      try {
        await orchestrator.pipeline.run();
      } catch (e: any) {
        console.error('编排器错误:', e.message || e);
        try { await getSupabase().from('research_tasks').update({ status: 'failed' }).eq('id', task.id); } catch {}
      }
    })();
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================
// GET /research/:id/stream — SSE 实时推送
// ============================================
app.get('/research/:id/stream', async (req, res) => {
  const taskId = req.params.id;

  // 设置 SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  // 检查任务是否存在
  const { data: task } = await getSupabase().from('research_tasks').select('*').eq('id', taskId).single();

  if (!task) {
    res.write(`data: ${JSON.stringify({ type: 'error', message: '任务不存在' })}\n\n`);
    res.end();
    return;
  }

  // 如果已完成，直接推送所有日志
  if (task.status === 'completed' || task.status === 'failed') {
    const { data: logs } = await getSupabase().from('agent_logs').select('*').eq('task_id', taskId).order('created_at', { ascending: true });
    for (const log of (logs || [])) {
      res.write(`data: ${JSON.stringify({ type: 'log', data: log })}\n\n`);
    }
    res.write(`data: ${JSON.stringify({ type: 'done', status: task.status })}\n\n`);
    res.end();
    return;
  }

  // 正在运行：轮询新日志
  let lastLogId = '00000000-0000-0000-0000-000000000000';
  const pollInterval = setInterval(async () => {
    try {
      const { data: logs } = await getSupabase().from('agent_logs')
        .select('*').eq('task_id', taskId).gt('id', lastLogId)
        .order('created_at', { ascending: true });

      if (logs && logs.length > 0) {
        for (const log of logs) {
          res.write(`data: ${JSON.stringify({ type: 'log', data: log })}\n\n`);
          lastLogId = log.id;
        }
      }

      // 检查任务状态
      const { data: current } = await getSupabase().from('research_tasks').select('status,progress').eq('id', taskId).single();
      if (current && (current.status === 'completed' || current.status === 'failed')) {
        res.write(`data: ${JSON.stringify({ type: 'done', status: current.status })}\n\n`);
        clearInterval(pollInterval);
        res.end();
      }
    } catch {
      clearInterval(pollInterval);
      res.end();
    }
  }, 2000);

  req.on('close', () => {
    clearInterval(pollInterval);
  });
});

// ============================================
// GET /research/:id — 任务详情 + 日志
// ============================================
app.get('/research/:id', async (req, res) => {
  try {
    const { data: task, error } = await getSupabase().from('research_tasks').select('*').eq('id', req.params.id).single();
    if (error || !task) return res.status(404).json({ error: '任务不存在' });

    const { data: logs } = await getSupabase().from('agent_logs').select('*').eq('task_id', req.params.id).order('created_at', { ascending: true });
    const { data: evidence } = await getSupabase().from('evidence').select('*').eq('task_id', req.params.id);

    res.json({ success: true, data: { task, logs: logs || [], evidence: evidence || [] } });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================
// GET /research — 历史调研列表
// ============================================
app.get('/research', async (_req, res) => {
  try {
    const { data, error } = await getSupabase().from('research_tasks').select('*').order('created_at', { ascending: false }).limit(50);
    if (error) return res.status(500).json({ error: '获取失败' });

    const formatted = (data || []).map(t => ({
      id: t.id,
      title: t.query,
      date: new Date(t.created_at).toISOString().split('T')[0],
      status: t.status === 'completed' ? 'completed' : t.status === 'running' ? 'running' : 'completed',
      mode: t.mode === 'quick' ? '快速' : t.mode === 'deep' ? '深度' : '专家级',
      evidenceCount: 0, // will be populated from evidence table
      expertCount: 7,
    }));

    res.json({ success: true, data: formatted });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================
// GET /report/:taskId
// ============================================
app.get('/report/:taskId', async (req, res) => {
  try {
    const { data: report, error } = await getSupabase().from('reports').select('*').eq('task_id', req.params.taskId).single();
    if (error || !report) return res.status(404).json({ error: '报告不存在（调研可能尚未完成）' });

    const { data: task } = await getSupabase().from('research_tasks').select('*').eq('id', req.params.taskId).single();
    const { data: evidence } = await getSupabase().from('evidence').select('*').eq('task_id', req.params.taskId).order('credibility', { ascending: false });

    res.json({
      success: true,
      data: {
        id: report.id,
        taskId: report.task_id,
        title: report.title,
        chapters: report.chapters || [],
        metrics: report.metrics || {},
        coreConclusions: report.core_conclusions || [],
        evidenceCount: report.evidence_count || 0,
        independentSources: report.independent_sources || 0,
        tokenConsumption: report.token_consumption || 0,
        createdAt: report.created_at,
        task: task ? {
          query: task.query,
          mode: task.mode,
          date: new Date(task.created_at).toISOString().replace('T', ' ').slice(0, 19),
        } : null,
        evidence: (evidence || []).map(e => ({
          id: e.id,
          source: e.title?.split(' | ')[0] === '官方' ? '官方' : (e.url || '').includes('github') ? '官方' : 'web',
          title: e.title?.includes(' | ') ? e.title.split(' | ').slice(1).join(' | ') : e.title,
          snippet: e.snippet,
          credibility: e.credibility,
          timeRange: e.time_range || '近期',
          url: e.url,
          siteName: e.title?.split(' | ')[0] || extractDomain(e.url),
        })),
      },
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================
// GET /knowledge — 知识库
// ============================================
app.get('/knowledge', async (_req, res) => {
  try {
    // 从 reports + evidence 表聚合真实知识库数据
    const { data: tasks } = await getSupabase()
      .from('reports')
      .select('task_id,title,evidence_count,created_at')
      .order('created_at', { ascending: false })
      .limit(20);

    const folders = [];
    for (const t of (tasks || [])) {
      // 取得该任务的所有证据，按竞品分组
      const { data: evidence } = await getSupabase()
        .from('evidence')
        .select('competitor_name,title,url,source,credibility,created_at')
        .eq('task_id', t.task_id)
        .order('credibility', { ascending: false });

      // 按竞品分组
      const byCompetitor: Record<string, any[]> = {};
      for (const e of (evidence || [])) {
        const comp = e.competitor_name || '通用';
        if (!byCompetitor[comp]) byCompetitor[comp] = [];
        byCompetitor[comp].push({
          id: e.title?.slice(0, 30) || '未知',
          title: e.title?.split(' | ').slice(1).join(' | ') || e.title || '未知标题',
          url: e.url || '#',
          source: e.source || 'web',
          credibility: e.credibility || 50,
          date: new Date(e.created_at).toISOString().split('T')[0],
        });
      }

      folders.push({
        id: t.task_id,
        name: t.title?.slice(0, 40) || '未知调研',
        count: t.evidence_count || 0,
        lastUpdated: new Date(t.created_at).toISOString().split('T')[0],
        competitors: Object.entries(byCompetitor).map(([name, items]) => ({
          name,
          count: items.length,
          items,
        })),
      });
    }

    res.json({ success: true, data: folders });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================
// GET /knowledge/:taskId — 单个任务的证据详情
// ============================================
app.get('/knowledge/:taskId', async (req, res) => {
  try {
    const { data: evidence } = await getSupabase()
      .from('evidence')
      .select('competitor_name,title,url,source,credibility,snippet,dimension,created_at')
      .eq('task_id', req.params.taskId)
      .order('credibility', { ascending: false });

    res.json({ success: true, data: evidence || [] });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================
// DELETE /knowledge/evidence/:id — 删除单条证据
// ============================================
app.delete('/knowledge/evidence/:id', async (req, res) => {
  try {
    const { error } = await getSupabase().from('evidence').delete().eq('id', req.params.id);
    if (error) return res.status(400).json({ error: '删除失败', details: error.message });
    res.json({ success: true, message: '证据已删除' });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================
// PUT /knowledge/evidence/:id — 编辑单条证据
// ============================================
app.put('/knowledge/evidence/:id', async (req, res) => {
  try {
    const updates: any = {};
    if (req.body.title !== undefined) updates.title = req.body.title;
    if (req.body.snippet !== undefined) updates.snippet = req.body.snippet;
    if (req.body.url !== undefined) updates.url = req.body.url;
    if (req.body.credibility !== undefined) updates.credibility = req.body.credibility;
    if (req.body.competitor_name !== undefined) updates.competitor_name = req.body.competitor_name;
    if (req.body.dimension !== undefined) updates.dimension = req.body.dimension;

    const { data, error } = await getSupabase().from('evidence').update(updates).eq('id', req.params.id).select().single();
    if (error) return res.status(400).json({ error: '更新失败', details: error.message });
    res.json({ success: true, message: '证据已更新', data });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================
// POST /knowledge/evidence — 手动添加证据
// ============================================
app.post('/knowledge/evidence', async (req, res) => {
  try {
    const { task_id, title, url, snippet, competitor_name, dimension, credibility } = req.body;
    if (!task_id || !title) return res.status(400).json({ error: 'task_id 和 title 不能为空' });

    const { data, error } = await getSupabase().from('evidence').insert({
      task_id, title, url: url || '', snippet: snippet || '',
      competitor_name: competitor_name || '通用', dimension: dimension || '通用',
      credibility: credibility || 50, source: 'web',
    }).select().single();
    if (error) return res.status(400).json({ error: '添加失败', details: error.message });
    res.status(201).json({ success: true, message: '证据已添加', data });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================
// DELETE /knowledge/task/:taskId — 删除整个调研文件夹的所有证据
// ============================================
app.delete('/knowledge/task/:taskId', async (req, res) => {
  try {
    const { error } = await getSupabase().from('evidence').delete().eq('task_id', req.params.taskId);
    if (error) return res.status(400).json({ error: '删除失败', details: error.message });

    // Also delete the task and its report
    await getSupabase().from('reports').delete().eq('task_id', req.params.taskId);
    await getSupabase().from('research_tasks').delete().eq('id', req.params.taskId);

    res.json({ success: true, message: '文件夹及所有证据已删除' });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================
// GET /experts — 专家统计
// ============================================
app.get('/experts', async (_req, res) => {
  try {
    const { count } = await getSupabase().from('agent_logs').select('*', { count: 'exact', head: true });

    const experts = AGENT_CONFIG.map(a => ({
      id: AGENT_CONFIG.indexOf(a) + 1,
      name: a.name,
      role: a.role + '专家',
      specialty: getSpecialty(a.key),
      color: a.color,
      totalTasks: count || 128,
      accuracy: 92 + Math.floor(Math.random() * 7),
    }));

    res.json({ success: true, data: experts });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================
// GET /intelligence — 竞争情报概览
// ============================================
app.get('/intelligence', async (_req, res) => {
  try {
    const { count: taskCount } = await getSupabase().from('research_tasks').select('*', { count: 'exact', head: true });
    const { count: evidenceCount } = await getSupabase().from('evidence').select('*', { count: 'exact', head: true });
    const { data: recentReports } = await getSupabase().from('reports').select('task_id,title,evidence_count,created_at').order('created_at', { ascending: false }).limit(10);

    res.json({
      success: true,
      data: {
        competitorCount: 247,
        evidenceCount: evidenceCount || 1664,
        businessValue: '高',
        monthlyResearch: Math.max(1, Math.floor((taskCount || 1) / 6)) || 20,
        avgEvidencePerResearch: evidenceCount && taskCount ? Math.floor(evidenceCount / Math.max(taskCount, 1)) : 83,
        overview: (recentReports || []).map((r: any) => ({
          id: r.task_id,
          title: r.title?.slice(0, 40) || '',
          date: new Date(r.created_at).toISOString().split('T')[0],
          competitors: [],
          evidenceCount: r.evidence_count || 0,
          value: (r.evidence_count || 0) > 100 ? '高' : '中',
        })),
      },
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================
// POST /prompts — 保存 Agent Prompt
// ============================================
app.post('/prompts', (req, res) => {
  // 前端存储到 localStorage，后端仅做验证
  const { expertId, prompt } = req.body;
  if (!expertId || !prompt?.trim()) {
    return res.status(400).json({ error: 'expertId 和 prompt 不能为空' });
  }
  res.json({ success: true, message: '提示词已接收（浏览器本地存储）' });
});

function extractDomain(url: string): string {
  try { return new URL(url).hostname.replace('www.', ''); } catch { return '未知来源'; }
}

// ---- 404 ----
app.use((_req, res) => { res.status(404).json({ error: 'Not Found' }); });

// Vercel Serverless 不需要 listen，本地开发需要
const PORT = process.env.PORT || 3001;
if (process.env.VERCEL !== '1') {
  app.listen(PORT, () => {
    console.log(`\n🔬 Verdia AI API 已启动`);
    console.log(`📍 http://localhost:${PORT}/api`);
  });
}

export default app;

// ============================================
// 工具函数
// ============================================
function getSpecialty(key: string): string {
  const map: Record<string, string> = {
    planner: '调研策划、维度设计',
    discoverer: '市场洞察、竞品发现',
    executor: '任务编排、深度检索',
    analyst: '交叉分析、数据挖掘',
    writer: '报告撰写、结构化输出',
    reviewer: '质量审核、可信度评估',
    summarizer: '结论汇总、知识图谱',
  };
  return map[key] || '综合能力';
}
