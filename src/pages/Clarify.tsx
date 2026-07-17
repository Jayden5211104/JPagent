import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight, Plus, Sparkles, Check } from 'lucide-react'
import { candidateCompetitors, researchDimensions, perspectiveOptions, targetMarkets, targetUserGroups, timeOptions } from '@/data/mockData'

export default function Clarify() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const query = searchParams.get('query') || ''
  const mode = searchParams.get('mode') || 'expert'

  const [selectedCompetitors, setSelectedCompetitors] = useState<string[]>([])
  const [customCompetitor, setCustomCompetitor] = useState('')
  const [selectedDimensions, setSelectedDimensions] = useState<string[]>([])
  const [selectedPerspective, setSelectedPerspective] = useState('pm')
  const [selectedMarket, setSelectedMarket] = useState('全球')
  const [selectedUserGroup, setSelectedUserGroup] = useState('不限')
  const [selectedTimeOption, setSelectedTimeOption] = useState('优先最新（近一月）')
  const [additionalInfo, setAdditionalInfo] = useState('')
  const [recognitionConfirm, setRecognitionConfirm] = useState<'accurate' | 'partial' | 'inaccurate'>('accurate')

  const toggleCompetitor = (competitor: string) => {
    setSelectedCompetitors(prev =>
      prev.includes(competitor)
        ? prev.filter(c => c !== competitor)
        : [...prev, competitor]
    )
  }

  const toggleDimension = (dimension: string) => {
    setSelectedDimensions(prev =>
      prev.includes(dimension)
        ? prev.filter(d => d !== dimension)
        : [...prev, dimension]
    )
  }

  const addCustomCompetitor = () => {
    if (customCompetitor.trim() && !selectedCompetitors.includes(customCompetitor.trim())) {
      setSelectedCompetitors(prev => [...prev, customCompetitor.trim()])
      setCustomCompetitor('')
    }
  }

  const handleSubmit = () => {
    // 保存澄清后的数据到 sessionStorage
    sessionStorage.setItem('verdia_clarify_data', JSON.stringify({
      query,
      mode,
      selectedCompetitors,
      selectedDimensions,
      perspective: selectedPerspective,
      targetMarket: selectedMarket,
      targetUserGroup: selectedUserGroup,
      timeOption: selectedTimeOption,
      additionalInfo,
      recognitionConfirm,
    }))
    navigate(`/workspace/task?query=${encodeURIComponent(query)}&mode=${mode}`)
  }

  const handleSkip = () => {
    sessionStorage.setItem('verdia_clarify_data', JSON.stringify({
      query, mode, selectedCompetitors, selectedDimensions,
      perspective: selectedPerspective,
      targetMarket: selectedMarket,
      targetUserGroup: selectedUserGroup,
      timeOption: selectedTimeOption,
      additionalInfo, recognitionConfirm,
    }))
    navigate(`/workspace/task?query=${encodeURIComponent(query)}&mode=${mode}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50/30 via-white to-green-50/20">
      <div className="px-8 pt-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-8"
        >
          <ChevronRight className="w-4 h-4 rotate-180" />
          <span className="text-sm">返回工作台</span>
        </button>

        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h2 className="font-semibold text-gray-800">在开始前，请确认几个关键点</h2>
                  <p className="text-sm text-gray-500">这能帮助专家队更精准地锁定调研范围</p>
                </div>
              </div>
            </div>

            <div className="divide-y divide-gray-100">
              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">你的需求</label>
                <textarea
                  value={query}
                  readOnly
                  className="w-full h-16 resize-none border border-gray-200 rounded-xl p-4 text-gray-700 bg-gray-50"
                />
              </div>

              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  我们识别到你要调研的是「Trae」，所属领域：AI原生IDE/AI代码编辑器。是否准确？
                </label>
                <p className="text-xs text-gray-500 mb-4">若不准确，请在最后一题补充说明真实的调研对象与领域。</p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setRecognitionConfirm('accurate')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      recognitionConfirm === 'accurate'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    准确，继续
                  </button>
                  <button
                    onClick={() => setRecognitionConfirm('partial')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      recognitionConfirm === 'partial'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    大致准确，下面补充
                  </button>
                  <button
                    onClick={() => setRecognitionConfirm('inaccurate')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      recognitionConfirm === 'inaccurate'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    不准确，我在下方说明
                  </button>
                </div>
              </div>

              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  为「Trae」自动发现了以下候选竞品，请勾选你希望重点对比的对象（可多选）：
                </label>
                <p className="text-xs text-gray-500 mb-4">勾选后我们会确保每个竞品都被充分调研；如有遗漏可在最后一题补充。</p>
                <div className="flex flex-wrap gap-2">
                  {candidateCompetitors.map((competitor) => (
                    <button
                      key={competitor}
                      onClick={() => toggleCompetitor(competitor)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        selectedCompetitors.includes(competitor)
                          ? 'bg-green-100 text-green-700 border-2 border-green-300'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border-2 border-transparent'
                      }`}
                    >
                      {selectedCompetitors.includes(competitor) && (
                        <Check className="w-3 h-3 inline-block mr-1" />
                      )}
                      {competitor}
                    </button>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <input
                    type="text"
                    value={customCompetitor}
                    onChange={(e) => setCustomCompetitor(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addCustomCompetitor()}
                    placeholder="补充其他想调研的竞品，回车添加（可用逗号分隔多个）"
                    className="flex-1 input-field text-sm"
                  />
                  <button
                    onClick={addCustomCompetitor}
                    className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">本次调研最看重的维度</label>
                <div className="flex flex-wrap gap-2">
                  {researchDimensions.map((dimension) => (
                    <button
                      key={dimension}
                      onClick={() => toggleDimension(dimension)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        selectedDimensions.includes(dimension)
                          ? 'bg-green-100 text-green-700 border-2 border-green-300'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border-2 border-transparent'
                      }`}
                    >
                      {selectedDimensions.includes(dimension) && (
                        <Check className="w-3 h-3 inline-block mr-1" />
                      )}
                      {dimension}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">希望从哪个视角输出报告？</label>
                <div className="flex flex-wrap gap-2">
                  {perspectiveOptions.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => setSelectedPerspective(option.id)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        selectedPerspective === option.id
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {option.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">希望聚焦的目标市场或地区？</label>
                <div className="flex flex-wrap gap-2">
                  {targetMarkets.map((market) => (
                    <button
                      key={market}
                      onClick={() => setSelectedMarket(market)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        selectedMarket === market
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {market}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">目标用户群体是？</label>
                <div className="flex flex-wrap gap-2">
                  {targetUserGroups.map((group) => (
                    <button
                      key={group}
                      onClick={() => setSelectedUserGroup(group)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        selectedUserGroup === group
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {group}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">是否优先关注最新动态？</label>
                <div className="flex flex-wrap gap-2">
                  {timeOptions.map((option) => (
                    <button
                      key={option}
                      onClick={() => setSelectedTimeOption(option)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        selectedTimeOption === option
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">还有哪些特定竞品、背景或纠偏需要我们关注？（选填）</label>
                <textarea
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  placeholder="选填，可补充背景信息"
                  className="w-full h-20 resize-none input-field text-sm"
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 flex items-center justify-between">
              <button
                onClick={handleSkip}
                className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
              >
                跳过，直接开始
              </button>
              <button
                onClick={handleSubmit}
                className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors shadow-lg shadow-green-200"
              >
                开始调研
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
