import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight, User, ExternalLink, Search, FileText, Brain, Loader2, CheckCircle2 } from 'lucide-react'
import { agentList, taskPipeline } from '@/data/mockData'

interface EvidenceItem { competitor: string; dimension: string; title: string; snippet: string; url: string; source: string; credibility: number; timeRange: string }
interface LogEntry { id: string; agent_name: string; agent_role: string; action_type: string; content: string; tokens_used: number; search_calls: number; duration_ms: number; created_at: string }

export default function TaskWorkspace() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const query = searchParams.get('query') || ''
  const mode = searchParams.get('mode') || 'expert'
  const model = searchParams.get('model') || 'glm-4-flash'

  const [logs, setLogs] = useState<LogEntry[]>([])
  const [evidence, setEvidence] = useState<EvidenceItem[]>([])
  const [totalTokens, setTotalTokens] = useState(0)
  const [totalSearches, setTotalSearches] = useState(0)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('starting') // starting | running | completed | failed
  const [taskId, setTaskId] = useState('')
  const [showComplete, setShowComplete] = useState(false)
  type StepStatus = 'pending' | 'in_progress' | 'completed'
  const [pipelineSteps, setPipelineSteps] = useState<{ id: string; name: string; status: StepStatus; agent: string }[]>([
    { id: '1', name: '需求分析', status: 'pending' as StepStatus, agent: '程哲' },
    { id: '2', name: '检索取证', status: 'pending' as StepStatus, agent: '沈砚' },
    { id: '3', name: '策略分析', status: 'pending' as StepStatus, agent: '林墨' },
    { id: '4', name: '报告撰写', status: 'pending' as StepStatus, agent: '苏婉' },
  ])
  const [debugInfo, setDebugInfo] = useState('正在启动...')
  const startedRef = useRef(false)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true

    const clarifyData = sessionStorage.getItem('verdia_clarify_data')
    const params = clarifyData ? JSON.parse(clarifyData) : {
      query, mode, model, selectedCompetitors: [], selectedDimensions: [],
      perspective: 'pm', targetMarket: '全球', targetUserGroup: '不限', timeOption: '不限时间',
    }

    // 加载自定义 Prompt（从 localStorage 读取）
    try {
      const saved = localStorage.getItem('verdia_expert_prompts')
      if (saved) (params as any).customPrompts = JSON.parse(saved)
    } catch {}

    console.log('[TaskWorkspace] 启动调研:', { query, mode, model })
    setDebugInfo(`发送请求: ${query}`)

    fetch('/api/research/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    })
    .then(async rawRes => {
      const text = await rawRes.text()
      console.log('[TaskWorkspace] API 响应:', rawRes.status, text.slice(0, 200))
      setDebugInfo(`API 响应: ${rawRes.status} — ${text.slice(0, 80)}`)

      let data: any
      try { data = JSON.parse(text) } catch {
        console.error('[TaskWorkspace] 响应解析失败')
        setDebugInfo('响应不是 JSON: ' + text.slice(0, 200))
        setStatus('failed')
        setLogs([{ id: 'e1', agent_name: '系统', agent_role: '错误', action_type: '解析失败', content: text.slice(0, 500), tokens_used: 0, search_calls: 0, duration_ms: 0, created_at: new Date().toISOString() }])
        return
      }

      if (!data.success || !data.taskId) {
        console.error('[TaskWorkspace] API 返回失败:', data)
        setDebugInfo('API 失败: ' + (data.error || '未知错误'))
        setStatus('failed')
        setLogs([{ id: 'e2', agent_name: '系统', agent_role: '错误', action_type: 'API失败', content: data.error || JSON.stringify(data), tokens_used: 0, search_calls: 0, duration_ms: 0, created_at: new Date().toISOString() }])
        return
      }

      const tid = data.taskId
      console.log('[TaskWorkspace] 任务已创建:', tid)
      setTaskId(tid)
      setDebugInfo(`任务 ${tid.slice(0,8)} 已启动，开始轮询...`)
      setStatus('running')

      // Simple polling every 2 seconds
      const steps = ['需求分析', '检索取证', '策略分析', '报告撰写']
      pollRef.current = setInterval(async () => {
        try {
          const r = await fetch(`/api/research/${tid}`)
          const d = await r.json()
          console.log('[Poll] status:', d.data?.task?.status, 'logs:', d.data?.logs?.length, 'evidence:', d.data?.evidence?.length)

          if (!d.success || !d.data) return

          const newLogs: LogEntry[] = d.data.logs || []
          const newEvidence: EvidenceItem[] = d.data.evidence || []
          const task = d.data.task

          if (newLogs.length > 0) {
            setLogs(newLogs)
            setTotalTokens(newLogs.reduce((s: number, l: LogEntry) => s + (l.tokens_used || 0), 0))
            setTotalSearches(newLogs.reduce((s: number, l: LogEntry) => s + (l.search_calls || 0), 0))

            // Pipeline steps
            newLogs.forEach((l: LogEntry) => {
              const role = l.agent_role || ''
              const si = steps.findIndex(s => role.includes(s))
              if (si >= 0) {
                setPipelineSteps(prev => {
                  const n = [...prev]
                  n[si] = { ...n[si], status: 'in_progress' as const }
                  for (let i = 0; i < si; i++) n[i] = { ...n[i], status: 'completed' as const }
                  return n
                })
              }
            })
          }

          if (newEvidence.length > 0) setEvidence(newEvidence)
          if (task?.progress) setProgress(task.progress)

          if (task?.status === 'completed') {
            console.log('[TaskWorkspace] ✅ 调研完成!')
            setStatus('completed')
            setProgress(100)
            setPipelineSteps(prev => prev.map(s => ({ ...s, status: 'completed' as const })))
            setShowComplete(true)
            if (pollRef.current) clearInterval(pollRef.current)
          } else if (task?.status === 'failed') {
            setStatus('failed')
            setDebugInfo('任务执行失败')
            if (pollRef.current) clearInterval(pollRef.current)
          }
        } catch (e: any) {
          console.error('[Poll] 错误:', e.message)
        }
      }, 2000)
    })
    .catch((e: any) => {
      console.error('[TaskWorkspace] 网络错误:', e.message)
      setDebugInfo('网络错误: ' + e.message)
      setStatus('failed')
      setLogs([{ id: 'e3', agent_name: '系统', agent_role: '错误', action_type: '网络错误', content: e.message || '无法连接后端', tokens_used: 0, search_calls: 0, duration_ms: 0, created_at: new Date().toISOString() }])
    })

    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [])

  const getStepDot = (s: StepStatus) => {
    switch (s) {
      case 'completed': return <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
      case 'in_progress': return <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
      default: return <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
    }
  }

  const handleGoToReport = () => navigate(`/report?taskId=${taskId}`)

  return (
    <div className="min-h-screen bg-white">
      <div className="h-1 bg-gray-200">
        <div className="h-full bg-green-500 transition-all duration-700 ease-out" style={{ width: `${progress}%` }} />
      </div>

      <div className="flex h-[calc(100vh-4px)]">
        {/* Left Sidebar */}
        <div className="w-56 border-r border-gray-100 p-4 flex flex-col shrink-0">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 mb-4 p-1 hover:bg-gray-100 rounded">
            <ChevronRight className="w-4 h-4 rotate-180 text-gray-500" />
            <span className="text-xs font-medium text-gray-500">任务流水线</span>
          </button>

          <div className="flex-1 space-y-3">
            {pipelineSteps.map((step, i) => (
              <div key={step.id} className="relative">
                {i < pipelineSteps.length - 1 && (
                  <div className={`absolute left-[11px] top-5 w-0.5 h-8 ${step.status === 'completed' ? 'bg-green-500' : 'bg-gray-200'} transition-colors`} />
                )}
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium shrink-0 ${
                    step.status === 'completed' ? 'bg-green-100 text-green-600' :
                    step.status === 'in_progress' ? 'bg-green-600 text-white animate-pulse' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {step.status === 'completed' ? '✓' : i + 1}
                  </div>
                  <div className="min-w-0">
                    <div className={`text-sm ${step.status === 'completed' ? 'text-gray-400' : step.status === 'in_progress' ? 'text-gray-800 font-medium' : 'text-gray-500'}`}>{step.name}</div>
                    <div className="text-xs text-gray-400">{step.agent}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-gray-100 mt-3">
            <h3 className="text-xs font-medium text-gray-500 mb-2">专家 ({agentList.length})</h3>
            <div className="space-y-1.5">
              {agentList.map(a => (
                <div key={a.id} className="flex items-center gap-2 px-2 py-1.5 rounded-lg">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-medium shrink-0" style={{ backgroundColor: a.color }}>
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[11px] text-gray-700">{a.name}<span className="text-gray-400 ml-1 text-[10px]">{a.role}</span></span>
                </div>
              ))}
            </div>
          </div>

          {/* Debug info */}
          <div className="mt-3 pt-3 border-t border-gray-100">
            <p className="text-[10px] text-gray-400 leading-relaxed break-all">{debugInfo}</p>
            {taskId && <p className="text-[10px] text-green-600 mt-1 font-mono">ID: {taskId.slice(0,8)}</p>}
          </div>
        </div>

        {/* Center */}
        <div className="flex-1 p-6 overflow-auto min-w-0">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <h3 className="text-sm font-medium text-gray-500">
              {status === 'failed' ? '任务失败' : status === 'completed' ? '调研完成' : 'Agent 团队正在协作...'}
            </h3>
            <div className="ml-auto flex items-center gap-3 text-xs text-gray-400">
              <span className="flex items-center gap-1"><Brain className="w-3 h-3" />{totalTokens.toLocaleString()} tok</span>
              <span className="flex items-center gap-1"><FileText className="w-3 h-3" />{logs.length} 条日志</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-3 mb-4">
            {[
              { v: totalSearches, l: '搜索次数', c: 'amber' },
              { v: evidence.length, l: '证据条数', c: 'blue' },
              { v: totalTokens.toLocaleString(), l: 'Token 消耗', c: 'green' },
              { v: `${progress}%`, l: '进度', c: 'purple' },
            ].map((s, i) => (
              <div key={i} className="bg-gray-50 rounded-xl p-3 border border-gray-200">
                <div className="text-lg font-bold text-gray-800">{s.v}</div>
                <div className="text-[10px] text-gray-500 font-medium">{s.l}</div>
              </div>
            ))}
          </div>

          {/* Logs */}
          <div className="space-y-2">
            {logs.length === 0 && status === 'starting' ? (
              <div className="text-center py-16">
                <Loader2 className="w-8 h-8 text-green-500 animate-spin mx-auto mb-3" />
                <p className="text-sm text-gray-500">正在发送请求...</p>
              </div>
            ) : logs.length === 0 ? (
              <div className="text-center py-16">
                <Loader2 className="w-8 h-8 text-green-500 animate-spin mx-auto mb-3" />
                <p className="text-sm text-gray-500">Agent 团队准备中...</p>
                <p className="text-xs text-gray-400 mt-1">{debugInfo}</p>
              </div>
            ) : (
              logs.map((log, i) => {
                const agent = agentList.find(a => a.name === log.agent_name)
                const roleColors: Record<string, string> = {
                  '需求分析': 'bg-green-100 text-green-600', '检索取证': 'bg-amber-100 text-amber-600',
                  '策略分析': 'bg-blue-100 text-blue-600', '报告撰写': 'bg-purple-100 text-purple-600',
                  '错误': 'bg-red-100 text-red-600',
                }
                return (
                  <div key={log.id || i} className={`flex items-start gap-3 p-3 rounded-lg ${i === logs.length - 1 ? 'bg-green-50 border border-green-100' : 'bg-gray-50'}`}>
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-medium shrink-0" style={{ backgroundColor: agent?.color || '#ef4444' }}>
                      <User className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <span className="text-xs font-medium text-gray-800">{log.agent_name}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${roleColors[log.agent_role] || 'bg-gray-100 text-gray-500'}`}>{log.agent_role}</span>
                        {log.tokens_used > 0 && <span className="text-[10px] text-gray-400">{log.tokens_used.toLocaleString()} tok</span>}
                      </div>
                      <p className="text-xs text-gray-600 whitespace-pre-wrap">{log.content}</p>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Right: 证据池 */}
        <div className="w-80 border-l border-gray-100 flex flex-col shrink-0">
          <div className="p-4 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-green-600" />
              <h3 className="text-sm font-bold text-gray-800">证据池</h3>
              <span className="ml-auto text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full font-medium">{evidence.length} 条</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {evidence.length === 0 ? (
              <div className="text-center py-12">
                <Search className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-xs text-gray-400">等待检索结果...</p>
              </div>
            ) : (
              evidence.map((e, i) => (
                <a key={i} href={e.url} target="_blank" rel="noopener noreferrer"
                  className="block p-3 bg-gray-50 rounded-xl hover:bg-green-50 hover:border-green-100 border border-transparent transition-all group"
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="text-xs font-medium text-gray-800 line-clamp-2 group-hover:text-green-700">{e.title}</span>
                    <ExternalLink className="w-3 h-3 text-gray-300 group-hover:text-green-500 shrink-0 mt-0.5" />
                  </div>
                  <p className="text-[11px] text-gray-500 line-clamp-2 mb-2">{e.snippet}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${e.credibility >= 60 ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-500'}`}>信度 {e.credibility}</span>
                    <span className="text-[10px] text-gray-400">{e.source}</span>
                    <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-medium">{e.competitor}</span>
                  </div>
                </a>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Completion Modal */}
      {showComplete && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center animate-fade-in">
          <div className="bg-white rounded-2xl p-8 shadow-2xl border border-green-100 max-w-sm w-full text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="font-semibold text-gray-800 text-lg mb-2">撰写完毕 ✅</h2>
            <p className="text-sm text-gray-500 mb-6">
              竞品分析报告已生成<br />
              <span className="text-green-600 font-medium">{evidence.length} 条证据</span> · <span className="text-blue-600 font-medium">{totalTokens.toLocaleString()} tokens</span>
            </p>
            <button onClick={handleGoToReport}
              className="w-full bg-green-600 text-white font-bold text-sm py-3 rounded-xl hover:bg-green-700 transition-all shadow-lg">
              查看竞品分析报告 →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
