import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight, GitBranch, Download, Hash, Clock, Loader2 } from 'lucide-react'
import { getReport } from '@/services/api'
import { reportChapters, reportMetrics, evidenceList } from '@/data/mockData'

export default function Report() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const taskId = searchParams.get('taskId') || ''

  const [selectedChapter, setSelectedChapter] = useState('1')
  const [reportData, setReportData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const isDemo = !taskId || taskId === 'demo'

  useEffect(() => {
    if (isDemo) {
      setReportData({
        title: '竞品分析报告（演示版）',
        chapters: reportChapters,
        metrics: reportMetrics,
        coreConclusions: [
          { id: 1, title: 'AI 代码助手市场呈一超多强格局', content: 'Cursor 凭借原生 AI 定位和优秀交互体验占据领先地位，GitHub Copilot 依托生态优势紧随其后。' },
          { id: 2, title: '差异化竞争转向代码理解与重构', content: '基础代码补全已成标配，竞争焦点正转向深度代码理解、智能重构和全流程开发体验。' },
          { id: 3, title: '企业级功能成为增长新引擎', content: '安全合规、团队协作、私有化部署等企业级需求正塑造市场新格局。' },
        ],
        evidence: evidenceList,
        evidenceCount: 155,
        independentSources: 55,
        tokenConsumption: 139459,
        createdAt: new Date().toISOString(),
      })
      setLoading(false)
      return
    }

    getReport(taskId).then(res => {
      if (res.success && res.data) setReportData(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [taskId])

  const chapters = (reportData?.chapters?.length ? reportData.chapters : reportChapters) as any[]
  const metrics = reportData?.metrics || reportMetrics
  const coreConclusions = (reportData?.coreConclusions || []) as any[]
  const evidence = (reportData?.evidence || evidenceList) as any[]
  const reportTitle = reportData?.title || '竞品分析报告'
  const reportDate = reportData?.task?.date || reportData?.createdAt
    ? new Date(reportData.createdAt || reportData.task.date).toLocaleDateString('zh-CN')
    : new Date().toLocaleDateString('zh-CN')

  const exportReport = () => {
    const lines = [`# ${reportTitle}`, `日期: ${reportDate}`, '', '## 核心结论', '']
    coreConclusions.forEach((c: any, i: number) => {
      lines.push(`${i + 1}. ${c.title}`)
      if (c.content) lines.push(`   ${c.content}`)
      lines.push('')
    })
    lines.push('## 正文', '')
    chapters.forEach((ch: any) => {
      lines.push(`### ${ch.title}`)
      if (ch.body) lines.push(ch.body)
      lines.push('')
    })
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = `${reportTitle}.md`; a.click()
    URL.revokeObjectURL(a.href)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-green-500 animate-spin mx-auto mb-3" />
          <p className="text-gray-500">正在加载报告...</p>
        </div>
      </div>
    )
  }

  const activeChapter = chapters.find((c: any) => c.id === selectedChapter) || chapters[0]

  return (
    <div className="min-h-screen bg-white">
      <div className="flex">
        {/* Left: Chapters Sidebar */}
        <div className="w-64 border-r border-gray-100 flex flex-col h-screen sticky top-0">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 m-4 p-2 hover:bg-gray-100 rounded-lg">
            <ChevronRight className="w-4 h-4 rotate-180 text-gray-500" />
            <span className="text-xs text-gray-500">返回工作台</span>
          </button>

          <div className="mb-3 px-4">
            <div className="text-xs text-gray-500 mb-2">报告目录</div>
          </div>

          <div className="flex-1 overflow-auto px-2 space-y-1">
            {chapters.map((c: any) => (
              <button key={c.id} onClick={() => setSelectedChapter(c.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                  selectedChapter === c.id ? 'bg-green-50 text-green-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
                }`}>{c.title}</button>
            ))}
          </div>

          <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400">
            {metrics.evidenceCount || 0} 条证据 · {metrics.independentSources || 0} 个来源
          </div>
        </div>

        {/* Center: Report Body */}
        <div className="flex-1 p-8 overflow-auto max-w-3xl">
          {/* Header */}
          <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-2xl p-8 text-white mb-8">
            <h1 className="text-2xl font-semibold mb-2">{reportTitle}</h1>
            <div className="flex items-center gap-4 text-sm text-green-100">
              <span>{metrics.evidenceCount || 0} 条证据 · {metrics.independentSources || 0} 个来源 · 4 位专家</span>
              <span>{reportDate}</span>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <button onClick={exportReport} className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm">
                <Download className="w-4 h-4" /><span>导出 MD</span></button>
              {!isDemo && <span className="text-xs bg-green-500/30 px-2 py-1 rounded">✅ 真实 Web 检索数据</span>}
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            {[
              { v: coreConclusions.length || metrics.coreConclusions || '-', l: '核心结论', c: 'bg-green-100 text-green-600' },
              { v: metrics.evidenceCount || '-', l: '条证据', c: 'bg-blue-100 text-blue-600' },
              { v: metrics.independentSources || '-', l: '个信源', c: 'bg-purple-100 text-purple-600' },
              { v: metrics.highCredibilityRatio || '-', l: '高置信占比', c: 'bg-orange-100 text-orange-600' },
            ].map((s, i) => (
              <div key={i} className="card text-center">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-2 ${s.c}`}><Hash className="w-5 h-5" /></div>
                <div className="text-2xl font-bold text-gray-800">{s.v}</div>
                <div className="text-xs text-gray-500 mt-1">{s.l}</div>
              </div>
            ))}
          </div>

          {/* Selected Chapter Body */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
            <h2 className="font-display font-bold text-lg text-gray-800 mb-4 pb-2 border-b border-gray-100">
              {activeChapter?.title || '报告正文'}
            </h2>
            {activeChapter?.body ? (
              <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed">
                {activeChapter.body}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">此章节暂无内容</p>
            )}
          </div>

          {/* All chapters sequential view */}
          <div className="space-y-6">
            {chapters.map((c: any) => (
              c.body && (
                <div key={c.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <h3 className="font-semibold text-gray-800 mb-3">{c.title}</h3>
                  <div className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">{c.body}</div>
                </div>
              )
            ))}
          </div>

          {/* Core Conclusions */}
          {coreConclusions.length > 0 && (
            <div className="mt-8">
              <h2 className="font-bold text-gray-800 mb-4">核心结论</h2>
              <div className="space-y-3">
                {coreConclusions.map((c: any, i: number) => (
                  <div key={c.id || i} className="p-4 bg-green-50/50 rounded-xl border border-green-100">
                    <h3 className="font-medium text-gray-800 text-sm">{i + 1}. {c.title}</h3>
                    {c.content && <p className="text-xs text-gray-600 mt-1 leading-relaxed">{c.content}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Evidence List */}
          {evidence.length > 0 && (
            <div className="mt-8 mb-16">
              <h2 className="font-bold text-gray-800 mb-4">证据来源</h2>
              <div className="space-y-2">
                {evidence.slice(0, 20).map((e: any, i: number) => (
                  <div key={e.id || i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <span className={`text-xs px-2 py-0.5 rounded shrink-0 mt-0.5 ${e.source === '官方' || e.source === 'official' ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-600'}`}>
                      {e.source || 'web'}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-800 line-clamp-1">{e.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{e.snippet}</p>
                    </div>
                    <span className="text-xs text-gray-400 shrink-0 mt-0.5">信度 {e.credibility || '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
