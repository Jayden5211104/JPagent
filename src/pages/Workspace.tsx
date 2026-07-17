import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Send, Sparkles, Zap, Crown, Car, Target, Layers, TrendingUp, ChevronRight, RefreshCw, User, Check, Cpu, ZapIcon, Brain, DollarSign } from 'lucide-react'
import { userData, researchModes, samplePrompts, agentList, availableModels, modeRecommendedModel } from '@/data/mockData'

export default function Workspace() {
  const [inputValue, setInputValue] = useState('')
  const [selectedMode, setSelectedMode] = useState('expert')
  const [selectedModel, setSelectedModel] = useState('glm-4-flash')
  const [showModelDropdown, setShowModelDropdown] = useState(false)
  const modelDropdownRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  // 切换调研模式时自动推荐模型
  useEffect(() => {
    const recommended = modeRecommendedModel[selectedMode]
    if (recommended) setSelectedModel(recommended)
  }, [selectedMode])

  // 点击外部关闭下拉
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (modelDropdownRef.current && !modelDropdownRef.current.contains(e.target as Node)) {
        setShowModelDropdown(false)
      }
    }
    if (showModelDropdown) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showModelDropdown])

  // ESC 关闭
  useEffect(() => {
    if (!showModelDropdown) return
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') setShowModelDropdown(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [showModelDropdown])

  const handleSubmit = () => {
    if (inputValue.trim()) {
      navigate(`/clarify?query=${encodeURIComponent(inputValue)}&mode=${selectedMode}&model=${selectedModel}`)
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
    if (id === selectedMode) return 'bg-green-600 text-white shadow-md shadow-green-200'
    return 'bg-gray-100 text-gray-600 hover:bg-gray-200'
  }

  const getSampleIcon = (icon: string) => {
    switch (icon) {
      case 'Car': return Car; case 'Target': return Target
      case 'Layers': return Layers; case 'TrendingUp': return TrendingUp
      default: return Target
    }
  }

  const currentModelInfo = availableModels.find(m => m.id === selectedModel) || availableModels[0]

  const renderStars = (count: number, max: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {Array.from({ length: max }).map((_, i) => (
          <div key={i} className={`w-1.5 h-1.5 rounded-full ${i < count ? 'bg-current' : 'bg-gray-200'}`} />
        ))}
      </div>
    )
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
            <p className="text-gray-500 mt-1">你的 AI 竞品分析 Agent —— 4 位专家协作，无证据不立论</p>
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

            <div className="flex items-center justify-between pt-4 border-t border-gray-100 flex-wrap gap-y-3">
              {/* ===== 调研模式 ===== */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">调研模式</span>
                <div className="flex items-center gap-2">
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
                <span className="text-xs text-gray-400 ml-1 hidden lg:inline">
                  {researchModes.find(m => m.id === selectedMode)?.description}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* ===== 模型选择器 ===== */}
                <div className="relative" ref={modelDropdownRef}>
                  <button
                    onClick={() => setShowModelDropdown(!showModelDropdown)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all duration-200 ${
                      showModelDropdown
                        ? 'bg-green-50 text-green-700 ring-1 ring-green-200'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
                    }`}
                  >
                    <Cpu className={`w-4 h-4 ${showModelDropdown ? 'text-green-600' : 'text-gray-400'}`} />
                    <span className="font-medium">{currentModelInfo.name}</span>
                    <ChevronRight className={`w-3.5 h-3.5 transition-transform duration-200 ${showModelDropdown ? 'rotate-90' : ''}`} />
                  </button>

                  {/* ===== 模型下拉面板 ===== */}
                  {showModelDropdown && (
                    <>
                      {/* Backdrop */}
                      <div className="fixed inset-0 z-40" onClick={() => setShowModelDropdown(false)} />
                      {/* Panel */}
                      <div className="absolute right-0 top-12 w-80 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-100 py-2 z-50 overflow-hidden"
                        style={{ animation: 'fade-in 0.15s ease-out' }}>
                        <div className="px-4 py-3 border-b border-gray-50">
                          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">选择大语言模型</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">不同模型在速度、智能和成本上各有侧重</p>
                        </div>

                        {availableModels.map((model) => {
                          const isActive = selectedModel === model.id
                          return (
                            <button
                              key={model.id}
                              onClick={() => {
                                setSelectedModel(model.id)
                                setShowModelDropdown(false)
                              }}
                              className={`w-full flex items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-green-50/50 ${
                                isActive ? 'bg-green-50/70' : ''
                              }`}
                            >
                              {/* 选中指示器 */}
                              <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                                isActive ? 'border-green-600 bg-green-600' : 'border-gray-300'
                              }`}>
                                {isActive && <Check className="w-3 h-3 text-white stroke-[3px]" />}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className={`text-sm font-semibold ${isActive ? 'text-green-700' : 'text-gray-800'}`}>
                                    {model.name}
                                  </span>
                                  {model.badge && (
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${model.badgeColor}`}>
                                      {model.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">{model.desc}</p>

                                {/* 能力指标 */}
                                <div className="flex items-center gap-3 mt-2">
                                  <div className="flex items-center gap-1">
                                    <ZapIcon className="w-2.5 h-2.5 text-amber-500" />
                                    <span className="text-[10px] text-gray-400">速度</span>
                                    <span className="text-amber-500">{renderStars(model.speed, 5)}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Brain className="w-2.5 h-2.5 text-blue-500" />
                                    <span className="text-[10px] text-gray-400">智能</span>
                                    <span className="text-blue-500">{renderStars(model.intelligence, 5)}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <DollarSign className="w-2.5 h-2.5 text-gray-400" />
                                    <span className="text-[10px] text-gray-400">成本</span>
                                    <span className="text-gray-500">{renderStars(model.cost, 4)}</span>
                                  </div>
                                </div>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </>
                  )}
                </div>

                {/* 历史记录 */}
                <button
                  onClick={() => navigate('/research')}
                  className="flex items-center gap-2 px-4 py-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors text-sm"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>历史记录</span>
                </button>

                {/* 发送 */}
                <button
                  onClick={handleSubmit}
                  disabled={!inputValue.trim()}
                  className="w-12 h-12 bg-green-600 text-white rounded-xl flex items-center justify-center hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-200 active:scale-95"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 底部状态栏 */}
            <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-4 text-xs">
              <span className="text-gray-400 flex items-center gap-1.5">
                <Cpu className="w-3 h-3" />
                <span className="text-gray-500 font-medium">{currentModelInfo.name}</span>
                <span className="text-gray-300">·</span>
                <span className="text-gray-400">已就绪</span>
              </span>
              <span className="text-gray-300">|</span>
              <span className="text-gray-400">4 位专家 · 真实联网 · 无证据不立论</span>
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
                        <h4 className="font-medium text-gray-800 group-hover:text-green-600 transition-colors">{sample.title}</h4>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{sample.description}</p>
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
                查看全部 4 位
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <div className="flex items-center gap-3">
              {agentList.map((agent) => (
                <div key={agent.id} className="group relative">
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
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
