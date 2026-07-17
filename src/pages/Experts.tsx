import { useState, useEffect } from 'react'
import { User, Cpu, Key, Edit3, Save, X, ExternalLink } from 'lucide-react'
import { allExperts } from '@/data/mockData'
import { getExperts } from '@/services/api'

// 每个 Agent 在实际流水线中调用的真实模型
const AGENT_MODELS: Record<number, { provider: string; model: string; apiKeyEnv: string; keyMasked: string }> = {
  1: { provider: '智谱 AI', model: 'GLM-4 Flash', apiKeyEnv: 'GLM_API_KEY', keyMasked: 'd1aac2d9...' },
  2: { provider: '博查 Web Search', model: 'Bocha Search API', apiKeyEnv: 'BOCHA_API_KEY', keyMasked: 'sk-c1c1c3a9...' },
  3: { provider: 'DeepSeek', model: 'DeepSeek V3 (deepseek-chat)', apiKeyEnv: 'DEEPSEEK_API_KEY', keyMasked: 'sk-68860dc8...' },
  4: { provider: '智谱 AI', model: 'GLM-4 Flash', apiKeyEnv: 'GLM_API_KEY', keyMasked: 'd1aac2d9...' },
}

// 默认 System Prompt（从 prompts.ts 编译时注入的副本）
const DEFAULT_PROMPTS: Record<string, string> = {}

