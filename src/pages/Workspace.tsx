import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Send, Sparkles, Zap, Crown, Car, Target, Layers, TrendingUp, ChevronRight, RefreshCw, User, Loader2 } from 'lucide-react'
import { userData, researchModes, samplePrompts, agentList } from '@/data/mockData'
import { startResearch } from '@/services/api'

export default function Workspace() {
  const [inputValue, setInputValue] = useState('')
  const [selectedMode, setSelectedMode] = useState('expert')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = () => {
    if (inputValue.trim()) {
      navigate(`/clarify?query=${encodeURIComponent(inputValue)}&mode=${selectedMode}`)
    }
  }

  const handleSampleClick = (title: string) => {
    setInputValue(title)
  }

  const getModeIcon = (id: string) => {
    switch (id) {
      case 'quick': return Zap
      case 'deep': return Sparkles
      case 'expert': return Crown
      default: return Sparkles
    }
  }

  const getModeStyle = (id: string) => {
    if (id === selectedMode) {
      return 'bg-green-600 text-white shadow-md shadow-green-200'
    }
    return 'bg-gray-100 text-gray-600 hover:bg-gray-200'
  }

  const getSampleIcon = (icon: string) => {
    switch (icon) {
      case 'Car': return Car
      case 'Target': return Target
      case 'Layers': return Layers
      case 'TrendingUp': return TrendingUp
      default: return Target
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50/30 via-white to-green-50/20">
      <div className="px-8 pt-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">
              下午好，<span className="text-green-600">{userData.name}</span>
              <span className="inline-block ml-2 w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            </h2>
            <p className="text-gray-500 mt-1">你的 AI 竞品分析 Agent —— 48 位专家协作，无证据不立论</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-green-50 rounded-full">
            <span className="text-green-600 text-sm font-medium">新功能上线</span>
            <Sparkles className="w-4 h-4 text-green-500" />
          </div>
        </div>

        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && e.ctrlKey && handleSubmit()}
              placeholder="想分析哪个市场、公司或竞争策略？例如：分析 Notion / 飞书 / Obsidian 的产品与定价竞争格局"
              className="w-full h-24 resize-none border-none outline-none text-gray-700 placeholder-gray-400 text-base"
            />

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">调研模式</span>
                <div className="flex items-center gap-2 ml-2">
                  {researchModes.map((mode) => {
                    const Icon = getModeIcon(mode.id)
                    return (
                      <button
                        key={mode.id}
                        onClick={() => setSelectedMode(mode.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${getModeStyle(mode.id)}`}
                      >
                        <Icon className="w-4 h-4" />
                        {mode.name}
                      </button>
                    )
                  })}
                </div>
                <span className="text-xs text-gray-400 ml-2">
                  {researchModes.find(m => m.id === selectedMode)?.description}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button className="flex items-center gap-2 px-4 py-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                  <RefreshCw className="w-4 h-4" />
                  <span className="text-sm">切换模型</span>
                </button>
                <button className="flex items-center gap-2 px-4 py-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                  <RefreshCw className="w-4 h-4" />
                  <span className="text-sm">历史记录</span>
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!inputValue.trim()}
                  className="w-12 h-12 bg-green-600 text-white rounded-xl flex items-center justify-center hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-200"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="text-xs text-gray-400">48 位专家 · 真实联网 · 无证据不立论</div>
            </div>
          </div>

          <div className="mt-8">
            <h3 className="text-sm font-medium text-gray-500 mb-4">试试这些示例</h3>
            <div className="grid grid-cols-2 gap-4">
              {samplePrompts.map((sample, index) => {
                const Icon = getSampleIcon(sample.icon)
                return (
                  <button
                    key={index}
                    onClick={() => handleSampleClick(sample.title)}
                    className="card text-left hover:shadow-md hover:border-green-100 transition-all group"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center text-green-600 group-hover:bg-green-100 transition-colors">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800 group-hover:text-green-600 transition-colors">
                          {sample.title}
                        </h4>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                          {sample.description}
                        </p>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-500">专家团队</h3>
              <button className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700">
                查看全部 48 位
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <div className="flex items-center gap-3">
              {agentList.map((agent) => (
                <div
                  key={agent.id}
                  className="group relative"
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-medium cursor-pointer hover:scale-110 transition-transform"
                    style={{ backgroundColor: agent.color }}
                    title={`${agent.name} - ${agent.role}`}
                  >
                    <User className="w-5 h-5" />
                  </div>
                  <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    {agent.name} · {agent.role}
                  </div>
                </div>
              ))}
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 text-sm font-medium">
                +41
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
