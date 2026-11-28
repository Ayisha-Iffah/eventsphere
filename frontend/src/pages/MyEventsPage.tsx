import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../hooks/useApi'
import { useAuthStore } from '../store/authStore'
import type { Event } from '../types'
import { CalendarDays, MapPin, Clock, CheckCircle2, Hourglass, XCircle, Ticket, LogIn } from 'lucide-react'

interface Registration {
  id: number
  event_id: number
  status: 'registered' | 'waitlisted' | 'attended' | 'cancelled'
  registered_at: string
  qr_code?: string
  event: Event
}

const TAB_LABELS = ['Upcoming', 'Attended', 'Waitlisted', 'Cancelled'] as const
type Tab = typeof TAB_LABELS[number]

const STATUS_MAP: Record<Tab, Registration['status'][]> = {
  Upcoming:   ['registered'],
  Attended:   ['attended'],
  Waitlisted: ['waitlisted'],
  Cancelled:  ['cancelled'],
}

const TYPE_BADGE: Record<string, string> = {
  workshop:      'bg-indigo-100 text-indigo-600',
  hackathon:     'bg-purple-100 text-purple-600',
  meetup:        'bg-emerald-100 text-emerald-600',
  college_event: 'bg-orange-100 text-orange-600',
  community:     'bg-pink-100 text-pink-600',
  online:        'bg-cyan-100 text-cyan-600',
}

const TYPE_LABEL: Record<string, string> = {
  workshop:      'Workshop',
  hackathon:     'Hackathon',
  meetup:        'Meetup',
  college_event: 'College Event',
  community:     'Community',
  online:        'Online Event',
}

const TYPE_IMAGE: Record<string, string> = {
  workshop:      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=320&h=200&fit=crop&q=75',
  hackathon:     'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=320&h=200&fit=crop&q=75',
  meetup:        'https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?w=320&h=200&fit=crop&q=75',
  college_event: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=320&h=200&fit=crop&q=75',
  community:     'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=320&h=200&fit=crop&q=75',
  online:        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=320&h=200&fit=crop&q=75',
}

const STATUS_PILL: Record<Registration['status'], { label: string; cls: string; icon: React.ReactNode }> = {
  registered:  { label: 'Registered',  cls: 'bg-green-100 text-green-700',  icon: <CheckCircle2 size={12} /> },
  waitlisted:  { label: 'Waitlisted',  cls: 'bg-yellow-100 text-yellow-700', icon: <Hourglass size={12} /> },
  attended:    { label: 'Attended',    cls: 'bg-blue-100 text-blue-700',    icon: <CheckCircle2 size={12} /> },
  cancelled:   { label: 'Cancelled',   cls: 'bg-red-100 text-red-700',      icon: <XCircle size={12} /> },
}

export default function MyEventsPage() {
  const { user } = useAuthStore()
  const [registrations, setRegistrations] = useState<Registration[]>([])
  const [loading, setLoading]             = useState(true)
  const [activeTab, setActiveTab]         = useState<Tab>('Upcoming')

  useEffect(() => {
    if (!user) { setLoading(false); return }
    api.get('/events/registrations/my')
      .then(r => setRegistrations(r.data))
      .catch(() => setRegistrations([]))
      .finally(() => setLoading(false))
  }, [user])

  const now = new Date()
  const filtered = registrations.filter(r => {
    if (!STATUS_MAP[activeTab].includes(r.status)) return false
    if (activeTab === 'Upcoming') return new Date(r.event.date_start) > now
    return true
  })

  if (!user) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">My Events</h1>
        <div className="flex flex-col items-center justify-center py-28 text-center">
          <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center mb-4">
            <LogIn size={28} className="text-indigo-400" />
          </div>
          <p className="text-gray-700 font-semibold text-base mb-1">Sign in to see your events</p>
          <p className="text-sm text-gray-400 mb-5">Your registered events will appear here</p>
          <Link
            to="/login"
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">My Events</h1>
      <p className="text-sm text-gray-500 mb-6">Events you've registered for</p>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
        {TAB_LABELS.map(tab => {
          const count = registrations.filter(r => {
            if (!STATUS_MAP[tab].includes(r.status)) return false
            if (tab === 'Upcoming') return new Date(r.event.date_start) > now
            return true
          }).length
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                activeTab === tab
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
              {count > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                  activeTab === tab ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-200 text-gray-500'
                }`}>
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Content */}
      {loading ? (
        <div className="text-center py-20 text-gray-400 text-sm">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-gray-400">
          <Ticket size={40} className="mb-3 opacity-40" />
          <p className="font-medium text-gray-500">No {activeTab.toLowerCase()} events</p>
          {activeTab === 'Upcoming' && (
            <Link
              to="/events"
              className="mt-3 text-sm text-indigo-600 hover:underline font-medium"
            >
              Discover events to register →
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(reg => {
            const event = reg.event
            if (!event) return null
            const badge   = TYPE_BADGE[event.event_type] ?? 'bg-gray-100 text-gray-500'
            const label   = TYPE_LABEL[event.event_type] ?? event.event_type
            const imgSrc  = TYPE_IMAGE[event.event_type] ?? ''
            const start   = new Date(event.date_start)
            const end     = new Date(event.date_end)
            const pill    = STATUS_PILL[reg.status]

            const dateStr   = start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
            const startTime = start.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
            const endTime   = end.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
            const regDate   = new Date(reg.registered_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

            return (
              <div
                key={reg.id}
                className="bg-white border border-gray-200 rounded-xl flex overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Thumbnail */}
                <div className="w-44 shrink-0 overflow-hidden">
                  <img
                    src={imgSrc}
                    alt={label}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>

                {/* Content */}
                <div className="flex-1 px-5 py-4 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${badge}`}>{label}</span>
                        <span className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full ${pill.cls}`}>
                          {pill.icon}{pill.label}
                        </span>
                      </div>
                      <Link
                        to={`/events/${event.id}`}
                        className="shrink-0 text-sm font-medium text-indigo-600 border border-indigo-300 hover:bg-indigo-50 px-4 py-1.5 rounded-lg transition-colors"
                      >
                        View Details
                      </Link>
                    </div>

                    <h3 className="font-bold text-gray-900 text-base leading-snug mb-2">{event.title}</h3>

                    <div className="space-y-1">
                      <p className="flex items-center gap-1.5 text-xs text-gray-500">
                        <CalendarDays size={12} className="text-gray-400 shrink-0" />
                        {dateStr} • {startTime} – {endTime}
                      </p>
                      {event.location && (
                        <p className="flex items-center gap-1.5 text-xs text-gray-500">
                          <MapPin size={12} className="text-gray-400 shrink-0" />
                          {event.location}
                        </p>
                      )}
                      <p className="flex items-center gap-1.5 text-xs text-gray-400">
                        <Clock size={12} className="shrink-0" />
                        Registered on {regDate}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
