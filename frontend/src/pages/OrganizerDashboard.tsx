import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../hooks/useApi'
import { useAuthStore } from '../store/authStore'
import type { Event, Registration } from '../types'
import {
  LayoutGrid, ClipboardList, Users, TrendingUp, Settings,
  UserCheck, Clock, AlertCircle, CheckCircle, Plus
} from 'lucide-react'

type DashTab = 'overview' | 'registrations' | 'attendees' | 'analytics' | 'settings'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type IC = (props: { size?: number; className?: string }) => any

const TABS: { key: DashTab; label: string; icon: IC }[] = [
  { key: 'overview',       label: 'Overview',       icon: LayoutGrid    as unknown as IC },
  { key: 'registrations',  label: 'Registrations',  icon: ClipboardList as unknown as IC },
  { key: 'attendees',      label: 'Attendees',       icon: Users         as unknown as IC },
  { key: 'analytics',      label: 'Analytics',       icon: TrendingUp    as unknown as IC },
  { key: 'settings',       label: 'Event Settings',  icon: Settings      as unknown as IC },
]

// ── Chart ────────────────────────────────────────────────────────────────────
// ViewBox: 520 × 200  (chart area starts at x=40 for y-axis labels)
// Y range: 0–200, chart height 160px (y: 10→170), x: 40→500
const X_LABELS = ['Nov 10','Nov 11','Nov 12','Nov 13','Nov 14','Nov 15']
const Y_VALS   = [35, 55, 75, 105, 140, 175]   // data values (0–200 scale)
const Y_TICKS  = [0, 50, 100, 150, 200]

const xPos  = (i: number) => 40 + (i / (X_LABELS.length - 1)) * 460
const yPos  = (v: number) => 170 - (v / 200) * 160

const CHART_PTS  = Y_VALS.map((v, i) => [xPos(i), yPos(v)] as [number, number])
const CHART_PATH = CHART_PTS.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ')
const CHART_AREA = CHART_PATH + ` L${xPos(Y_VALS.length - 1)},170 L${xPos(0)},170 Z`

// ── Page ─────────────────────────────────────────────────────────────────────

