import { useState } from 'react'
import api from '../hooks/useApi'
import type { SearchResult } from '../types'
import { Search, Cpu, Sparkles, AlertCircle, CalendarDays, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

const SUGGESTIONS = [
  'machine learning workshop for beginners',
  'hackathon on web development',
  'data science meetup in Bangalore',
  'cloud computing college event',
]

export default function AISearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setSearched(true)
    try {
      const { data } = await api.post('/ai/search', { query, limit: 10 })
      setResults(data)
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-3">
          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
            <Cpu className="text-purple-600" size={24} />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">AI Event Search</h1>
        <p className="text-gray-500 text-sm max-w-lg mx-auto">
          Describe what kind of event you're looking for. Our local AI finds the most relevant
          events using semantic understanding — not just keywords.
        </p>
        <div className="mt-3 flex items-center justify-center gap-2">
          <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
          <span className="text-purple-600 text-xs font-medium">Powered by Ollama · fully self-hosted</span>
        </div>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <div className="flex-1 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="e.g. 'Python workshop for beginners' or 'hackathon on AI'..."
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-100 transition-all"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors disabled:opacity-50"
        >
          <Search size={15} /> {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {!searched && (
        <div className="grid grid-cols-2 gap-3">
          {SUGGESTIONS.map(s => (
            <button
              key={s}
              onClick={() => setQuery(s)}
              className="text-left bg-white border border-gray-200 rounded-xl p-3 text-sm text-gray-600 hover:border-purple-300 hover:bg-purple-50/50 transition-all"
            >
              <Sparkles size={12} className="inline mr-1.5 text-purple-500" />
              {s}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="text-center py-14">
          <Cpu className="animate-spin mx-auto mb-3 text-purple-500" size={28} />
          <p className="text-gray-500 text-sm">Running semantic search...</p>
          <p className="text-xs mt-1 text-gray-400">Local AI model is processing your query</p>
        </div>
      )}

      {searched && !loading && (
        <div>
          <p className="text-sm text-gray-500 mb-4">
            {results.length > 0
              ? `Found ${results.length} relevant event${results.length !== 1 ? 's' : ''}`
              : 'No results found'}
          </p>
          <div className="space-y-3">
            {results.map(r => (
              <Link
                key={r.event_id}
                to={`/events/${r.event_id}`}
                className="block bg-white border border-gray-200 rounded-xl p-5 hover:border-purple-200 hover:shadow-sm transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-gray-900 font-semibold text-sm">{r.title}</h3>
                      <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full capitalize shrink-0">
                        {r.event_type?.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-gray-500 text-xs leading-relaxed">{r.description}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                      {r.date_start && (
                        <span className="flex items-center gap-1">
                          <CalendarDays size={10} />
                          {new Date(r.date_start).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      )}
                      {r.location && (
                        <span className="flex items-center gap-1">
                          <MapPin size={10} /> {r.location}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 bg-purple-50 border border-purple-100 rounded-lg px-3 py-2 text-center min-w-[52px]">
                    <div className="text-purple-600 text-sm font-bold">{(r.score * 100).toFixed(0)}%</div>
                    <div className="text-purple-400 text-xs">match</div>
                  </div>
                </div>
              </Link>
            ))}
            {results.length === 0 && (
              <div className="text-center py-10 text-gray-400">
                <AlertCircle className="mx-auto mb-2 text-gray-300" size={24} />
                <p className="text-sm">No matching events. Try a different query or check that the AI service is running.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
