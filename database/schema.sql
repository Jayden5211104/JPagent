-- Verdia AI 竞品分析平台 — 数据库表结构
-- Supabase PostgreSQL

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 用户
-- ============================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  company VARCHAR(200),
  email VARCHAR(255) UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 调研任务
-- ============================================
CREATE TABLE research_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  query TEXT NOT NULL,
  mode VARCHAR(20) CHECK (mode IN ('quick','deep','expert')),
  selected_competitors TEXT[],
  selected_dimensions TEXT[],
  perspective VARCHAR(50),
  target_market VARCHAR(50),
  target_user_group VARCHAR(50),
  time_option VARCHAR(50),
  additional_info TEXT,
  recognition_confirm VARCHAR(20),
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending','clarify','running','completed','failed')),
  progress INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tasks_status ON research_tasks(status);
CREATE INDEX idx_tasks_user ON research_tasks(user_id);

-- ============================================
-- 证据库
-- ============================================
CREATE TABLE evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES research_tasks(id) ON DELETE CASCADE,
  source VARCHAR(20) CHECK (source IN ('web','official','official_public')),
  title TEXT NOT NULL,
  snippet TEXT,
  url TEXT,
  credibility INTEGER DEFAULT 50,
  time_range VARCHAR(50),
  competitor_name VARCHAR(100),
  dimension VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_evidence_task ON evidence(task_id);

-- ============================================
-- Agent 工作日志
-- ============================================
CREATE TABLE agent_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES research_tasks(id) ON DELETE CASCADE,
  agent_name VARCHAR(20) NOT NULL,
  agent_role VARCHAR(20) NOT NULL,
  action_type VARCHAR(50),
  content TEXT,
  tokens_used INTEGER DEFAULT 0,
  llm_calls INTEGER DEFAULT 0,
  search_calls INTEGER DEFAULT 0,
  duration_ms INTEGER DEFAULT 0,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_logs_task ON agent_logs(task_id);

-- ============================================
-- 报告
-- ============================================
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES research_tasks(id) ON DELETE CASCADE UNIQUE,
  title TEXT NOT NULL,
  chapters JSONB DEFAULT '[]',
  metrics JSONB DEFAULT '{}',
  core_conclusions JSONB DEFAULT '[]',
  evidence_count INTEGER DEFAULT 0,
  independent_sources INTEGER DEFAULT 0,
  token_consumption INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reports_task ON reports(task_id);

-- ============================================
-- 知识库
-- ============================================
CREATE TABLE knowledge_folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  user_id UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- RLS 策略（公开读取，仅限 service_role 写入）
-- ============================================
ALTER TABLE research_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access" ON research_tasks FOR SELECT USING (true);
CREATE POLICY "Public read access" ON evidence FOR SELECT USING (true);
CREATE POLICY "Public read access" ON agent_logs FOR SELECT USING (true);
CREATE POLICY "Public read access" ON reports FOR SELECT USING (true);
CREATE POLICY "Public read access" ON knowledge_folders FOR SELECT USING (true);
CREATE POLICY "Public read access" ON users FOR SELECT USING (true);

-- ============================================
-- 种子数据：默认用户
-- ============================================
INSERT INTO users (name, company, email) VALUES
  ('林研究员', '青野科技', 'lin@qingye.com')
ON CONFLICT (email) DO NOTHING;
