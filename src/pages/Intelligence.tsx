import { useState, useEffect } from 'react'
import { TrendingUp, Target, FileText, Clock, DollarSign } from 'lucide-react'
import { competitiveIntelligence, intelligenceOverview } from '@/data/mockData'
import { getIntelligence } from '@/services/api'

export default function Intelligence() {
  const [apiIntel, setApiIntel] = useState<any>(null)

  useEffect(() => {
    getIntelligence().then(res => { if (res.success && res.data) setApiIntel(res.data) }).catch(() => {})
  }, [])

  const intel = apiIntel || competitiveIntelligence
  const overviewData = apiIntel?.overview || intelligenceOverview
  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <div className="px-8 pt-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">竞争情报中心</h2>
            <p className="text-gray-500 mt-1">实时监控竞品动态和市场变化</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="card">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <Target className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{intel.competitorCount}</div>
                <div className="text-xs text-gray-500">覆盖竞品数量</div>
              </div>
            </div>
            <div className="w-full h-1.5 bg-gray-200 rounded-full">
              <div className="w-[80%] h-full bg-green-500 rounded-full" />
            </div>
            <div className="text-xs text-gray-400 mt-1">较上月 +12%</div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{(intel.evidenceCount || 0).toLocaleString()}</div>
                <div className="text-xs text-gray-500">证据数量</div>
              </div>
            </div>
            <div className="w-full h-1.5 bg-gray-200 rounded-full">
              <div className="w-[90%] h-full bg-blue-500 rounded-full" />
            </div>
            <div className="text-xs text-gray-400 mt-1">较上月 +8%</div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{intel.businessValue}</div>
                <div className="text-xs text-gray-500">业务价值评估</div>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <div className="flex-1 h-1.5 bg-gray-200 rounded-full">
                <div className="w-full h-full bg-purple-500 rounded-full" />
              </div>
              <span className="text-xs text-purple-600 font-medium">高</span>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-800">{intel.monthlyResearch}</div>
                <div className="text-xs text-gray-500">月均调研次数</div>
              </div>
            </div>
            <div className="w-full h-1.5 bg-gray-200 rounded-full">
              <div className="w-[65%] h-full bg-orange-500 rounded-full" />
            </div>
            <div className="text-xs text-gray-400 mt-1">平均每次 {intel.avgEvidencePerResearch} 条证据</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-medium text-gray-800">市场趋势分析</h3>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1 text-xs text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">近7天</button>
                <button className="px-3 py-1 text-xs text-green-600 bg-green-100 rounded-lg">近30天</button>
                <button className="px-3 py-1 text-xs text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">近90天</button>
              </div>
            </div>

            <div className="relative h-64 bg-gray-50 rounded-xl">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">市场趋势图表</p>
                  <p className="text-sm text-gray-400 mt-1">展示竞品活跃度和市场变化趋势</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-800">热门调研领域</h3>
              <span className="text-xs text-gray-500">实时更新</span>
            </div>

            <div className="space-y-4">
              {[
                { name: 'AI 代码助手', count: 155, trend: '+12%' },
                { name: '协作办公软件', count: 89, trend: '+8%' },
                { name: '新能源车', count: 203, trend: '+15%' },
                { name: 'AI 笔记应用', count: 67, trend: '+5%' },
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-gray-800">{item.name}</div>
                    <div className="text-xs text-gray-500">{item.count} 条证据</div>
                  </div>
                  <span className="text-xs text-green-600 font-medium">{item.trend}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-800">调研概览</h3>
            <span className="text-xs text-gray-500">最近 30 天</span>
          </div>

          <div className="space-y-3">
            {overviewData.map((item: any) => (
              <div
                key={item.id}
                className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <div className="flex-1">
                  <h4 className="font-medium text-gray-800">{item.title}</h4>
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500">{item.date}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FileText className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500">{item.evidenceCount} 条证据</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {(item.competitors || []).map((competitor: string, index: number) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-white border border-gray-200 rounded-full text-xs text-gray-600"
                    >
                      {competitor}
                    </span>
                  ))}
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  item.value === '高' ? 'bg-green-100 text-green-600' :
                  item.value === '中' ? 'bg-amber-100 text-amber-600' : 'bg-gray-100 text-gray-600'
                }`}>
                  {item.value}价值
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
