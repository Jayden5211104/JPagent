import { useState, useEffect } from 'react'
import { Search, Folder, FileText, ChevronRight, Clock, Hash } from 'lucide-react'
import { knowledgeBase } from '@/data/mockData'
import { getKnowledge } from '@/services/api'

export default function Knowledge() {
  const [expandedFolders, setExpandedFolders] = useState<string[]>(['1'])
  const [searchQuery, setSearchQuery] = useState('')
  const [apiData, setApiData] = useState<any[]>([])

  useEffect(() => {
    getKnowledge().then(res => { if (res.success && res.data) setApiData(res.data) }).catch(() => {})
  }, [])

  const folders = apiData.length > 0 ? apiData : knowledgeBase

  const toggleFolder = (folderId: string) => {
    setExpandedFolders(prev =>
      prev.includes(folderId)
        ? prev.filter(id => id !== folderId)
        : [...prev, folderId]
    )
  }

  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <div className="px-8 pt-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">知识库</h2>
            <p className="text-gray-500 mt-1">整理和管理检索到的资料</p>
          </div>
        </div>

        <div className="relative max-w-md mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索知识库..."
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-200 focus:border-green-500"
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-medium text-gray-800">资料文件夹</h3>
            <span className="text-xs text-gray-500">共 {folders.length} 个文件夹</span>
          </div>

          <div className="divide-y divide-gray-100">
            {folders.map((folder) => (
              <div key={folder.id}>
                <button
                  onClick={() => toggleFolder(folder.id)}
                  className="w-full flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors text-left"
                >
                  <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                    <Folder className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800">{folder.name}</h4>
                    <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                      <span className="flex items-center gap-1">
                        <Hash className="w-3 h-3" />
                        {folder.count} 条资料
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        更新于 {folder.lastUpdated}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${
                    expandedFolders.includes(folder.id) ? 'rotate-90' : ''
                  }`} />
                </button>

                {expandedFolders.includes(folder.id) && (
                  <div className="bg-gray-50 px-6 pb-4">
                    <div className="grid grid-cols-4 gap-3 pt-2">
                      {(folder.children || []).map((child: string, index: number) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 p-3 bg-white rounded-lg border border-gray-100 hover:border-green-200 transition-colors cursor-pointer"
                        >
                          <FileText className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600 truncate">{child}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="card">
            <div className="text-2xl font-bold text-green-600 mb-1">1,664</div>
            <div className="text-sm text-gray-500">总资料数</div>
          </div>
          <div className="card">
            <div className="text-2xl font-bold text-blue-600 mb-1">48</div>
            <div className="text-sm text-gray-500">文件夹数</div>
          </div>
          <div className="card">
            <div className="text-2xl font-bold text-purple-600 mb-1">95%</div>
            <div className="text-sm text-gray-500">资料覆盖率</div>
          </div>
        </div>
      </div>
    </div>
  )
}
