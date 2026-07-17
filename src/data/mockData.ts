export const userData = {
  name: '林研究员',
  company: '青野科技',
  workspace: {
    totalResearch: 20,
    evidenceCount: 1664,
  }
}

export const researchModes = [
  { id: 'quick', name: '快速', description: '约1-2分钟，核心维度覆盖' },
  { id: 'deep', name: '深度', description: '约3-5分钟，全面分析' },
  { id: 'expert', name: '专家级', description: '约6-8分钟，创新板块+最深' },
]

export const availableModels = [
  { id: 'glm-4-flash', name: 'GLM-4 Flash', provider: '智谱', desc: '快速响应，需求分析+检索+撰写', speed: 5, intelligence: 3, cost: 1, badge: '主力', badgeColor: 'bg-green-100 text-green-600' },
  { id: 'deepseek-chat', name: 'DeepSeek V3', provider: 'DeepSeek', desc: '顶级推理，128K上下文，策略深度分析', speed: 3, intelligence: 5, cost: 2, badge: '策略', badgeColor: 'bg-blue-100 text-blue-600' },
]

// 调研模式 → 推荐模型
export const modeRecommendedModel: Record<string, string> = {
  quick: 'glm-4-flash',
  deep: 'glm-4-flash',
  expert: 'glm-4-flash',
}

// Agent → 实际调用的 LLM Provider
export const agentLLMMapping = [
  { agent: '程哲', role: '需求分析', provider: '智谱 GLM-4 Flash', color: '#22c55e' },
  { agent: '沈砚', role: '检索取证', provider: '博查 Web Search', color: '#f59e0b' },
  { agent: '林墨', role: '策略分析', provider: 'DeepSeek V3', color: '#3b82f6' },
  { agent: '苏婉', role: '报告撰写', provider: '智谱 GLM-4 Flash', color: '#8b5cf6' },
]

export const samplePrompts = [
  {
    title: '新能源车竞争格局',
    description: '分析特斯拉、比亚迪、理想的产品与定价竞争定位',
    icon: 'Car'
  },
  {
    title: '竞品 SWOT 分析',
    description: '为飞书、钉钉、企业微信生成结构化SWOT对比',
    icon: 'Target'
  },
  {
    title: '功能对标基准',
    description: '横向对比 Notion / 飞书 / Obsidian 的核心功能',
    icon: 'Layers'
  },
  {
    title: '市场趋势报告',
    description: '梳理 2026 年 AI 笔记赛道的关键趋势',
    icon: 'TrendingUp'
  },
]

export const candidateCompetitors = [
  'Cursor', 'GitHub Copilot', 'Windsurf', 'Replit', 'Codeium', 'Tabnine',
  'Amazon Q Developer', 'Sourcegraph Cody', 'PearAI', 'Zed', 'Void', 'Supermaven'
]

export const researchDimensions = [
  '功能对比', '定价策略', '用户口碑', '技术架构', '增长趋势', '商业模式', '生态壁垒'
]

export const perspectiveOptions = [
  { id: 'pm', name: '产品经理 (PM)' },
  { id: 'ops', name: '运营 (OPS)' },
  { id: 'sales', name: '销售' },
  { id: 'user', name: '用户/消费者' },
  { id: 'investor', name: '投资人' },
  { id: 'general', name: '通用/综合' },
]

export const targetMarkets = [
  '中国大陆', '全球', '北美', '东南亚', '欧洲', '不限'
]

export const targetUserGroups = [
  '个人用户', '中小团队', '大型企业', '开发者', '学生教育', '不限'
]

export const timeOptions = [
  '优先最新（近一月）', '近一年即可', '不限时间'
]

export const agentList = [
  { id: 1, name: '程哲', role: '需求分析', avatar: 'CZ', color: '#22c55e', llm: 'Claude Opus / GPT-4o' },
  { id: 2, name: '沈砚', role: '检索取证', avatar: 'SY', color: '#f59e0b', llm: 'GLM-4 Flash' },
  { id: 3, name: '林墨', role: '策略分析', avatar: 'LM', color: '#3b82f6', llm: 'Claude Opus / DeepSeek-R1' },
  { id: 4, name: '苏婉', role: '报告撰写', avatar: 'SW', color: '#8b5cf6', llm: 'Claude Sonnet / GPT-4o' },
]