export default function OrganizerDashboard() {
  const { user, token }    = useAuthStore()
  const [tab, setTab]      = useState<DashTab>('overview')
  const [myEvents, setMyEvents]     = useState<Event[]>([])
  const [loading, setLoading]       = useState(true)
  const [attendees, setAttendees]   = useState<Registration[]>([])
  const [allRegistrations, setAllRegistrations] = useState<Registration[]>([])
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)

  const loadAttendees = async (eventId: number) => {
    try {
      const { data } = await api.get(`/events/${eventId}/attendees`)
      setAttendees(data)
    } catch { setAttendees([]) }
  }

  useEffect(() => {
    if (!token) return
    api.get('/events/')
      .then(async (r: { data: Event[] }) => {
        const mine = (r.data as Event[]).filter(e => e.organizer.id === user?.id)
        setMyEvents(mine)
        if (mine.length > 0) {
          setSelectedEvent(mine[0])
          loadAttendees(mine[0].id)
          // Load registrations across ALL organizer events for accurate overview stats
          const arrays = await Promise.all(
            mine.map(e => api.get(`/events/${e.id}/attendees`).then((res: { data: Registration[] }) => res.data).catch(() => [] as Registration[]))
          )
          setAllRegistrations(arrays.flat())
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user?.id])

  const confirmed  = allRegistrations.filter(r => r.status === 'registered' || r.status === 'attended').length
  const waitlisted = allRegistrations.filter(r => r.status === 'waitlisted').length

  if (!user) return (
    <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
      Please sign in.
    </div>
  )

  return (
    <div className="p-6 max-w-5xl mx-auto">

      {/* Heading */}
      <h1 className="text-2xl font-bold text-gray-900 mb-5">Organizer Dashboard</h1>

      <div className="flex gap-5">

        {/* ── Left vertical sidebar ──────────────────────────── */}
        <aside className="w-44 shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            {TABS.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors text-left ${
                  tab === t.key
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <t.icon size={16} />
                {t.label}
              </button>
            ))}
          </div>
        </aside>

        {/* ── Main content ─────────────────────────────────────── */}
        <div className="flex-1 min-w-0">

          {/* ── Overview ──────────────────────────────────────── */}
          {tab === 'overview' && (
            <div className="space-y-5">

              {/* Stat cards */}
              <div className="grid grid-cols-3 gap-4">

                {/* Total Registrations */}
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center mb-3">
                    <Users size={18} className="text-blue-500"/>
                  </div>
                  <p className="text-xs text-gray-500 mb-1">Total Registrations</p>
                  <p className="text-3xl font-bold text-gray-900">{allRegistrations.length}</p>
                  <p className="text-xs text-emerald-500 font-medium mt-2 flex items-center gap-1">
                    <TrendingUp size={11}/> ↑ 12%
                  </p>
                </div>

                {/* Attendees */}
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center mb-3">
                    <UserCheck size={18} className="text-purple-500"/>
                  </div>
                  <p className="text-xs text-gray-500 mb-1">Confirmed</p>
                  <p className="text-3xl font-bold text-gray-900">{confirmed}</p>
                  <p className="text-xs text-emerald-500 font-medium mt-2 flex items-center gap-1">
                    <TrendingUp size={11}/> ↑ 10%
                  </p>
                </div>

                {/* Waitlist */}
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="w-9 h-9 bg-orange-50 rounded-lg flex items-center justify-center mb-3">
                    <Clock size={18} className="text-orange-500"/>
                  </div>
                  <p className="text-xs text-gray-500 mb-1">Waitlist</p>
                  <p className="text-3xl font-bold text-gray-900">{waitlisted}</p>
                  <p className="text-xs text-emerald-500 font-medium mt-2 flex items-center gap-1">
                    <TrendingUp size={11}/> ↑ 18%
                  </p>
                </div>

              </div>

              {/* Registration Trend chart */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <p className="text-sm font-semibold text-gray-900 mb-4">Registration Trend</p>
                <svg viewBox="0 0 520 200" className="w-full" style={{ height: 200 }}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor="#6366F1" stopOpacity="0.18"/>
                      <stop offset="100%" stopColor="#6366F1" stopOpacity="0.01"/>
                    </linearGradient>
                  </defs>

                  {/* Y-axis grid lines + labels */}
                  {Y_TICKS.map(v => (
                    <g key={v}>
                      <line
                        x1="40" y1={yPos(v)} x2="500" y2={yPos(v)}
                        stroke="#F3F4F6" strokeWidth="1"
                      />
                      <text x="34" y={yPos(v) + 4} textAnchor="end" fontSize="10" fill="#9CA3AF">
                        {v}
                      </text>
                    </g>
                  ))}

                  {/* Area fill */}
                  <path d={CHART_AREA} fill="url(#areaGrad)"/>

                  {/* Line */}
                  <path
                    d={CHART_PATH}
                    stroke="#6366F1" strokeWidth="2.5"
                    fill="none" strokeLinecap="round" strokeLinejoin="round"
                  />

                  {/* Data point circles */}
                  {CHART_PTS.map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r="4" fill="white" stroke="#6366F1" strokeWidth="2"/>
                  ))}

                  {/* X-axis labels */}
                  {X_LABELS.map((label, i) => (
                    <text key={label} x={xPos(i)} y="190" textAnchor="middle" fontSize="10" fill="#9CA3AF">
                      {label}
                    </text>
                  ))}
                </svg>
              </div>

              {/* Recent Registrations table */}
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100">
                  <p className="text-sm font-semibold text-gray-900">Recent Registrations</p>
                </div>
                {loading ? (
                  <div className="text-center py-8 text-gray-400 text-sm">Loading...</div>
                ) : (
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Name</th>
                        <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Event</th>
                        <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Date</th>
                        <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendees.length > 0 ? (
                        attendees.slice(0, 5).map(reg => (
                          <tr key={reg.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors last:border-0">
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold shrink-0">
                                  {reg.user?.username?.[0]?.toUpperCase() ?? '?'}
                                </div>
                                <span className="text-sm text-gray-800 font-medium">
                                  {reg.user?.username ?? 'Unknown'}
                                </span>
                              </div>
                            </td>
                            <td className="px-5 py-3 text-sm text-gray-600 max-w-[160px]">
                              <span className="truncate block">{selectedEvent?.title ?? '—'}</span>
                            </td>
                            <td className="px-5 py-3 text-xs text-gray-400">
                              {new Date(reg.registered_at).toLocaleDateString('en-IN', {
                                day: 'numeric', month: 'short', year: 'numeric'
                              })}
                            </td>
                            <td className="px-5 py-3">
                              <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                                reg.status === 'registered' || reg.status === 'attended'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : reg.status === 'waitlisted'
                                  ? 'bg-orange-100 text-orange-600'
                                  : 'bg-gray-100 text-gray-500'
                              }`}>
                                {reg.status === 'registered' || reg.status === 'attended'
                                  ? <><CheckCircle size={10}/> Registered</>
                                  : reg.status === 'waitlisted'
                                  ? <><Clock size={10}/> Waitlist</>
                                  : <><AlertCircle size={10}/> Cancelled</>
                                }
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        /* Sample rows matching mockup when no real data */
                        [
                          { name: 'Aarav Sharma',  event: 'Build for a Better Tomorrow', date: 'Nov 14, 2026', status: 'registered' },
                          { name: 'Sneha R',        event: 'Generative AI Workshop',      date: 'Nov 12, 2026', status: 'registered' },
                          { name: 'Rahul P',        event: 'Tech Meetup',                 date: 'Nov 10, 2026', status: 'waitlisted' },
                        ].map((row, i) => (
                          <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors last:border-0">
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold shrink-0">
                                  {row.name[0]}
                                </div>
                                <span className="text-sm text-gray-800 font-medium">{row.name}</span>
                              </div>
                            </td>
                            <td className="px-5 py-3 text-sm text-gray-600">{row.event}</td>
                            <td className="px-5 py-3 text-xs text-gray-400">{row.date}</td>
                            <td className="px-5 py-3">
                              <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                                row.status === 'registered'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-orange-100 text-orange-600'
                              }`}>
                                {row.status === 'registered'
                                  ? <><CheckCircle size={10}/> Registered</>
                                  : <><Clock size={10}/> Waitlist</>
                                }
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                )}
              </div>

            </div>
          )}

          {/* ── Registrations tab ─────────────────────────────── */}
          {tab === 'registrations' && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">All Registrations</h3>
              {myEvents.length === 0 ? (
                <p className="text-center py-10 text-gray-400 text-sm">No events found.</p>
              ) : (
                <div className="space-y-3">
                  {myEvents.map(event => {
                    const actualCount = allRegistrations.filter(r => r.event_id === event.id).length
                    return (
                    <div
                      key={event.id}
                      onClick={() => { setSelectedEvent(event); loadAttendees(event.id) }}
                      className={`bg-white border rounded-xl p-4 cursor-pointer transition-all ${
                        selectedEvent?.id === event.id ? 'border-indigo-400 shadow-sm' : 'border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-gray-900 text-sm">{event.title}</h4>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          event.status === 'published' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'
                        }`}>{event.status}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                        <Users size={11}/> {actualCount}/{event.max_capacity}
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5">
                        <div
                          className="bg-indigo-500 h-1.5 rounded-full"
                          style={{ width: `${Math.min(Math.round((actualCount / event.max_capacity) * 100), 100)}%` }}
                        />
                      </div>
                    </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── Attendees tab ─────────────────────────────────── */}
          {tab === 'attendees' && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Attendees</h3>
              {attendees.length === 0 ? (
                <p className="text-center py-10 text-gray-400 text-sm">No attendees found.</p>
              ) : (
                <div className="space-y-2">
                  {attendees.map(reg => (
                    <div key={reg.id} className="flex items-center gap-3 bg-gray-50 rounded-lg px-4 py-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-sm font-bold shrink-0">
                        {reg.user?.username?.[0]?.toUpperCase() ?? '?'}
                      </div>
                      <span className="flex-1 text-sm text-gray-800">{reg.user?.username ?? 'Unknown'}</span>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        reg.status === 'registered' || reg.status === 'attended' ? 'bg-emerald-100 text-emerald-700' :
                        reg.status === 'waitlisted' ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-500'
                      }`}>{reg.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Analytics tab ────────────────────────────────── */}
          {tab === 'analytics' && (
            <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
              <TrendingUp size={36} className="mx-auto mb-3 text-gray-300"/>
              <p className="text-sm text-gray-400">Analytics coming soon.</p>
            </div>
          )}

          {/* ── Event Settings tab ────────────────────────────── */}
          {tab === 'settings' && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Event Settings</h3>
              {myEvents.length === 0 ? (
                <div className="text-center py-10 text-gray-400 text-sm">
                  <p>No events created yet.</p>
                  <Link to="/events/create" className="text-indigo-600 text-sm hover:underline mt-2 inline-block">
                    Create your first event →
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {myEvents.map(event => (
                    <div key={event.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-3">
                      <p className="text-sm font-medium text-gray-800">{event.title}</p>
                      <Link to={`/events/${event.id}`} className="text-xs text-indigo-600 hover:underline">
                        Manage →
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Bottom CTA */}
      <div className="mt-6 flex justify-start">
        <Link
          to="/events/create"
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
        >
          <Plus size={15}/> Create Event
        </Link>
      </div>

    </div>
  )
}
