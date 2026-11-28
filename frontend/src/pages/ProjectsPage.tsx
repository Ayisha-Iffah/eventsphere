import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../hooks/useApi'
import type { Project } from '../types'
import { Star, GitFork, AlertCircle } from 'lucide-react'

const LANGUAGES = ['Python', 'JavaScript', 'TypeScript', 'Go', 'Rust', 'Java', 'C++']

const LANG_GRADIENT: Record<string, string> = {
  Python: 'from-blue-400 to-indigo-500',
  JavaScript: 'from-yellow-400 to-orange-400',
  TypeScript: 'from-blue-500 to-blue-700',
  Go: 'from-cyan-400 to-teal-500',
  Rust: 'from-orange-400 to-red-500',
  Java: 'from-red-400 to-red-600',
  default: 'from-violet-500 to-purple-600',
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedLang, setSelectedLang] = useState('')
  const [beginner, setBeginner] = useState(false)

  useEffect(() => {
    setLoading(true)
    const params: Record<string, string | boolean> = {}
    if (beginner) params.beginner_friendly = true
    if (selectedLang) params.language = selectedLang
    api.get('/projects/', { params })
      .then(r => { setProjects(r.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [selectedLang, beginner])

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-0.5">Discover Projects</h1>
      <p className="text-gray-500 text-sm mb-6">
        {loading ? 'Loading...' : `${projects.length} project${projects.length !== 1 ? 's' : ''} found`}
      </p>

      <div className="flex gap-6">
        {/* Left filters */}
        <aside className="w-52 shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 p-4 sticky top-4">
            <h3 className="font-semibold text-gray-900 text-sm mb-3">Languages</h3>
            <div className="space-y-2 mb-5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="lang"
                  checked={selectedLang === ''}
                  onChange={() => setSelectedLang('')}
                  className="w-4 h-4 accent-blue-600"
                />
                <span className="text-sm text-gray-700">All</span>
              </label>
              {LANGUAGES.map(lang => (
                <label key={lang} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="lang"
                    checked={selectedLang === lang}
                    onChange={() => setSelectedLang(lang)}
                    className="w-4 h-4 accent-blue-600"
                  />
                  <span className="text-sm text-gray-700">{lang}</span>
                </label>
              ))}
            </div>

            <h3 className="font-semibold text-gray-900 text-sm mb-3">Level</h3>
            <label className="flex items-center gap-2 cursor-pointer mb-5">
              <input
                type="checkbox"
                checked={beginner}
                onChange={e => setBeginner(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded"
              />
              <span className="text-sm text-gray-700">Beginner Friendly</span>
            </label>

            <button
              onClick={() => { setSelectedLang(''); setBeginner(false) }}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium py-2 rounded-lg transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          {loading ? (
            <div className="text-center py-20 text-gray-400">Loading projects...</div>
          ) : (
            <div className="space-y-3">
              {projects.map(p => {
                const gradient = LANG_GRADIENT[p.language ?? ''] ?? LANG_GRADIENT.default
                return (
                  <div key={p.id} className="bg-white rounded-xl border border-gray-200 p-4 flex gap-4 hover:shadow-sm transition-shadow">
                    <div className={`w-28 h-20 rounded-lg bg-gradient-to-br ${gradient} shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        {p.language && (
                          <span className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full font-medium">
                            {p.language}
                          </span>
                        )}
                        {p.is_beginner_friendly && (
                          <span className="bg-green-50 text-green-600 text-xs px-2 py-0.5 rounded-full font-medium">
                            Beginner
                          </span>
                        )}
                      </div>
                      <h2 className="font-semibold text-gray-900 text-sm mb-1">{p.name}</h2>
                      <p className="text-gray-500 text-xs line-clamp-2 mb-2">{p.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <Star size={11} className="text-yellow-400" /> {p.stars.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <GitFork size={11} /> {p.forks.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <AlertCircle size={11} /> {p.open_issues}
                          </span>
                        </div>
                        <Link
                          to={`/projects/${p.id}`}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-4 py-1.5 rounded-lg transition-colors"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })}
              {projects.length === 0 && (
                <div className="text-center py-20 text-gray-400 text-sm">
                  No projects found. Try adjusting filters.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