export const decisionLogs = [
  { id: 1, type: '证据采集', content: '采集竞品「Cursor」证据', tokens: 0, time: '0.0s', source: '检索/规则，无LLM' },
  { id: 2, type: '证据采集', content: '采集竞品「GitHub Copilot」证据', tokens: 0, time: '0.0s', source: '检索/规则，无LLM' },
  { id: 3, type: '证据采集', content: '采集竞品「Windsurf」证据', tokens: 0, time: '0.0s', source: '检索/规则，无LLM' },
  { id: 4, type: '证据采集', content: '采集竞品「Replit」证据', tokens: 0, time: '0.0s', source: '检索/规则，无LLM' },
  { id: 5, type: '证据采集', content: '采集竞品「Void」证据', tokens: 0, time: '0.0s', source: '检索/规则，无LLM' },
  { id: 6, type: '证据采集', content: '采集竞品「Amazon Q Developer」证据', tokens: 0, time: '0.0s', source: '检索/规则，无LLM' },
]

export const evidenceList = [
  {
    id: 1,
    source: '官方',
    title: 'Kiro - AWS 推出的 AI Coding 助手',
    snippet: 'Kiro 确实比 Cursor 好用一些...',
    credibility: 90,
    timeRange: '近一年'
  },
  {
    id: 2,
    source: 'web',
    title: 'OpenClaw vs Cursor:哪个更适合你',
    snippet: '很多人问我: OpenClaw 和 Cursor 有什么区别...',
    credibility: 50,
    timeRange: '近一年'
  },
  {
    id: 3,
    source: 'web',
    title: '2026年 Cursor 替代品完全指南',
    snippet: '本文已收录到 AI编程一站式导航...',
    credibility: 50,
    timeRange: '近一年'
  },
  {
    id: 4,
    source: 'web',
    title: 'AI 编程工具:Cursor 概述、安装及...',
    snippet: '前言为什么我们还要使用 Cursor...',
    credibility: 36,
    timeRange: '近一年'
  },
]

export const reportChapters = [
  { id: '1', title: '执行摘要·核心判断', progress: 100 },
  { id: '2', title: '一、竞争格局总览（SCP × 波特五力）', progress: 100 },
  { id: '3', title: '二、功能矩阵与战略意图解码', progress: 100 },
  { id: '4', title: '三、商业模式与定价博弈', progress: 100 },
  { id: '5', title: '四、目标用户与场景画像', progress: 100 },
  { id: '6', title: '五、发展轨迹与趋势研判', progress: 100 },
  { id: '7', title: '六、SWOT 与战略选择', progress: 100 },
  { id: '8', title: '护城河深度与壁垒拆解', progress: 100 },
  { id: '9', title: '关键拐点时间线与变量', progress: 100 },
  { id: '10', title: '反共识洞察·敢下判断', progress: 100 },
  { id: '11', title: '产品经理视角·功能策略与迭代启示', progress: 100 },
  { id: '12', title: '全网舆情与观点阵营', progress: 100 },
  { id: '13', title: '结论与行动建议', progress: 100 },
  { id: '14', title: '风险提示与不确定性', progress: 100 },
  { id: '15', title: '实景图集·联网采集', progress: 100 },
]

export const reportMetrics = {
  coreConclusions: 8,
  evidenceCount: 155,
  independentSources: 55,
  highCredibilityRatio: '50%',
  efficiencyImprovement: '45.1×',
  informationDensity: '9.2×',
  structuralConsistency: '100%',
  factAccuracy: '50%',
  tokenConsumption: 139459,
  dimensionCoverage: '100%',
  brandCoverage: '100%',
}

