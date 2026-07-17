import { useState, useEffect } from 'react'
import { Search, Folder, FileText, ChevronRight, Clock, Hash, ExternalLink, Globe, Trash2, Edit3, Plus, X, Save } from 'lucide-react'
import { getKnowledge, deleteEvidence, updateEvidence, addEvidence, deleteKnowledgeFolder } from '@/services/api'

interface EvidenceItem {
  id: string; title: string; url: string; source: string; snippet?: string;
  credibility: number; date: string; dimension?: string;
}
interface CompetitorGroup {
  name: string; count: number; items: EvidenceItem[];
}
interface Folder {
  id: string; name: string; count: number; lastUpdated: string;
  competitors: CompetitorGroup[];
}

export default function Knowledge() {
  const [folders, setFolders] = useState<Folder[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedFolders, setExpandedFolders] = useState<string[]>([])
  const [expandedCompetitors, setExpandedCompetitors] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  // Edit / Add modal state
  const [editItem, setEditItem] = useState<{ id: string; taskId: string } | null>(null)
  const [editForm, setEditForm] = useState({ title: '', url: '', snippet: '', competitor_name: '', dimension: '', credibility: 50 })
  const [addFolderId, setAddFolderId] = useState('')
  const [addForm, setAddForm] = useState({ title: '', url: '', snippet: '', competitor_name: '', dimension: '', credibility: 50 })
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: 'item' | 'folder'; id: string; taskId?: string; title: string } | null>(null)

  const loadData = () => {
    getKnowledge().then(res => {
      if (res.success && res.data?.length) {
        setFolders(res.data)
        if (expandedFolders.length === 0) setExpandedFolders([res.data[0].id])
      }
      setLoading(false)
    }).catch(() => setLoading(false))
  }

  useEffect(() => { loadData() }, [])

  const toggleFolder = (id: string) => {
    setExpandedFolders(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  const toggleCompetitor = (key: string) => {
    setExpandedCompetitors(prev => prev.includes(key) ? prev.filter(x => x !== key) : [...prev, key])
  }

  // === CRUD Handlers ===
  const handleDelete = async () => {
    if (!deleteConfirm) return
    if (deleteConfirm.type === 'item') {
      await deleteEvidence(deleteConfirm.id)
    } else {
      await deleteKnowledgeFolder(deleteConfirm.id)
    }
    setDeleteConfirm(null)
    loadData()
  }

  const handleEdit = (item: EvidenceItem, taskId: string) => {
    setEditItem({ id: item.id, taskId })
    setEditForm({
      title: item.title, url: item.url, snippet: item.snippet || '',
      competitor_name: '', dimension: item.dimension || '',
      credibility: item.credibility,
    })
  }

  const handleSaveEdit = async () => {
    if (!editItem) return
    await updateEvidence(editItem.id, editForm)
    setEditItem(null)
    loadData()
  }

  const handleAdd = async () => {
    if (!addFolderId || !addForm.title.trim()) return
    await addEvidence({
      task_id: addFolderId,
      title: addForm.title, url: addForm.url, snippet: addForm.snippet,
      competitor_name: addForm.competitor_name, dimension: addForm.dimension,
      credibility: addForm.credibility,
    })
    setAddFolderId('')
    setAddForm({ title: '', url: '', snippet: '', competitor_name: '', dimension: '', credibility: 50 })
    loadData()
  }

  // Filter
  const filtered = searchQuery.trim()
    ? folders.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.competitors?.some(c => c.name.toLowerCase().includes(searchQuery.toLowerCase())))
    : folders

  const totalEvidence = folders.reduce((s, f) => s + f.count, 0)
  const totalCompetitors = new Set(folders.flatMap(f => f.competitors?.map(c => c.name) || [])).size

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8faf8] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3 animate-pulse">
            <Folder className="w-6 h-6 text-green-600" />
          </div>
          <p className="text-sm text-gray-500">加载知识库...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <div className="px-8 pt-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">知识库</h2>
            <p className="text-gray-500 mt-1">每次调研的检索证据，按竞品分组归档。调研时会优先检索知识库已有资料。</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-md mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder="搜索调研或竞品名..."
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-200 focus:border-green-500" />
        </div>

        {/* Folders */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-medium text-gray-800">调研文件夹</h3>
            <span className="text-xs text-gray-500">{filtered.length} 个调研 · {totalEvidence} 条证据</span>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <Folder className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-500 mb-2">{searchQuery ? '没有匹配的文件夹' : '暂无调研数据'}</p>
              <p className="text-xs text-gray-400">完成一次调研后，检索到的网页证据会自动归档到此处</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filtered.map(folder => (
                <div key={folder.id}>
                  {/* Folder Header */}
                  <div className="flex items-center">
                    <button
                      onClick={() => toggleFolder(folder.id)}
                      className="flex-1 flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors text-left"
                    >
                      <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                        <Folder className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-800 truncate">{folder.name}</h4>
                        <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                          <span className="flex items-center gap-1"><Hash className="w-3 h-3" />{folder.count} 条</span>
                          <span className="flex items-center gap-1"><Folder className="w-3 h-3" />{folder.competitors?.length || 0} 个竞品</span>
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{folder.lastUpdated}</span>
                        </div>
                      </div>
                      <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${expandedFolders.includes(folder.id) ? 'rotate-90' : ''}`} />
                    </button>
                    {/* Folder actions */}
                    <div className="flex items-center gap-1 pr-4">
                      <button onClick={() => { setAddFolderId(folder.id); setAddForm({ title: '', url: '', snippet: '', competitor_name: '', dimension: '', credibility: 50 }) }}
                        className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="添加证据">
                        <Plus className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteConfirm({ type: 'folder', id: folder.id, title: folder.name })}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="删除文件夹">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded: Competitor Groups */}
                  {expandedFolders.includes(folder.id) && (
                    <div className="bg-gray-50 px-6 pb-4">
                      {!folder.competitors || folder.competitors.length === 0 ? (
                        <div className="flex items-center justify-between py-3">
                          <p className="text-xs text-gray-400">暂无证据归档</p>
                          <button onClick={() => { setAddFolderId(folder.id); setAddForm({ title: '', url: '', snippet: '', competitor_name: '', dimension: '', credibility: 50 }) }}
                            className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700 font-medium">
                            <Plus className="w-3 h-3" /> 添加证据
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2 pt-2">
                          {folder.competitors.map(comp => {
                            const compKey = `${folder.id}-${comp.name}`
                            return (
                              <div key={compKey} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                                <button onClick={() => toggleCompetitor(compKey)}
                                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-green-50/30 transition-colors text-left">
                                  <Globe className="w-4 h-4 text-green-600" />
                                  <span className="font-medium text-sm text-gray-800">{comp.name}</span>
                                  <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">{comp.count} 条</span>
                                  <ChevronRight className={`w-4 h-4 text-gray-400 ml-auto transition-transform ${expandedCompetitors.includes(compKey) ? 'rotate-90' : ''}`} />
                                </button>

                                {expandedCompetitors.includes(compKey) && (
                                  <div className="px-4 pb-3 space-y-1.5">
                                    {comp.items.map(item => (
                                      <div key={item.id}
                                        className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-green-50 transition-colors group border border-transparent hover:border-green-100"
                                      >
                                        <a href={item.url} target="_blank" rel="noopener noreferrer"
                                          className="flex-1 flex items-start gap-3 min-w-0">
                                          <FileText className="w-4 h-4 text-gray-400 group-hover:text-green-500 mt-0.5 shrink-0" />
                                          <div className="min-w-0 flex-1">
                                            <p className="text-sm text-gray-700 group-hover:text-green-700 line-clamp-1 font-medium">{item.title}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                              <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${item.credibility >= 60 ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-500'}`}>信度 {item.credibility}</span>
                                              <span className="text-[10px] text-gray-400">{item.source}</span>
                                              <span className="text-[10px] text-gray-400">{item.date}</span>
                                            </div>
                                          </div>
                                          <ExternalLink className="w-3.5 h-3.5 text-gray-300 group-hover:text-green-500 shrink-0 mt-1" />
                                        </a>
                                        {/* Item actions */}
                                        <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                          <button onClick={() => handleEdit(item, folder.id)}
                                            className="p-1 text-gray-400 hover:text-blue-500 rounded" title="编辑">
                                            <Edit3 className="w-3.5 h-3.5" />
                                          </button>
                                          <button onClick={() => setDeleteConfirm({ type: 'item', id: item.id, taskId: folder.id, title: item.title })}
                                            className="p-1 text-gray-400 hover:text-red-500 rounded" title="删除">
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      )}

                      {/* Add evidence inline form */}
                      {addFolderId === folder.id && (
                        <div className="mt-3 p-4 bg-white rounded-xl border-2 border-dashed border-green-200">
                          <h4 className="text-sm font-medium text-gray-700 mb-3">添加证据</h4>
                          <div className="grid grid-cols-2 gap-3 mb-3">
                            <div>
                              <label className="text-[10px] font-medium text-gray-500">标题 *</label>
                              <input type="text" value={addForm.title} onChange={e => setAddForm(prev => ({ ...prev, title: e.target.value }))}
                                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg p-2.5 mt-0.5 focus:border-green-400 outline-none" placeholder="证据标题" />
                            </div>
                            <div>
                              <label className="text-[10px] font-medium text-gray-500">URL</label>
                              <input type="text" value={addForm.url} onChange={e => setAddForm(prev => ({ ...prev, url: e.target.value }))}
                                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg p-2.5 mt-0.5 focus:border-green-400 outline-none" placeholder="https://..." />
                            </div>
                            <div>
                              <label className="text-[10px] font-medium text-gray-500">竞品名</label>
                              <input type="text" value={addForm.competitor_name} onChange={e => setAddForm(prev => ({ ...prev, competitor_name: e.target.value }))}
                                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg p-2.5 mt-0.5 focus:border-green-400 outline-none" placeholder="归属竞品" />
                            </div>
                            <div>
                              <label className="text-[10px] font-medium text-gray-500">信度 (0-100)</label>
                              <input type="number" value={addForm.credibility} min={0} max={100}
                                onChange={e => setAddForm(prev => ({ ...prev, credibility: parseInt(e.target.value) || 50 }))}
                                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg p-2.5 mt-0.5 focus:border-green-400 outline-none" />
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button onClick={() => setAddFolderId('')}
                              className="text-xs text-gray-500 px-3 py-1.5 hover:bg-gray-100 rounded-lg">取消</button>
                            <button onClick={handleAdd} disabled={!addForm.title.trim()}
                              className="flex items-center gap-1 text-xs bg-green-600 text-white px-4 py-1.5 rounded-lg hover:bg-green-700 disabled:opacity-50">
                              <Save className="w-3 h-3" /> 保存
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-3 gap-4 mb-8">
          <div className="card">
            <div className="text-2xl font-bold text-green-600 mb-1">{totalEvidence.toLocaleString()}</div>
            <div className="text-sm text-gray-500">总证据数</div>
          </div>
          <div className="card">
            <div className="text-2xl font-bold text-blue-600 mb-1">{folders.length}</div>
            <div className="text-sm text-gray-500">调研文件夹</div>
          </div>
          <div className="card">
            <div className="text-2xl font-bold text-purple-600 mb-1">{totalCompetitors}</div>
            <div className="text-sm text-gray-500">覆盖竞品</div>
          </div>
        </div>
      </div>

      {/* === Edit Evidence Modal === */}
      {editItem && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center animate-fade-in"
          onClick={() => setEditItem(null)}>
          <div className="bg-white rounded-2xl p-6 shadow-xl border border-gray-200 w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800">编辑证据</h3>
              <button onClick={() => setEditItem(null)} className="p-1 hover:bg-gray-100 rounded"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-500">标题</label>
                <input type="text" value={editForm.title} onChange={e => setEditForm(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full text-sm bg-gray-50 border border-gray-200 rounded-lg p-2.5 mt-1 focus:border-green-400 outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500">URL</label>
                <input type="text" value={editForm.url} onChange={e => setEditForm(prev => ({ ...prev, url: e.target.value }))}
                  className="w-full text-sm bg-gray-50 border border-gray-200 rounded-lg p-2.5 mt-1 focus:border-green-400 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-500">竞品名</label>
                  <input type="text" value={editForm.competitor_name} onChange={e => setEditForm(prev => ({ ...prev, competitor_name: e.target.value }))}
                    className="w-full text-sm bg-gray-50 border border-gray-200 rounded-lg p-2.5 mt-1 focus:border-green-400 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">信度</label>
                  <input type="number" value={editForm.credibility} min={0} max={100}
                    onChange={e => setEditForm(prev => ({ ...prev, credibility: parseInt(e.target.value) || 50 }))}
                    className="w-full text-sm bg-gray-50 border border-gray-200 rounded-lg p-2.5 mt-1 focus:border-green-400 outline-none" />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-5">
              <button onClick={() => setEditItem(null)}
                className="flex-1 text-sm text-gray-500 bg-gray-100 hover:bg-gray-200 py-2.5 rounded-xl transition-colors">取消</button>
              <button onClick={handleSaveEdit}
                className="flex-1 flex items-center justify-center gap-1 text-sm bg-green-600 text-white py-2.5 rounded-xl hover:bg-green-700">
                <Save className="w-4 h-4" /> 保存修改
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === Delete Confirm Modal === */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center animate-fade-in">
          <div className="bg-white rounded-2xl p-6 shadow-xl border border-gray-200 max-w-sm w-full text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-2">
              {deleteConfirm.type === 'folder' ? '删除整个文件夹？' : '删除这条证据？'}
            </h3>
            <p className="text-xs text-gray-500 mb-2 line-clamp-2">{deleteConfirm.title}</p>
            {deleteConfirm.type === 'folder' && (
              <p className="text-xs text-red-500 mb-4">该文件夹中的所有证据将被永久删除，此操作不可逆。</p>
            )}
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 py-2.5 rounded-xl">取消</button>
              <button onClick={handleDelete}
                className="flex-1 text-sm font-medium text-white bg-red-600 hover:bg-red-700 py-2.5 rounded-xl">确认删除</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
