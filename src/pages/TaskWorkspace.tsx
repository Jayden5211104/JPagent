import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight, X, User, ChevronDown } from 'lucide-react'
import { agentList, taskPipeline } from '@/data/mockData'
import { subscribeToTask, startResearch } from '@/services/api'

interface LogEntry {
  id: string;
  agent_name: string;
  agent_role: string;
  action_type: string;
  content: string;
  tokens_used: number;
  search_calls: number;
  duration_ms: number;
  created_at: string;
}

const mockThoughts = [
  { agent: '程哲', role: '发现', content: '正在分析调研需求，识别关键领域和候选竞品...', time: '刚刚' },
  { agent: '沈砚', role: '执行', content: '开始编排检索计划，分配搜索任务...', time: '10秒前' },
  { agent: '程哲', role: '发现', content: '调用博查搜索采集竞品公开信息...', time: '8秒前' },
  { agent: '程哲', role: '发现', content: '已完成第一批竞品证据采集，正在整理数据结构...', time: '6秒前' },
  { agent: '沈砚', role: '执行', content: '评估证据充分性，识别信息缺口，安排补充搜索...', time: '4秒前' },
  { agent: '林墨', role: '分析', content: '开始交叉分析证据，提取竞争格局洞察...', time: '2秒前' },
  { agent: '林墨', role: '分析', content: '正在应用 SWOT 和波特五力分析框架...', time: '刚刚' },
]

