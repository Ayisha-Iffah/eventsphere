import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import api from '../hooks/useApi'
import { useAuthStore } from '../store/authStore'
import type { Event } from '../types'
import { ChevronLeft, ChevronRight, CalendarDays, MapPin, Users, Clock, LogIn } from 'lucide-react'

const DAYS   = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

const TYPE_BADGE: Record<string, string> = {
  workshop:      'bg-indigo-100 text-indigo-600',
  hackathon:     'bg-purple-100 text-purple-600',
  meetup:        'bg-emerald-100 text-emerald-600',
  college_event: 'bg-orange-100 text-orange-600',
  community:     'bg-pink-100 text-pink-600',
  online:        'bg-cyan-100 text-cyan-600',
}

const TYPE_DOT: Record<string, string> = {
  workshop:      'bg-indigo-500',
  hackathon:     'bg-purple-500',
  meetup:        'bg-emerald-500',
  college_event: 'bg-orange-500',
  community:     'bg-pink-500',
  online:        'bg-cyan-500',
}

const TYPE_LABEL: Record<string, string> = {
  workshop:      'Workshop',
  hackathon:     'Hackathon',
  meetup:        'Meetup',
  college_event: 'College Event',
  community:     'Community',
  online:        'Online Event',
}

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function CalendarPage() {
  const today = new Date()
  const { user } = useAuthStore()
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [selectedDay, setSelectedDay] = useState<string>(toDateKey(today))
  const [events, setEvents]           = useState<Event[]>([])
  const [loading, setLoading]         = useState(true)

  useEffect(() => {
    if (!user) { setLoading(false); return }
    setLoading(true)
    api.get('/events/registrations/my')
      .then(r => {
        const registered: Event[] = r.data
          .filter((reg: { status: string; event?: Event }) => reg.status === 'registered' || reg.status === 'attended')
          .map((reg: { event?: Event }) => reg.event)
          .filter(Boolean)
        setEvents(registered)
      })
      .catch(() => setEvents([]))
      .finally(() => setLoading(false))
  }, [user])

  const eventsByDate = useMemo(() => {
    const map: Record<string, Event[]> = {}
    events.forEach(e => {
      const key = toDateKey(new Date(e.date_start))
      if (!map[key]) map[key] = []
      map[key].push(e)
    })
    return map
  }, [events])

  const year         = currentDate.getFullYear()
  const month        = currentDate.getMonth()
  const firstWeekday = new Date(year, month, 1).getDay()
  const daysInMonth  = new Date(year, month + 1, 0).getDate()

  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  const selectedEvents = eventsByDate[selectedDay] ?? []

  if (!user) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-5">Calendar</h1>
        <div className="flex flex-col items-center justify-center py-28 text-center">
          <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center mb-4">
            <LogIn size={28} className="text-indigo-400" />
          </div>
          <p className="text-gray-700 font-semibold text-base mb-1">Sign in to see your calendar</p>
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
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-5">Calendar</h1>

      <div className="flex gap-5 items-start">

        {/* ── Monthly grid ─────────────────────────────────────── */}
        <div className="flex-1 bg-white rounded-xl border border-gray-200 p-5">

          {/* Month nav */}
          <div className="flex items-center justify-between mb-5">
            <button
              onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft size={18} className="text-gray-600" />
            </button>
            <h2 className="text-base font-bold text-gray-900">{MONTHS[month]} {year}</h2>
            <button
              onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronRight size={18} className="text-gray-600" />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 mb-1">
            {DAYS.map(d => (
              <div key={d} className="text-center text-xs font-semibold text-gray-400 py-1">{d}</div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, idx) => {
              if (!day) return <div key={`pad-${idx}`} className="min-h-[60px]" />

              const dateKey    = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
              const isToday    = dateKey === toDateKey(today)
              const isSelected = dateKey === selectedDay
              const dayEvents  = eventsByDate[dateKey] ?? []

              const hasEvents = dayEvents.length > 0

              return (
                <button
                  key={dateKey}
                  onClick={() => setSelectedDay(dateKey)}
                  className={`flex flex-col items-center rounded-xl p-1.5 min-h-[60px] transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600'
                      : isToday
                      ? 'bg-indigo-50 border border-indigo-200'
                      : hasEvents
                      ? 'bg-red-50 hover:bg-red-100'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <span className={`text-sm font-medium mb-1 ${
                    isSelected ? 'text-white' : isToday ? 'text-indigo-600 font-bold' : hasEvents ? 'text-red-700 font-semibold' : 'text-gray-700'
                  }`}>
                    {day}
                  </span>
                  {hasEvents && (
                    <div className="flex flex-col items-center gap-0.5">
                      <div className={`w-2 h-2 rounded-full ${isSelected ? 'bg-white' : 'bg-red-500'}`} />
                      {dayEvents.length > 1 && (
                        <span className={`text-[9px] font-semibold leading-none ${isSelected ? 'text-white opacity-80' : 'text-red-400'}`}>
                          {dayEvents.length}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              )
            })}
          </div>

          {/* Legend */}
          <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-3">
            {Object.entries(TYPE_LABEL).map(([key, label]) => (
              <div key={key} className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${TYPE_DOT[key]}`} />
                <span className="text-xs text-gray-500">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Events panel ─────────────────────────────────────── */}
        <div className="w-72 shrink-0 flex flex-col gap-3">

          {/* Selected date header */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-sm font-bold text-gray-800">
              {new Date(selectedDay + 'T00:00:00').toLocaleDateString('en-IN', {
                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
              })}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              {selectedEvents.length === 0
                ? 'No events scheduled'
                : `${selectedEvents.length} event${selectedEvents.length > 1 ? 's' : ''} scheduled`}
            </p>
          </div>

          {/* Event cards */}
          {loading ? (
            <div className="bg-white rounded-xl border border-gray-200 p-6 text-center text-sm text-gray-400">
              Loading events...
            </div>
          ) : selectedEvents.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <CalendarDays size={32} className="text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-400">No events on this day</p>
              <p className="text-xs text-gray-300 mt-1">Select another date</p>
            </div>
          ) : (
            selectedEvents.map(event => {
              const start     = new Date(event.date_start)
              const end       = new Date(event.date_end)
              const startTime = start.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
              const endTime   = end.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
              const badge     = TYPE_BADGE[event.event_type] ?? 'bg-gray-100 text-gray-500'
              const label     = TYPE_LABEL[event.event_type] ?? event.event_type

              return (
                <div key={event.id} className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow">
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${badge}`}>{label}</span>
                  <h3 className="text-sm font-bold text-gray-900 mt-2 mb-2 leading-snug">{event.title}</h3>
                  <div className="space-y-1 mb-3">
                    <p className="flex items-center gap-1.5 text-xs text-gray-500">
                      <Clock size={11} className="text-gray-400 shrink-0" />
                      {startTime} – {endTime}
                    </p>
                    {event.location && (
                      <p className="flex items-center gap-1.5 text-xs text-gray-500">
                        <MapPin size={11} className="text-gray-400 shrink-0" />
                        {event.location}
                      </p>
                    )}
                    <p className="flex items-center gap-1.5 text-xs text-gray-400">
                      <Users size={11} className="shrink-0" />
                      {event.current_registrations}+ interested
                    </p>
                  </div>
                  <Link
                    to={`/events/${event.id}`}
                    className="block text-center text-xs font-medium text-indigo-600 border border-indigo-200 hover:bg-indigo-50 py-1.5 rounded-lg transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              )
            })
          )}
        </div>

      </div>
    </div>
  )
}