export const historyRecords = [
  {
    id: '1',
    title: 'Cursor、GitHub Copilot、WindSurf 竞争格局深度分析报告',
    date: '2026-06-24',
    status: 'completed',
    evidenceCount: 155,
    expertCount: 7,
    mode: '专家级'
  },
  {
    id: '2',
    title: 'Notion / 飞书 / Obsidian 功能对标分析',
    date: '2026-06-20',
    status: 'completed',
    evidenceCount: 89,
    expertCount: 5,
    mode: '深度'
  },
  {
    id: '3',
    title: '新能源车市场竞争格局',
    date: '2026-06-15',
    status: 'completed',
    evidenceCount: 203,
    expertCount: 6,
    mode: '专家级'
  },
  {
    id: '4',
    title: 'AI笔记赛道趋势报告',
    date: '2026-06-10',
    status: 'completed',
    evidenceCount: 67,
    expertCount: 4,
    mode: '快速'
  },
]

export const knowledgeBase = [
  {
    id: '1',
    name: 'AI编程工具',
    count: 155,
    lastUpdated: '2026-06-24',
    children: ['Cursor', 'GitHub Copilot', 'WindSurf', 'Replit']
  },
  {
    id: '2',
    name: '协作办公软件',
    count: 89,
    lastUpdated: '2026-06-20',
    children: ['Notion', '飞书', 'Obsidian', '钉钉']
  },
  {
    id: '3',
    name: '新能源车',
    count: 203,
    lastUpdated: '2026-06-15',
    children: ['特斯拉', '比亚迪', '理想', '蔚来']
  },
  {
    id: '4',
    name: 'AI笔记应用',
    count: 67,
    lastUpdated: '2026-06-10',
    children: ['Notion AI', 'Mem', 'Obsidian', 'Logseq']
  },
]

export const competitiveIntelligence = {
  competitorCount: 247,
  evidenceCount: 1664,
  businessValue: '高',
  monthlyResearch: 20,
  avgEvidencePerResearch: 83,
}

export const intelligenceOverview = [
  {
    id: '1',
    title: 'AI编程工具竞争格局',
    date: '2026-06-24',
    competitors: ['Cursor', 'GitHub Copilot', 'WindSurf'],
    evidenceCount: 155,
    value: '高'
  },
  {
    id: '2',
    title: '协作软件市场分析',
    date: '2026-06-20',
    competitors: ['Notion', '飞书', '钉钉'],
    evidenceCount: 89,
    value: '中'
  },
  {
    id: '3',
    title: '新能源车市场',
    date: '2026-06-15',
    competitors: ['特斯拉', '比亚迪', '理想'],
    evidenceCount: 203,
    value: '高'
  },
]

export const allExperts = [
  { id: 1, name: '程哲', role: '需求分析', specialty: '需求理解、领域识别、竞品发现', color: '#22c55e', recommendedLLM: 'Claude Opus / GPT-4o' },
  { id: 2, name: '沈砚', role: '检索取证', specialty: 'Web检索、证据采集、可信度评估', color: '#f59e0b', recommendedLLM: 'GLM-4 Flash' },
  { id: 3, name: '林墨', role: '策略分析', specialty: 'SWOT分析、竞争策略、深度推理', color: '#3b82f6', recommendedLLM: 'Claude Opus / DeepSeek-R1' },
  { id: 4, name: '苏婉', role: '报告撰写', specialty: '结构化报告、麦肯锡风格输出', color: '#8b5cf6', recommendedLLM: 'Claude Sonnet / GPT-4o' },
]

export const taskPipeline: { id: string; name: string; status: 'pending' | 'in_progress' | 'completed'; agent: string; icon: string }[] = [
  { id: '1', name: '需求分析', status: 'pending', agent: '程哲', icon: 'Search' },
  { id: '2', name: '检索取证', status: 'pending', agent: '沈砚', icon: 'Database' },
  { id: '3', name: '策略分析', status: 'pending', agent: '林墨', icon: 'BarChart3' },
  { id: '4', name: '报告撰写', status: 'pending', agent: '苏婉', icon: 'FileText' },
]
