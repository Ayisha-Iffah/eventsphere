import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../hooks/useApi'
import type { Project } from '../types'
import { Star, GitFork, AlertCircle, ExternalLink, Bot, Sparkles, ArrowLeft, Calendar, Tag } from 'lucide-react'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const LANG_GRADIENT: Record<string, string> = {
  Python: 'from-blue-500 to-indigo-700',
  JavaScript: 'from-yellow-400 to-orange-500',
  TypeScript: 'from-blue-500 to-blue-800',
  Go: 'from-cyan-400 to-teal-600',
  Rust: 'from-orange-500 to-red-600',
  Java: 'from-red-400 to-red-700',
  default: 'from-violet-500 to-purple-800',
}

const TABS = ['About', 'AI Summary', 'Community Posts']

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('About')
  const [summarizing, setSummarizing] = useState(false)

  useEffect(() => {
    if (!id) return
    api.get(`/projects/${id}`)
      .then(r => { setProject(r.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [id])

  const handleSummarize = async () => {
    if (!project) return
    setSummarizing(true)
    try {
      const { data } = await api.post(`/projects/${project.id}/summarize`)
      setProject(p => p ? { ...p, ai_summary: data.summary } : p)
      toast.success('AI summary generated!')
      setActiveTab('AI Summary')
    } catch {
      toast.error('AI service unavailable')
    } finally {
      setSummarizing(false)
    }
  }

  if (loading) return <div className="p-6 text-gray-400 text-sm">Loading...</div>
  if (!project) return <div className="p-6 text-gray-500 text-sm">Project not found.</div>

  const gradient = LANG_GRADIENT[project.language ?? ''] ?? LANG_GRADIENT.default

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <Link to="/projects" className="inline-flex items-center gap-1.5 text-blue-600 text-sm mb-5 hover:underline">
        <ArrowLeft size={14} /> Back to Projects
      </Link>

      <div className="flex gap-6">
        {/* Main */}
        <div className="flex-1 min-w-0">
          {/* Banner */}
          <div className={`bg-gradient-to-br ${gradient} rounded-2xl p-8 mb-4`}>
            {project.is_beginner_friendly && (
              <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full border border-white/30 mb-4 inline-block">
                Beginner Friendly
              </span>
            )}
            <h1 className="text-2xl font-bold text-white mb-2">{project.name}</h1>
            <p className="text-white/80 text-sm leading-relaxed">{project.description}</p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mb-5">
            <a
              href={project.repo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors"
            >
              <ExternalLink size={14} /> View on GitHub
            </a>
            <button
              onClick={handleSummarize}
              disabled={summarizing}
              className="flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-medium px-5 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              <Bot size={14} /> {summarizing ? 'Generating...' : 'Generate AI Summary'}
            </button>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="flex border-b border-gray-200">
              {TABS.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-3 text-sm font-medium transition-colors ${
                    activeTab === tab
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="p-5">
              {activeTab === 'About' && (
                <div>
                  <h2 className="font-semibold text-gray-900 mb-3 text-sm">About this project</h2>
                  <p className="text-gray-600 text-sm leading-relaxed mb-4">{project.description}</p>
                  {project.tags.length > 0 && (
                    <>
                      <p className="text-xs text-gray-500 font-medium mb-2">Tags</p>
                      <div className="flex flex-wrap gap-2">
                        {project.tags.map(t => (
                          <span key={t.id} className="flex items-center gap-1 text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
                            <Tag size={10} /> {t.name}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
              {activeTab === 'AI Summary' && (
                <div>
                  {project.ai_summary ? (
                    <>
                      <div className="flex items-center gap-2 text-purple-600 text-sm font-medium mb-3">
                        <Sparkles size={15} /> AI-Generated Summary
                      </div>
                      <p className="text-gray-700 text-sm leading-relaxed">{project.ai_summary}</p>
                    </>
                  ) : (
                    <div className="text-center py-10">
                      <Bot className="mx-auto mb-3 text-gray-300" size={32} />
                      <p className="text-gray-500 text-sm">No AI summary yet.</p>
                      <button
                        onClick={handleSummarize}
                        disabled={summarizing}
                        className="mt-3 text-blue-600 text-sm hover:underline"
                      >
                        {summarizing ? 'Generating...' : 'Generate one now'}
                      </button>
                    </div>
                  )}
                </div>
              )}
              {activeTab === 'Community Posts' && (
                <div className="text-center py-10 text-gray-400 text-sm">
                  No community posts for this project yet.
                  <br />
                  <Link to="/community" className="text-blue-600 hover:underline mt-1 inline-block">
                    Start a discussion →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right panel */}
        <aside className="w-60 shrink-0 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 text-sm mb-3">Project Details</h3>
            <div className="space-y-2.5 text-sm">
              {project.language && (
                <div className="flex items-center gap-2">
                  <span className="text-gray-400 text-xs w-4">#</span>
                  <span className="text-gray-500 text-xs">Language</span>
                  <span className="ml-auto font-medium text-blue-600 text-xs">{project.language}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Star size={13} className="text-yellow-400" />
                <span className="text-gray-500 text-xs">Stars</span>
                <span className="ml-auto font-medium text-xs">{project.stars.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <GitFork size={13} className="text-gray-400" />
                <span className="text-gray-500 text-xs">Forks</span>
                <span className="ml-auto font-medium text-xs">{project.forks.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <AlertCircle size={13} className="text-orange-400" />
                <span className="text-gray-500 text-xs">Open Issues</span>
                <span className="ml-auto font-medium text-xs">{project.open_issues}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={13} className="text-gray-400" />
                <span className="text-gray-500 text-xs">Added</span>
                <span className="ml-auto text-xs text-gray-600">
                  {format(new Date(project.created_at), 'MMM d, yyyy')}
                </span>
              </div>
            </div>
          </div>

          {project.is_beginner_friendly && (
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="font-semibold text-gray-900 text-sm mb-2">Category</h3>
              <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-medium">
                Beginner Friendly
              </span>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 text-sm mb-3">Share</h3>
            <a
              href={project.repo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 transition-colors"
            >
              <ExternalLink size={14} /> Open on GitHub
            </a>
          </div>
        </aside>
      </div>
    </div>
  )
}
