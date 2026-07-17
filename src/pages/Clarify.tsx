import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight, Plus, Sparkles, Check, Loader2 } from 'lucide-react'
import { researchDimensions, perspectiveOptions, targetMarkets, targetUserGroups, timeOptions } from '@/data/mockData'
import { analyzeQuery } from '@/services/api'

export default function Clarify() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const query = searchParams.get('query') || ''
  const mode = searchParams.get('mode') || 'expert'
  const model = searchParams.get('model') || 'glm-4-flash'

  // 动态数据
  const [domain, setDomain] = useState('')
  const [targetProduct, setTargetProduct] = useState('')
  const [briefing, setBriefing] = useState('')
  const [candidateCompetitors, setCandidateCompetitors] = useState<string[]>([])
  const [suggestedDimensions, setSuggestedDimensions] = useState<string[]>(researchDimensions)
  const [analyzing, setAnalyzing] = useState(true)
  const [analyzeError, setAnalyzeError] = useState('')

  // 用户选择
  const [selectedCompetitors, setSelectedCompetitors] = useState<string[]>([])
  const [customCompetitor, setCustomCompetitor] = useState('')
  const [selectedDimensions, setSelectedDimensions] = useState<string[]>([])
  const [selectedPerspective, setSelectedPerspective] = useState('pm')
  const [selectedMarket, setSelectedMarket] = useState('全球')
  const [selectedUserGroup, setSelectedUserGroup] = useState('不限')
  const [selectedTimeOption, setSelectedTimeOption] = useState('优先最新（近一月）')
  const [additionalInfo, setAdditionalInfo] = useState('')
  const [recognitionConfirm, setRecognitionConfirm] = useState<'accurate' | 'partial' | 'inaccurate'>('accurate')

  // 页面加载时自动分析需求
  useEffect(() => {
    if (!query.trim()) return
    analyzeQuery(query, model).then(res => {
      if (res.success && res.data) {
        const d = res.data
        setDomain(d.domain)
        setTargetProduct(d.targetProduct)
        setBriefing(d.briefing)
        setCandidateCompetitors(d.competitors?.length ? d.competitors : [])
        setSuggestedDimensions(d.dimensions?.length ? d.dimensions : researchDimensions)
        setSelectedPerspective(d.suggestedPerspective || 'pm')
        // 自动预选前3个竞品
        const top3 = (d.competitors || []).slice(0, 3)
        setSelectedCompetitors(top3)
        setSelectedDimensions((d.dimensions || researchDimensions).slice(0, 4))
      } else {
        setAnalyzeError(res.error || '分析失败，请检查后端服务')
      }
      setAnalyzing(false)
    })
  }, [query])

  const toggleCompetitor = (c: string) => {
    setSelectedCompetitors(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c])
  }

  const toggleDimension = (d: string) => {
    setSelectedDimensions(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d])
  }

  const addCustomCompetitor = () => {
    const names = customCompetitor.split(/[,，]/).map(s => s.trim()).filter(Boolean)
    for (const name of names) {
      if (!selectedCompetitors.includes(name)) {
        setSelectedCompetitors(prev => [...prev, name])
      }
    }
    setCustomCompetitor('')
  }

  const buildPayload = () => ({
    query, mode, model,
    selectedCompetitors, selectedDimensions,
    perspective: selectedPerspective,
    targetMarket: selectedMarket,
    targetUserGroup: selectedUserGroup,
    timeOption: selectedTimeOption,
    additionalInfo, recognitionConfirm,
  })

  const handleSubmit = () => {
    sessionStorage.setItem('verdia_clarify_data', JSON.stringify(buildPayload()))
    navigate(`/workspace/task?query=${encodeURIComponent(query)}&mode=${mode}&model=${model}`)
  }

  const handleSkip = () => {
    sessionStorage.setItem('verdia_clarify_data', JSON.stringify(buildPayload()))
    navigate(`/workspace/task?query=${encodeURIComponent(query)}&mode=${mode}&model=${model}`)
  }

  if (analyzing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50/30 via-white to-green-50/20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
          </div>
          <h2 className="font-semibold text-gray-800 text-lg mb-2">正在分析你的调研需求...</h2>
          <p className="text-sm text-gray-500">AI 正在识别「{query}」所属领域和候选竞品</p>
        </div>
      </div>
    )
  }

  if (analyzeError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <p className="text-red-500 mb-4">{analyzeError}</p>
          <button onClick={handleSkip} className="px-6 py-3 bg-green-600 text-white rounded-xl">跳过分析，直接开始</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50/30 via-white to-green-50/20">
      <div className="px-8 pt-8">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-8">
          <ChevronRight className="w-4 h-4 rotate-180" /><span className="text-sm">返回工作台</span>
        </button>

        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h2 className="font-semibold text-gray-800">AI 已识别你的调研需求</h2>
                  <p className="text-sm text-gray-500">{briefing || `「${targetProduct}」— ${domain}`}</p>
                </div>
              </div>
            </div>

            <div className="divide-y divide-gray-100">
              {/* 调研需求 */}
              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">你的需求</label>
                <textarea value={query} readOnly className="w-full h-16 resize-none border border-gray-200 rounded-xl p-4 text-gray-700 bg-gray-50" />
              </div>

              {/* 识别结果确认 */}
              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  识别到「{targetProduct}」属于 <span className="text-green-600 font-semibold">{domain}</span> 领域。是否准确？
                </label>
                <div className="flex items-center gap-3">
                  {(['accurate', 'partial', 'inaccurate'] as const).map(v => (
                    <button key={v} onClick={() => setRecognitionConfirm(v)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        recognitionConfirm === v ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}>
                      {v === 'accurate' ? '✅ 准确' : v === 'partial' ? '大致准确' : '不准确'}
                    </button>
                  ))}
                </div>
              </div>

              {/* 候选竞品 */}
              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  为 <span className="text-green-600 font-semibold">「{targetProduct}」</span> 自动发现 {candidateCompetitors.length} 个候选竞品（已选 {selectedCompetitors.length}）：
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {candidateCompetitors.map(c => (
                    <button key={c} onClick={() => toggleCompetitor(c)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        selectedCompetitors.includes(c) ? 'bg-green-100 text-green-700 border-2 border-green-300' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border-2 border-transparent'
                      }`}>
                      {selectedCompetitors.includes(c) && <Check className="w-3 h-3 inline-block mr-1" />}{c}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input type="text" value={customCompetitor} onChange={e => setCustomCompetitor(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addCustomCompetitor()}
                    placeholder="补充其他竞品，逗号分隔" className="flex-1 input-field text-sm" />
                  <button onClick={addCustomCompetitor} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"><Plus className="w-4 h-4" /></button>
                </div>
              </div>

              {/* 调研维度 */}
              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">调研维度（已选 {selectedDimensions.length}）</label>
                <div className="flex flex-wrap gap-2">
                  {suggestedDimensions.map(d => (
                    <button key={d} onClick={() => toggleDimension(d)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        selectedDimensions.includes(d) ? 'bg-green-100 text-green-700 border-2 border-green-300' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border-2 border-transparent'
                      }`}>
                      {selectedDimensions.includes(d) && <Check className="w-3 h-3 inline-block mr-1" />}{d}
                    </button>
                  ))}
                </div>
              </div>

              {/* 分析视角 */}
              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">分析视角</label>
                <div className="flex flex-wrap gap-2">
                  {perspectiveOptions.map(o => (
                    <button key={o.id} onClick={() => setSelectedPerspective(o.id)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${selectedPerspective === o.id ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{o.name}</button>
                  ))}
                </div>
              </div>

              {/* 市场 / 用户 / 时间 */}
              <div className="p-6 grid grid-cols-3 gap-4">
                {[{ label: '目标市场', val: selectedMarket, set: setSelectedMarket, opts: targetMarkets },
                  { label: '用户群体', val: selectedUserGroup, set: setSelectedUserGroup, opts: targetUserGroups },
                  { label: '时间范围', val: selectedTimeOption, set: setSelectedTimeOption, opts: timeOptions },
                ].map(f => (
                  <div key={f.label}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{f.label}</label>
                    <select value={f.val} onChange={e => f.set(e.target.value)}
                      className="w-full p-2.5 border border-gray-200 rounded-lg text-sm text-gray-700 bg-white focus:ring-2 focus:ring-green-200 focus:border-green-500 outline-none">
                      {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                ))}
              </div>

              {/* 补充信息 */}
              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">补充说明（选填）</label>
                <textarea value={additionalInfo} onChange={e => setAdditionalInfo(e.target.value)}
                  placeholder="补充特定竞品、背景或纠偏信息..." className="w-full h-20 resize-none input-field text-sm" />
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 flex items-center justify-between">
              <button onClick={handleSkip} className="text-sm text-gray-500 hover:text-gray-700">跳过，直接开始</button>
              <button onClick={handleSubmit} className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors shadow-lg shadow-green-200">
                开始调研 <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