export default function TaskWorkspace() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const query = searchParams.get('query') || ''
  const mode = searchParams.get('mode') || 'expert'

  const [logs, setLogs] = useState<LogEntry[]>([])
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('running')
  const [taskId, setTaskId] = useState('')
  const [showLogs, setShowLogs] = useState(true)
  const [activeLogIndex, setActiveLogIndex] = useState(0)
  const [usingMock, setUsingMock] = useState(false)
  const startedRef = useRef(false)

  // 启动调研
  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true

    async function init() {
      // 从 sessionStorage 获取 Clarify 页面提交的数据
      const clarifyData = sessionStorage.getItem('verdia_clarify_data')
      const params = clarifyData ? JSON.parse(clarifyData) : {
        query,
        mode,
        selectedCompetitors: [],
        selectedDimensions: [],
        perspective: 'general',
        targetMarket: '全球',
        targetUserGroup: '不限',
        timeOption: '优先最新（近一月）',
      }

      const res = await startResearch(params)
      if (res.success && res.data?.taskId) {
        setTaskId(res.data.taskId)
        // SSE 订阅实时日志
        const allLogs: LogEntry[] = []
        subscribeToTask(
          res.data.taskId,
          (log) => {
            allLogs.push(log)
            setLogs([...allLogs])
            setActiveLogIndex(allLogs.length - 1)
            setProgress(prev => Math.min(prev + 12, 90))
          },
          (finalStatus) => {
            setStatus(finalStatus)
            setProgress(100)
            if (finalStatus === 'completed') {
              setTimeout(() => navigate(`/report?taskId=${res.data!.taskId}`), 1500)
            }
          }
        )
      } else {
        // API 不可用时使用 mock 演示
        setUsingMock(true)
      }
    }

    init()
  }, [])

  // 当 taskId 可用时启动 SSE
  // Mock 模式下的演示动画
  useEffect(() => {
    if (!usingMock) return

    let idx = 0
    const interval = setInterval(() => {
      if (idx < mockThoughts.length) {
        setLogs(prev => [...prev, {
          id: `mock-${idx}`,
          agent_name: mockThoughts[idx].agent,
          agent_role: mockThoughts[idx].role,
          action_type: mockThoughts[idx].role === '发现' ? '证据采集' : mockThoughts[idx].role === '执行' ? '证据评估' : '交叉分析',
          content: mockThoughts[idx].content,
          tokens_used: 0,
          search_calls: mockThoughts[idx].role === '发现' ? 1 : 0,
          duration_ms: 1200,
          created_at: mockThoughts[idx].time,
        }])
        setActiveLogIndex(idx)
        idx++
        setProgress(prev => Math.min(prev + 12, 85))
      } else {
        setProgress(100)
        // 模拟完成后跳转
        setTimeout(() => navigate(`/report?taskId=demo`), 2000)
        clearInterval(interval)
      }
    }, 1500)

    return () => clearInterval(interval)
  }, [usingMock])

  const getStatusIcon = (taskStatus: string) => {
    switch (taskStatus) {
      case 'completed': return <div className="w-2 h-2 rounded-full bg-green-500" />
      case 'in_progress': return <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
      default: return <div className="w-2 h-2 rounded-full bg-gray-300" />
    }
  }

  const getStatusLine = (taskStatus: string) => {
    switch (taskStatus) {
      case 'completed': return 'bg-green-500'
      case 'in_progress': return 'bg-green-500'
      default: return 'bg-gray-200'
    }
  }

  // 动态流水线状态
  const pipelineSteps = [
    { id: '1', name: '需求理解', status: progress >= 10 ? 'completed' : 'in_progress', agent: '程哲' },
    { id: '2', name: '策划分析', status: progress >= 20 ? 'completed' : progress >= 10 ? 'in_progress' : 'pending', agent: '周扬' },
    { id: '3', name: '证据采集', status: progress >= 40 ? 'completed' : progress >= 20 ? 'in_progress' : 'pending', agent: '程哲' },
    { id: '4', name: '证据评估', status: progress >= 55 ? 'completed' : progress >= 40 ? 'in_progress' : 'pending', agent: '沈砚' },
    { id: '5', name: '交叉分析', status: progress >= 70 ? 'completed' : progress >= 55 ? 'in_progress' : 'pending', agent: '林墨' },
    { id: '6', name: '报告撰写', status: progress >= 85 ? 'completed' : progress >= 70 ? 'in_progress' : 'pending', agent: '苏婉' },
    { id: '7', name: '质检审核', status: progress >= 95 ? 'completed' : progress >= 85 ? 'in_progress' : 'pending', agent: '陈默' },
    { id: '8', name: '汇总签发', status: progress >= 100 ? 'completed' : progress >= 95 ? 'in_progress' : 'pending', agent: '吴磊' },
  ]

  return (
    <div className="min-h-screen bg-white">
      <div className="h-1 bg-gray-200">
        <div
          className="h-full bg-green-500 transition-all duration-1000 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex h-[calc(100vh-4px)]">
        {/* Left Sidebar: Pipeline + Experts */}
        <div className="w-64 border-r border-gray-100 p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <button onClick={() => navigate('/')} className="p-1 hover:bg-gray-100 rounded">
              <ChevronRight className="w-4 h-4 rotate-180 text-gray-500" />
            </button>
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center shrink-0">
                <span className="text-green-600 font-medium text-sm">V</span>
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-gray-800 truncate">{query.slice(0, 20)}</div>
                <div className="text-xs text-gray-500">{taskId ? `t_${taskId.slice(0, 8)}` : '任务已启动'}</div>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-auto">
            <h3 className="text-xs font-medium text-gray-500 mb-3">任务流水线</h3>
            <div className="space-y-3">
              {pipelineSteps.map((step, index) => (
                <div key={step.id} className="relative">
                  {index < pipelineSteps.length - 1 && (
                    <div className={`absolute left-[11px] top-5 w-0.5 h-7 ${getStatusLine(step.status)} transition-colors`} />
                  )}
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium transition-colors ${
                      step.status === 'completed' ? 'bg-green-100 text-green-600' :
                      step.status === 'in_progress' ? 'bg-green-600 text-white animate-pulse' :
                      'bg-gray-100 text-gray-400'
                    }`}>
                      {step.status === 'completed' ? '✓' : index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm ${
                        step.status === 'completed' ? 'text-gray-400 line-through' :
                        step.status === 'in_progress' ? 'text-gray-800 font-medium' : 'text-gray-500'
                      }`}>
                        {step.name}
                      </div>
                      <div className="text-xs text-gray-400">{step.agent}</div>
                    </div>
                    {getStatusIcon(step.status)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100">
            <h3 className="text-xs font-medium text-gray-500 mb-3">专家队 ({agentList.length})</h3>
            <div className="flex flex-wrap gap-1.5">
              {agentList.map((agent) => (
                <div key={agent.id} className="flex items-center gap-1.5 px-2 py-1.5 bg-gray-50 rounded-lg"
                  title={`${agent.name} - ${agent.role}`}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-medium"
                    style={{ backgroundColor: agent.color }}>
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[10px] text-gray-600">{agent.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center: Real-time Agent Thoughts */}
        <div className="flex-1 p-6 overflow-auto">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <h3 className="text-sm font-medium text-gray-500">
              {status === 'running' ? 'Agent 团队正在协作...' : status === 'completed' ? '调研完成' : '任务状态异常'}
            </h3>
          </div>

          <div className="space-y-3">
            {logs.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3 animate-pulse">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                </div>
                <p className="text-sm text-gray-500">正在初始化 Agent 团队...</p>
              </div>
            ) : (
              logs.map((log, index) => (
                <div key={log.id || index} className={`flex items-start gap-3 p-3 rounded-lg transition-colors animate-fade-in ${
                  index === activeLogIndex ? 'bg-green-50 border border-green-100' : 'bg-gray-50'
                }`}>
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0"
                    style={{ backgroundColor: agentList.find(a => a.name === log.agent_name)?.color || '#22c55e' }}
                  >
                    <User className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-gray-800">{log.agent_name}</span>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        log.agent_role === '发现' ? 'bg-green-100 text-green-600' :
                        log.agent_role === '执行' ? 'bg-amber-100 text-amber-600' :
                        log.agent_role === '分析' ? 'bg-blue-100 text-blue-600' :
                        log.agent_role === '撰写' ? 'bg-purple-100 text-purple-600' :
                        log.agent_role === '质检' ? 'bg-red-100 text-red-600' :
                        'bg-cyan-100 text-cyan-600'
                      }`}>{log.agent_role}</span>
                      {log.tokens_used > 0 && (
                        <span className="text-xs text-gray-400">{log.tokens_used.toLocaleString()} tokens</span>
                      )}
                      {log.search_calls > 0 && (
                        <span className="text-xs text-gray-400">{log.search_calls} 次搜索</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{log.content}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(log.created_at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Evidence panel placeholder */}
        <div className="w-80 border-l border-gray-100 p-4">
          <h3 className="text-sm font-medium text-gray-500 mb-4">证据库</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>采集进度</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-1.5 bg-gray-200 rounded-full">
              <div className="h-full bg-green-500 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <div className="mt-6 text-center py-8">
            <p className="text-xs text-gray-400">证据将在 Agent 工作完成后</p>
            <p className="text-xs text-gray-400">出现在报告中</p>
          </div>
        </div>
      </div>

      {/* Agent Decision Logs Panel */}
      {showLogs && (
        <div className="fixed right-4 top-16 w-96 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
          <div className="flex items-center justify-between px-4 py-3 bg-green-600 text-white">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-sm font-medium">Agent 决策日志</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs bg-green-500 px-2 py-1 rounded">{logs.length} 步</span>
              <button onClick={() => setShowLogs(false)} className="p-1 hover:bg-green-500 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {logs.map((log, index) => (
              <div key={log.id || index} className={`px-4 py-3 border-b border-gray-100 hover:bg-gray-50 ${
                index === logs.length - 1 ? 'bg-green-50/50' : ''
              }`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium text-green-600">#{index + 1}</span>
                  <span className="text-xs text-gray-500">{log.agent_name}·{log.agent_role}</span>
                </div>
                <p className="text-sm text-gray-700 line-clamp-2">{log.content}</p>
              </div>
            ))}
            {logs.length === 0 && (
              <div className="px-4 py-8 text-center text-sm text-gray-400">等待 Agent 开始工作...</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