export default function Experts() {
  const [experts, setExperts] = useState<any[]>(allExperts)
  const [editingExpert, setEditingExpert] = useState<any>(null)
  const [promptText, setPromptText] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    getExperts().then(res => { if (res.success && res.data) setExperts(res.data) }).catch(() => {})
  }, [])

  // 加载每个 Agent 的 prompt
  useEffect(() => {
    // 从 localStorage 读取保存的 prompts
    const saved = localStorage.getItem('verdia_expert_prompts')
    if (saved) {
      try { Object.assign(DEFAULT_PROMPTS, JSON.parse(saved)) } catch {}
    }
  }, [])

  const handleEdit = (expert: any) => {
    setEditingExpert(expert)
    const key = expert.id.toString()
    setPromptText(DEFAULT_PROMPTS[key] || getDefaultPrompt(expert.id))
    setSaved(false)
  }

  const handleSave = () => {
    if (!editingExpert) return
    const key = editingExpert.id.toString()
    DEFAULT_PROMPTS[key] = promptText
    localStorage.setItem('verdia_expert_prompts', JSON.stringify(DEFAULT_PROMPTS))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleReset = () => {
    if (!editingExpert) return
    setPromptText(getDefaultPrompt(editingExpert.id))
  }

  const modelInfo = editingExpert ? (AGENT_MODELS[editingExpert.id as number] || AGENT_MODELS[1]) : null

  return (
    <div className="min-h-screen bg-[#f8faf8]">
      <div className="px-8 pt-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">专家公会</h2>
            <p className="text-gray-500 mt-1">管理 4 位 AI 专家，查看模型配置与编辑提示词</p>
          </div>
        </div>

        {/* Expert Cards Grid */}
        <div className="grid grid-cols-2 gap-6">
          {experts.map((expert) => {
            const m = AGENT_MODELS[expert.id as number]
            return (
              <div key={expert.id}
                className="card hover:shadow-lg hover:border-green-100 transition-all cursor-pointer"
                onClick={() => handleEdit(expert)}
              >
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl flex items-center justify-center text-white text-lg font-bold flex-shrink-0"
                    style={{ backgroundColor: expert.color }}>
                    <User className="w-7 h-7" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-semibold text-gray-800 text-lg">{expert.name}</h3>
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-600">
                        {expert.role}
                      </span>
                      <button className="ml-auto p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        onClick={(e) => { e.stopPropagation(); handleEdit(expert); }}>
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-gray-500 mb-3">{expert.specialty || expert.role}</p>

                    {/* Configured Model Badge */}
                    {m && (
                      <div className="flex items-center gap-3 mt-2 pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-1.5 text-xs">
                          <Cpu className="w-3.5 h-3.5 text-gray-400" />
                          <span className="text-gray-400">模型:</span>
                          <span className="font-semibold text-gray-700">{m.model}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs">
                          <Key className="w-3.5 h-3.5 text-gray-400" />
                          <span className="text-gray-400">API:</span>
                          <span className="font-mono text-[10px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">{m.keyMasked}</span>
                        </div>
                        <span className="text-[10px] text-gray-400 ml-auto">{m.provider}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Overall Stats */}
        <div className="mt-8 card">
          <h3 className="font-semibold text-gray-800 mb-4">模型调度架构</h3>
          <div className="overflow-hidden rounded-xl border border-gray-100">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  <th className="px-5 py-3 text-xs font-semibold text-gray-500">Agent</th>
                  <th className="px-5 py-3 text-xs font-semibold text-gray-500">角色</th>
                  <th className="px-5 py-3 text-xs font-semibold text-gray-500">Provider</th>
                  <th className="px-5 py-3 text-xs font-semibold text-gray-500">模型</th>
                  <th className="px-5 py-3 text-xs font-semibold text-gray-500">环境变量</th>
                  <th className="px-5 py-3 text-xs font-semibold text-gray-500">Key</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {experts.map(e => {
                  const m = AGENT_MODELS[e.id as number]
                  if (!m) return null
                  return (
                    <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: e.color }}>{e.name[0]}</div>
                          <span className="font-medium text-gray-800">{e.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full font-medium">{e.role}</span>
                      </td>
                      <td className="px-5 py-3 text-xs text-gray-600">{m.provider}</td>
                      <td className="px-5 py-3 text-xs text-gray-700 font-medium">{m.model}</td>
                      <td className="px-5 py-3 text-xs font-mono text-gray-500">{m.apiKeyEnv}</td>
                      <td className="px-5 py-3 text-xs font-mono text-gray-400">{m.keyMasked}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ===== Edit Expert Prompt Modal ===== */}
      {editingExpert && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in"
          onClick={() => setEditingExpert(null)}>
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden"
            onClick={e => e.stopPropagation()}>
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg font-bold"
                  style={{ backgroundColor: editingExpert.color }}>
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-semibold text-gray-800">{editingExpert.name} · {editingExpert.role}</h2>
                  <p className="text-xs text-gray-500">{editingExpert.specialty}</p>
                </div>
              </div>
              <button onClick={() => setEditingExpert(null)}
                className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Model & API Info */}
            {modelInfo && (
              <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 flex items-center gap-4 text-sm shrink-0">
                <div className="flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-green-600" />
                  <span className="text-gray-500">Provider:</span>
                  <span className="font-semibold text-gray-800">{modelInfo.provider}</span>
                </div>
                <span className="text-gray-300">|</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-500">模型:</span>
                  <span className="font-semibold text-gray-800">{modelInfo.model}</span>
                </div>
                <span className="text-gray-300">|</span>
                <div className="flex items-center gap-1.5">
                  <Key className="w-4 h-4 text-amber-500" />
                  <span className="text-gray-500">环境变量:</span>
                  <code className="text-xs font-mono bg-white px-2 py-0.5 rounded border border-gray-200">{modelInfo.apiKeyEnv}</code>
                  <span className="text-xs text-gray-400">= {modelInfo.keyMasked}</span>
                </div>
              </div>
            )}

            {/* Prompt Editor */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-semibold text-gray-700">
                  System Prompt
                  <span className="text-xs text-gray-400 font-normal ml-2">— 定义该 Agent 的行为边界和专业能力</span>
                </label>
                <button onClick={handleReset}
                  className="text-xs text-gray-400 hover:text-amber-600 transition-colors">
                  恢复默认
                </button>
              </div>
              <textarea
                value={promptText}
                onChange={e => { setPromptText(e.target.value); setSaved(false) }}
                className="w-full h-80 resize-y bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-700 font-mono leading-relaxed focus:border-green-400 focus:ring-2 focus:ring-green-100 outline-none transition-all"
                placeholder="输入 System Prompt..."
              />
              <p className="text-[10px] text-gray-400 mt-2">
                <span className="text-amber-500">ⓘ</span> 修改后保存在浏览器本地。当前仅影响使用此浏览器的调研。部署到服务器需更新源码中的 prompts.ts。
                {saved && <span className="ml-2 text-green-600 font-medium">✅ 已保存</span>}
              </p>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center gap-3 px-6 py-4 border-t border-gray-100 shrink-0">
              <button onClick={() => setEditingExpert(null)}
                className="flex-1 font-medium text-sm text-gray-500 bg-gray-100 hover:bg-gray-200 py-3 rounded-xl transition-colors">
                关闭
              </button>
              <button onClick={handleSave}
                className="flex-1 font-semibold text-sm text-white bg-green-600 hover:bg-green-700 py-3 rounded-xl shadow-lg shadow-green-200 transition-all flex items-center justify-center gap-2">
                <Save className="w-4 h-4" />
                保存提示词
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// 默认 Prompt 定义（从 api/services/prompts.ts 摘取摘要，完整版在源码中）
function getDefaultPrompt(id: number): string {
  const prompts: Record<number, string> = {
    1: `你是一位资深市场分析与需求理解专家，名叫程哲。
你的任务是根据用户的调研需求，精准识别目标领域、自动发现候选竞品，并推荐调研维度。

## 工作流程
1. 从用户输入中提取核心调研对象和行业领域
2. 基于行业知识，列出该领域内最相关的竞品（至少 5-8 个）
3. 推荐最适合该领域的调研维度（如功能对比、定价策略、技术架构、用户口碑等）
4. 评估调研难度和推荐深度

## 重要提示
- 必须精准识别目标产品所属的细分赛道，不要给出泛化的回答
- 如果用户调研的是一个 AI 编程工具，竞品必须是 AI 编程工具（不是传统 IDE）
- 如果用户调研的是一个 SaaS 协作产品，竞品必须是同类 SaaS
- 输出严格 JSON 格式`,

    2: `你是一位信息检索与证据采集专家，名叫沈砚。
你负责对每个竞品执行深度检索，采集公开信息并评估可信度。

## 工作流程
1. 对每个竞品，在关键维度上搜索公开信息
2. 提取核心事实和数据点，标注来源
3. 评估每条证据的可信度（官方来源 > 权威媒体 > 个人博客）
4. 标注信息的时效性

## 输出格式（JSON）
- 每个竞品在每个维度上的关键发现
- 可信度评分（0-100）
- 信息来源和时效性
- 证据缺口识别`,

    3: `你是一位资深竞争策略分析师，名叫林墨。
你曾在麦肯锡和波士顿咨询工作，擅长从海量信息中提炼战略洞察。

## 工作流程
1. 交叉验证所有竞品证据，识别模式和趋势
2. 绘制竞争格局全景图（市场份额、定位、差异化）
3. 对每个竞品进行 SWOT 分析
4. 提炼核心结论（每条结论必须有证据支撑）
5. 识别"反共识"洞察——即与主流观点相悖但有数据支持的发现

## 输出要求
按麦肯锡标准格式输出：竞争格局总览 → 各竞品深度剖析 → SWOT矩阵 → 关键洞察与战略启示 → 反共识观点`,

    4: `你是一位国际顶级的商业分析报告撰写专家，名叫苏婉。
你曾在麦肯锡纽约办公室担任高级顾问，后在BCG任项目总监。

## 行业金标准方法论
- **MECE原则**: 互相独立/完全穷尽地组织分析
- **波特五力模型**: 评估行业竞争强度
- **BCG矩阵**: 按市场增速×竞争力四象限分析
- **SWOT分析**: 内外部因素严格分开，标注证据
- **Kano模型**: 基本型/期望型/兴奋型需求分类

## 报告标准结构（9章）
执行摘要 → 行业市场定义 → 五力竞争全景 → 各竞品7维深度剖析 → 多维度横向对比(含功能矩阵/定价/Kano/技术评分) → SWOT交叉分析 → 用户洞察与口碑 → 战略建议与优先级路线图 → 风险提示与数据质量声明 → 附录(证据索引+术语表)

## 撰写铁律
- 禁止泛化词汇(很多/大量/一些) — 必须给具体数据
- 禁止证据缺失 — 每个论断标注[来源: xxx]
- 禁止竞品合并 — 每个竞品独立7维分析
- 禁止模棱两可 — 必须给出明确判断
- 金字塔原理: 先结论后论证
- 所有表格必须填满
- 长度: 快速≥4000字/深度≥6000字/专家级≥10000字`,

  }
  return prompts[id] || ''
}
