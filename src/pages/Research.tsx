import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Filter, Clock, FileText, Users, Crown, Sparkles, Zap, Loader2 } from 'lucide-react'
import { historyRecords } from '@/data/mockData'
import { getResearchHistory } from '@/services/api'

export default function Research() {
  const navigate = useNavigate()
  const [apiRecords, setApiRecords] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getResearchHistory().then(res => {
      if (res.success && res.data?.length) setApiRecords(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const records = apiRecords.length > 0 ? apiRecords : historyRecords

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case '快速': return Zap
      case '深度': return Sparkles
      case '专家级': return Crown
      default: return Sparkles
    }
  }

  const getModeStyle = (mode: string) => {
    switch (mode) {
      case '快速': return 'bg-blue-100 text-blue-600'
      case '深度': return 'bg-purple-100 text-purple-600'
      case '专家级': return 'bg-green-100 text-green-600'
      default: return 'bg-gray-100 text-gray-600'
    }
  }

  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <div className="px-8 pt-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">我的调研</h2>
            <p className="text-gray-500 mt-1">查看和管理所有竞品调研记录</p>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="搜索调研记录..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-200 focus:border-green-500"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
            <Filter className="w-5 h-5 text-gray-500" />
            <span className="text-sm text-gray-600">筛选</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {records.map((record: any) => {
            const ModeIcon = getModeIcon(record.mode)
            return (
              <div
                key={record.id}
                onClick={() => navigate(`/report?taskId=${record.id}`)}
                className="card cursor-pointer hover:shadow-lg hover:border-green-100 transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getModeStyle(record.mode)}`}>
                    <ModeIcon className="w-3 h-3" />
                    {record.mode}
                  </span>
                  <span className="text-xs text-gray-400">{record.date}</span>
                </div>

                <h3 className="font-medium text-gray-800 mb-2 line-clamp-2 group-hover:text-green-600 transition-colors">
                  {record.title}
                </h3>

                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <FileText className="w-4 h-4" />
                    <span>{record.evidenceCount || 0} 条证据</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{record.expertCount || 7} 位专家</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock className="w-3 h-3" />
                    <span>{record.status === 'completed' ? '已完成' : '执行中'}</span>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center text-green-600 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-sm font-medium">→</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {historyRecords.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-600 mb-2">暂无调研记录</h3>
            <p className="text-gray-400 mb-6">开始你的第一次竞品分析吧</p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
            >
              去调研
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
