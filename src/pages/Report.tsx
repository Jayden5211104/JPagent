import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight, Database, GitBranch, Edit3, Download, Hash, User, Clock } from 'lucide-react'
import { getReport } from '@/services/api'
import { reportChapters, reportMetrics, evidenceList } from '@/data/mockData'

export default function Report() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const taskId = searchParams.get('taskId') || ''

  const [selectedChapter, setSelectedChapter] = useState('1')
  const [showDecisionReview, setShowDecisionReview] = useState(false)
  const [showKnowledgeGraph, setShowKnowledgeGraph] = useState(false)
  const [reportData, setReportData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!taskId || taskId === 'demo') {
      setLoading(false)
      return
    }

    getReport(taskId).then(res => {
      if (res.success && res.data) setReportData(res.data)
      setLoading(false)
    })
  }, [taskId])

  // Use API data if available, fallback to mock
  const chapters = reportData?.chapters?.length ? reportData.chapters : reportChapters
  const metrics = reportData?.metrics || reportMetrics
  const coreConclusions = reportData?.coreConclusions || [
    { id: 1, title: '市场格局判断', content: 'AI 代码助手市场呈现"一超多强"格局，Cursor 凭借其原生 AI 定位和优秀的交互体验占据领先地位...' },
    { id: 2, title: '竞争态势分析', content: 'GitHub Copilot 依托 GitHub 生态优势，企业市场份额稳固；Windsurf 以轻量化和速度见长...' },
    { id: 3, title: '关键洞察', content: '代码补全已成为标配，差异化竞争转向代码理解、重构能力和开发者体验...' },
  ]
  const evidence = reportData?.evidence || evidenceList
  const reportTitle = reportData?.title || '竞品分析报告'
  const reportDate = reportData?.task?.date || reportData?.createdAt || '2026-07-17'

  const exportReport = () => {
    const text = `# ${reportTitle}\n\n## 核心结论\n${coreConclusions.map((c: any, i: number) => `${i + 1}. ${c.title}\n${c.content}`).join('\n\n')}\n\n## 证据来源\n${evidence.map((e: any) => `- [${e.source}] ${e.title}`).join('\n')}`
    const blob = new Blob([text], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `${reportTitle}.md`; a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3 animate-pulse">
            <div className="w-2 h-2 rounded-full bg-green-500" />
          </div>
          <p className="text-gray-500">加载报告中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="flex">
        {/* Left: Chapters sidebar */}
        <div className="w-64 border-r border-gray-100 p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <button onClick={() => navigate('/')} className="p-1 hover:bg-gray-100 rounded">
              <ChevronRight className="w-4 h-4 rotate-180 text-gray-500" />
            </button>
            <div className="text-xs text-gray-500">报告目录</div>
          </div>

          <div className="mb-4">
            <div className="text-xs text-gray-500 mb-2">阅读进度</div>
            <div className="w-full h-1.5 bg-gray-200 rounded-full">
              <div className="w-0 h-full bg-green-500 rounded-full" />
            </div>
            <div className="text-xs text-gray-400 mt-1 text-right">0%</div>
          </div>

          <div className="flex-1 overflow-auto space-y-1">
            {chapters.map((chapter: any) => (
              <button
                key={chapter.id}
                onClick={() => setSelectedChapter(chapter.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                  selectedChapter === chapter.id
                    ? 'bg-green-50 text-green-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {chapter.title}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowKnowledgeGraph(true)}
            className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-green-50 text-green-700 rounded-xl hover:bg-green-100 transition-colors"
          >
            <Database className="w-4 h-4" />
            <span className="text-sm font-medium">知识图谱</span>
          </button>
        </div>

        {/* Center: Report content */}
        <div className="flex-1 p-8 overflow-auto">
          {/* Report Header */}
          <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-2xl p-8 text-white mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-semibold mb-2">{reportTitle}</h1>
                <div className="flex items-center gap-4 text-sm text-green-100">
                  <span>基于 {metrics.evidenceCount} 条联网证据 · {metrics.independentSources} 个独立来源 · 7 位专家协作生成</span>
                  <span>{reportDate}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
                  <Database className="w-4 h-4" /><span className="text-sm">知识库</span>
                </button>
                <button onClick={() => setShowDecisionReview(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
                  <GitBranch className="w-4 h-4" /><span className="text-sm">决策链路</span>
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
                  <Edit3 className="w-4 h-4" /><span className="text-sm">编辑</span>
                </button>
                <button onClick={exportReport}
                  className="flex items-center gap-2 px-4 py-2 bg-white text-green-600 rounded-lg hover:bg-green-50 transition-colors">
                  <Download className="w-4 h-4" /><span className="text-sm">导出</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-6 mt-6">
              {[
                { value: typeof metrics.coreConclusions === 'number' ? metrics.coreConclusions : 8, label: '条核心结论' },
                { value: metrics.evidenceCount, label: '条联网证据' },
                { value: metrics.independentSources, label: '个独立信源' },
                { value: metrics.highCredibilityRatio || '50%', label: '高置信占比' },
              ].map((stat, i) => (
                <div key={i}>
                  <div className="text-3xl font-bold">{stat.value}</div>
                  <div className="text-sm text-green-100 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Metrics Cards */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            {[
              { value: metrics.efficiencyImprovement || '45x', label: '效率提升', sub: 'vs 人工调研', color: 'bg-green-100 text-green-600' },
              { value: metrics.informationDensity || '9x', label: '信息覆盖度', sub: '多平台多维度', color: 'bg-blue-100 text-blue-600' },
              { value: metrics.structuralConsistency || '100%', label: '结构一致性', sub: '证据-结论对齐', color: 'bg-purple-100 text-purple-600' },
              { value: metrics.factAccuracy || '50%', label: '事实准确率', sub: '交叉验证通过', color: 'bg-orange-100 text-orange-600' },
            ].map((card, i) => (
              <div key={i} className="card">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.color}`}><Hash className="w-5 h-5" /></div>
                  <div>
                    <div className="text-2xl font-bold text-gray-800">{card.value}</div>
                    <div className="text-xs text-gray-500">{card.label}</div>
                  </div>
                </div>
                <p className="text-xs text-gray-500">{card.sub}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between mb-4 text-xs text-gray-500">
            <div className="flex items-center gap-4">
              <span>维度覆盖率 {metrics.dimensionCoverage || '100%'}</span>
              <span>品牌覆盖率 {metrics.brandCoverage || '100%'}</span>
            </div>
            <span>Token 消耗 {metrics.tokenConsumption?.toLocaleString() || 'N/A'}</span>
          </div>

          {/* Quality Review Card */}
          <div className="card mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-800">质检审核 · 质检官终审意见</h3>
              <span className="px-2 py-1 bg-amber-100 text-amber-600 text-xs rounded">已完成</span>
            </div>
            <div className="space-y-3">
              {[
                { label: '证据充分性', value: reportData?.metrics?.evidenceSufficiency || 65 },
                { label: '结论置信度', value: reportData?.metrics?.conclusionConfidence || 75 },
                { label: '结构一致性', value: reportData?.metrics?.structuralConsistency || 92 },
              ].map((item, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                    <span>{item.label}</span><span>{item.value}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full">
                    <div className="h-full rounded-full transition-all" style={{width: `${item.value}%`, backgroundColor: item.value >= 80 ? '#22c55e' : item.value >= 60 ? '#f59e0b' : '#ef4444'}} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Core Conclusions */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-4">核心结论</h3>
              <div className="space-y-4">
                {coreConclusions.map((c: any, i: number) => (
                  <div key={c.id || i} className="p-4 bg-gray-50 rounded-xl">
                    <h4 className="font-medium text-gray-800 mb-2">{i + 1}. {c.title}</h4>
                    <p className="text-sm text-gray-600">{c.content || c.description}</p>
                    {c.confidence && (
                      <span className={`mt-2 inline-block text-xs px-2 py-0.5 rounded ${
                        c.confidence === 'high' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'
                      }`}>置信度: {c.confidence === 'high' ? '高' : '中'}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Evidence Sources */}
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-500">证据来源 ({evidence.length})</h3>
              </div>
              <div className="space-y-3 max-h-[500px] overflow-auto">
                {evidence.slice(0, 10).map((e: any, i: number) => (
                  <div key={e.id || i} className="p-3 bg-white rounded-lg border border-gray-100">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        e.source === '官方' || e.source === 'official' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                      }`}>{e.source}</span>
                      <span className="text-xs text-gray-400">#{e.id || i + 1}</span>
                      <span className="text-xs text-gray-400">{e.timeRange}</span>
                      <div className="flex-1" />
                      <span className="text-xs text-gray-500">可信度 {e.credibility}</span>
                    </div>
                    <h4 className="text-sm font-medium text-gray-800 line-clamp-1">{e.title}</h4>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{e.snippet}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Decision Review Modal */}
      {showDecisionReview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-[600px] max-h-[80vh] overflow-hidden animate-fade-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800">决策回顾</h2>
              <button onClick={() => setShowDecisionReview(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <ChevronRight className="w-5 h-5 rotate-90 text-gray-500" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <div className="space-y-6">
                {[
                  { phase: '需求分析阶段', color: 'green', items: [{ agent: '程哲', text: '识别用户需求，确定调研领域和竞品范围' }] },
                  { phase: '调研执行阶段', color: 'amber', items: [
                    { agent: '程哲', text: '调用博查搜索采集竞品公开信息' },
                    { agent: '沈砚', text: '评估证据充分性，识别信息缺口' },
                  ]},
                  { phase: '分析撰写阶段', color: 'blue', items: [
                    { agent: '林墨', text: '交叉验证证据，提取核心结论' },
                    { agent: '苏婉', text: '结构化输出报告内容' },
                  ]},
                  { phase: '质检交付阶段', color: 'purple', items: [{ agent: '陈默', text: '逐维度审核，确保结论可追溯' }]},
                ].map((phase) => (
                  <div key={phase.phase}>
                    <h3 className={`text-sm font-medium text-${phase.color}-600 mb-3`}>{phase.phase}</h3>
                    {phase.items.map((item, i) => (
                      <div key={i} className="flex items-start gap-3 ml-2 mb-2">
                        <div className={`w-8 h-8 rounded-full bg-${phase.color}-100 flex items-center justify-center flex-shrink-0`}>
                          <Clock className={`w-4 h-4 text-${phase.color}-600`} />
                        </div>
                        <div>
                          <p className="text-sm text-gray-700">{item.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Knowledge Graph Modal */}
      {showKnowledgeGraph && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-[800px] max-h-[80vh] overflow-hidden animate-fade-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800">知识图谱</h2>
              <button onClick={() => setShowKnowledgeGraph(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <ChevronRight className="w-5 h-5 rotate-90 text-gray-500" />
              </button>
            </div>
            <div className="p-8">
              <div className="aspect-video bg-gray-50 rounded-xl flex items-center justify-center">
                <div className="text-center">
                  <Database className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">竞品关系知识图谱</p>
                  <p className="text-sm text-gray-400 mt-1">展示竞品之间的竞争、合作与技术关联</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
