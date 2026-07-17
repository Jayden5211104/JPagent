import { useState, useEffect } from 'react'
import { User, Briefcase, Award } from 'lucide-react'
import { allExperts } from '@/data/mockData'
import { getExperts } from '@/services/api'

export default function Experts() {
  const [apiExperts, setApiExperts] = useState<any[]>([])

  useEffect(() => {
    getExperts().then(res => { if (res.success && res.data) setApiExperts(res.data) }).catch(() => {})
  }, [])

  const experts = apiExperts.length > 0 ? apiExperts : allExperts
  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <div className="px-8 pt-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">专家公会</h2>
            <p className="text-gray-500 mt-1">认识我们的 AI 专家团队</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {experts.map((expert) => (
            <div
              key={expert.id}
              className="card hover:shadow-lg hover:border-green-100 transition-all"
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center text-white text-lg font-bold flex-shrink-0"
                  style={{ backgroundColor: expert.color }}
                >
                  <User className="w-7 h-7" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-gray-800 text-lg">{expert.name}</h3>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-600">
                      {expert.role}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">{expert.specialty || expert.role}</p>

                  <div className="mt-4 flex items-center gap-4">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Briefcase className="w-4 h-4" />
                      <span>参与调研 128 次</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Award className="w-4 h-4" />
                      <span>准确率 96%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 card">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">专家团队优势</h3>
              <p className="text-sm text-gray-500">48 位专家协同工作，确保调研质量</p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-6">
            <div>
              <div className="text-3xl font-bold text-green-600">48</div>
              <div className="text-sm text-gray-500 mt-1">专家数量</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600">98%</div>
              <div className="text-sm text-gray-500 mt-1">平均准确率</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-600">50K+</div>
              <div className="text-sm text-gray-500 mt-1">累计调研次数</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-orange-600">24h</div>
              <div className="text-sm text-gray-500 mt-1">全天候服务</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
