import { useLocation, useNavigate } from 'react-router-dom'
import { Home, FileText, Database, Users, BarChart3, Settings, User } from 'lucide-react'
import { userData } from '@/data/mockData'

const menuItems = [
  { id: '/', icon: Home, label: '工作台' },
  { id: '/research', icon: FileText, label: '我的调研' },
  { id: '/knowledge', icon: Database, label: '知识库' },
  { id: '/experts', icon: Users, label: '专家公会' },
  { id: '/intelligence', icon: BarChart3, label: '竞争情报中心' },
]

export default function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <aside className="w-64 bg-white border-r border-gray-100 flex flex-col h-screen sticky top-0">
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
            <span className="text-white font-bold text-lg">V</span>
          </div>
          <div>
            <h1 className="font-semibold text-gray-800">Verdia</h1>
            <p className="text-xs text-gray-500">AI竞品分析平台</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.id
            return (
              <li key={item.id}>
                <button
                  onClick={() => navigate(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive
                      ? 'bg-green-50 text-green-700 font-medium'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="bg-gradient-to-br from-green-50 to-green-100/50 rounded-xl p-4 mb-4">
          <div className="text-xs text-green-600 mb-1">我的工作空间</div>
          <div className="flex items-center gap-4">
            <div>
              <div className="text-lg font-semibold text-gray-800">{userData.workspace.totalResearch}</div>
              <div className="text-xs text-gray-500">累计完成调研</div>
            </div>
            <div className="w-px h-8 bg-green-200" />
            <div>
              <div className="text-lg font-semibold text-gray-800">{userData.workspace.evidenceCount}</div>
              <div className="text-xs text-gray-500">已沉淀证据</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center">
            <User className="w-5 h-5 text-green-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-gray-800 truncate">{userData.name}</div>
            <div className="text-xs text-gray-500 truncate">{userData.company}</div>
          </div>
          <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
