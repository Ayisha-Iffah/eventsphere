import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../hooks/useApi'
import { useAuthStore } from '../store/authStore'
import type { Event, Registration } from '../types'
import toast from 'react-hot-toast'
import {
  CalendarDays, MapPin, Users, Tag, CheckCircle, AlertCircle,
  ChevronLeft, Clock, ArrowRight, Link2
} from 'lucide-react'

// ── Per-type config ──────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<string, {
  banner: string; badge: string; tagline: string; image: string
}> = {
  hackathon: {
    banner:  'linear-gradient(135deg, #0f1547 0%, #1a237e 50%, #283593 100%)',
    badge:   'bg-purple-100 text-purple-700',
    tagline: 'Innovate • Collaborate • Create',
    image:   'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=300&h=160&fit=crop&q=70',
  },
  workshop: {
    banner:  'linear-gradient(135deg, #0d2137 0%, #1565c0 50%, #1976d2 100%)',
    badge:   'bg-blue-100 text-blue-700',
    tagline: 'Learn • Build • Grow',
    image:   'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=300&h=160&fit=crop&q=70',
  },
  meetup: {
    banner:  'linear-gradient(135deg, #0d3733 0%, #00695c 50%, #00796b 100%)',
    badge:   'bg-emerald-100 text-emerald-700',
    tagline: 'Connect • Share • Network',
    image:   'https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?w=300&h=160&fit=crop&q=70',
  },
  college_event: {
    banner:  'linear-gradient(135deg, #1a0a00 0%, #e65100 50%, #f57c00 100%)',
    badge:   'bg-orange-100 text-orange-700',
    tagline: 'Compete • Collaborate • Excel',
    image:   'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=300&h=160&fit=crop&q=70',
  },
  community: {
    banner:  'linear-gradient(135deg, #1a0015 0%, #880e4f 50%, #ad1457 100%)',
    badge:   'bg-pink-100 text-pink-700',
    tagline: 'Share • Contribute • Inspire',
    image:   'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=300&h=160&fit=crop&q=70',
  },
  online: {
    banner:  'linear-gradient(135deg, #001a2c 0%, #006064 50%, #00838f 100%)',
    badge:   'bg-cyan-100 text-cyan-700',
    tagline: 'Join • Learn • Connect',
    image:   'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=300&h=160&fit=crop&q=70',
  },
}

const FALLBACK = TYPE_CONFIG.workshop

// ── Banner illustrations ──────────────────────────────────────────────────────

function HackathonIllustration() {
  return (
    <svg viewBox="0 0 460 200" className="absolute right-0 top-0 h-full w-[55%]" preserveAspectRatio="xMaxYMid meet">
      <defs>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDD835" stopOpacity="0.35"/>
          <stop offset="100%" stopColor="#FDD835" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="glow2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7986CB" stopOpacity="0.2"/>
          <stop offset="100%" stopColor="#7986CB" stopOpacity="0"/>
        </radialGradient>
      </defs>

      {/* Background glow circles */}
      <circle cx="240" cy="100" r="110" fill="url(#glow2)"/>
      <circle cx="240" cy="95"  r="72"  fill="url(#glow)"/>

      {/* Lightbulb */}
      <ellipse cx="240" cy="80"  rx="26" ry="28" fill="none" stroke="#FDD835" strokeWidth="3.5"/>
      <rect x="228" y="104" width="24" height="8"  rx="2" fill="#FDD835" opacity="0.9"/>
      <rect x="231" y="110" width="18" height="6"  rx="2" fill="#FDD835" opacity="0.7"/>
      <rect x="234" y="115" width="12" height="5"  rx="2" fill="#FDD835" opacity="0.5"/>
      {/* filament lines */}
      <line x1="240" y1="72" x2="240" y2="60" stroke="#FDD835" strokeWidth="1.5" opacity="0.6"/>
      <line x1="232" y1="76" x2="225" y2="68" stroke="#FDD835" strokeWidth="1.5" opacity="0.6"/>
      <line x1="248" y1="76" x2="255" y2="68" stroke="#FDD835" strokeWidth="1.5" opacity="0.6"/>

      {/* Monitor / laptop screen – left of lightbulb */}
      <rect x="115" y="95" width="82" height="56" rx="5" fill="#1a237e" stroke="#7986CB" strokeWidth="1.5"/>
      <rect x="119" y="99" width="74" height="44" rx="3" fill="#0d1857"/>
      {/* </>  code text */}
      <text x="124" y="127" fill="#82B1FF" fontSize="18" fontWeight="bold" fontFamily="monospace">&lt;/&gt;</text>
      {/* monitor stand */}
      <rect x="150" y="151" width="16" height="7"  rx="2" fill="#7986CB" opacity="0.7"/>
      <rect x="143" y="157" width="30" height="4"  rx="2" fill="#7986CB" opacity="0.5"/>

      {/* Left person – sitting, facing right */}
      {/* body */}
      <ellipse cx="102" cy="170" rx="18" ry="8" fill="#1a237e" opacity="0.4"/>
      <rect x="90" y="140" width="24" height="28" rx="6" fill="#5C6BC0"/>
      {/* head */}
      <circle cx="102" cy="130" r="12" fill="#FFCC80"/>
      {/* hair */}
      <path d="M90 128 Q102 118 114 128" fill="#5D4037"/>
      {/* arm reaching toward screen */}
      <line x1="114" y1="148" x2="130" y2="138" stroke="#FFCC80" strokeWidth="5" strokeLinecap="round"/>
      {/* legs (sitting) */}
      <line x1="94"  y1="168" x2="86"  y2="185" stroke="#3F51B5" strokeWidth="5" strokeLinecap="round"/>
      <line x1="110" y1="168" x2="118" y2="185" stroke="#3F51B5" strokeWidth="5" strokeLinecap="round"/>

      {/* Right person – standing, arm raised */}
      <ellipse cx="358" cy="186" rx="16" ry="6" fill="#1a237e" opacity="0.4"/>
      <rect x="347" y="148" width="22" height="34" rx="6" fill="#7986CB"/>
      <circle cx="358" cy="136" r="12" fill="#FFCC80"/>
      {/* hair */}
      <path d="M346 134 Q358 124 370 134" fill="#1a237e"/>
      {/* arm raised */}
      <line x1="347" y1="156" x2="332" y2="140" stroke="#FFCC80" strokeWidth="5" strokeLinecap="round"/>
      <line x1="369" y1="156" x2="378" y2="148" stroke="#FFCC80" strokeWidth="5" strokeLinecap="round"/>
      {/* legs */}
      <line x1="352" y1="182" x2="348" y2="197" stroke="#3F51B5" strokeWidth="5" strokeLinecap="round"/>
      <line x1="364" y1="182" x2="368" y2="197" stroke="#3F51B5" strokeWidth="5" strokeLinecap="round"/>

      {/* Sparkles / dots */}
      <circle cx="310" cy="45"  r="3" fill="#FDD835" opacity="0.7"/>
      <circle cx="330" cy="60"  r="2" fill="#82B1FF" opacity="0.6"/>
      <circle cx="170" cy="55"  r="2" fill="#FDD835" opacity="0.5"/>
      <circle cx="390" cy="80"  r="2.5" fill="#82B1FF" opacity="0.5"/>
      <circle cx="405" cy="55"  r="2" fill="#FDD835" opacity="0.7"/>
      <circle cx="420" cy="100" r="1.5" fill="#82B1FF" opacity="0.5"/>
      <circle cx="160" cy="160" r="2" fill="#82B1FF" opacity="0.4"/>
    </svg>
  )
}

function WorkshopIllustration() {
  return (
    <svg viewBox="0 0 460 200" className="absolute right-0 top-0 h-full w-[55%]" preserveAspectRatio="xMaxYMid meet">
      <defs>
        <radialGradient id="wglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#42A5F5" stopOpacity="0.3"/>
          <stop offset="100%" stopColor="#42A5F5" stopOpacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="240" cy="100" r="90" fill="url(#wglow)"/>
      {/* Laptop */}
      <rect x="165" y="85" width="150" height="90" rx="8" fill="#1565c0" stroke="#42A5F5" strokeWidth="2"/>
      <rect x="170" y="90" width="140" height="78" rx="5" fill="#0d47a1"/>
      <text x="195" y="135" fill="#90CAF9" fontSize="14" fontFamily="monospace">npm install</text>
      <text x="195" y="152" fill="#66BB6A" fontSize="12" fontFamily="monospace">✓ Done</text>
      <rect x="155" y="175" width="170" height="8" rx="4" fill="#1565c0" opacity="0.8"/>
      <rect x="140" y="183" width="200" height="5" rx="2.5" fill="#0d47a1" opacity="0.6"/>
      {/* Sparkles */}
      <circle cx="155" cy="75" r="3" fill="#42A5F5" opacity="0.6"/>
      <circle cx="340" cy="65" r="2" fill="#FDD835" opacity="0.7"/>
      <circle cx="360" cy="120" r="2.5" fill="#42A5F5" opacity="0.5"/>
    </svg>
  )
}

function GenericIllustration({ type }: { type: string }) {
  const colors: Record<string, [string, string]> = {
    meetup:        ['#00897B', '#B2DFDB'],
    college_event: ['#F57C00', '#FFE0B2'],
    community:     ['#AD1457', '#FCE4EC'],
    online:        ['#00838F', '#B2EBF2'],
  }
  const [fill, stroke] = colors[type] ?? ['#1565c0', '#BBDEFB']
  return (
    <svg viewBox="0 0 460 200" className="absolute right-0 top-0 h-full w-[55%]" preserveAspectRatio="xMaxYMid meet">
      <defs>
        <radialGradient id="gglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.25"/>
          <stop offset="100%" stopColor={stroke} stopOpacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="240" cy="100" r="95" fill="url(#gglow)"/>
      <circle cx="240" cy="100" r="55" fill="none" stroke={fill} strokeWidth="2" opacity="0.4"/>
      <circle cx="240" cy="100" r="35" fill={fill} opacity="0.15"/>
      <circle cx="240" cy="100" r="18" fill={fill} opacity="0.3"/>
      <circle cx="155" cy="80"  r="3" fill={stroke} opacity="0.6"/>
      <circle cx="330" cy="65"  r="2.5" fill={stroke} opacity="0.7"/>
      <circle cx="350" cy="130" r="2" fill={stroke} opacity="0.5"/>
      <circle cx="160" cy="150" r="2" fill={stroke} opacity="0.4"/>
    </svg>
  )
}

// ── Duration helper ───────────────────────────────────────────────────────────

function durationLabel(start: Date, end: Date) {
  const ms   = end.getTime() - start.getTime()
  const days = Math.round(ms / 86_400_000)
  const hrs  = Math.round(ms / 3_600_000)
  if (days >= 1) return `${days} day${days > 1 ? 's' : ''}`
  return `${hrs} hr${hrs > 1 ? 's' : ''}`
}

// ── Description parser ────────────────────────────────────────────────────────

function AboutContent({ text }: { text: string }) {
  const lines  = text.split('\n').map(l => l.trim()).filter(Boolean)
  const blocks: Array<{ type: 'p' | 'h' | 'li'; text: string }> = []

  for (const line of lines) {
    if (line.endsWith(':') && line.length < 60 && !line.startsWith('•')) {
      blocks.push({ type: 'h', text: line.slice(0, -1) })
    } else if (line.startsWith('•') || line.startsWith('-')) {
      blocks.push({ type: 'li', text: line.replace(/^[•\-]\s*/, '') })
    } else {
      blocks.push({ type: 'p', text: line })
    }
  }

  let i = 0
  const elements: React.ReactNode[] = []
  while (i < blocks.length) {
    const b = blocks[i]
    if (b.type === 'h') {
      elements.push(<p key={i} className="font-semibold text-gray-900 text-sm mt-4 mb-1">{b.text}</p>)
      i++
    } else if (b.type === 'li') {
      const items: string[] = []
      while (i < blocks.length && blocks[i].type === 'li') {
        items.push(blocks[i].text)
        i++
      }
      elements.push(
        <ul key={i} className="list-none space-y-1 mb-2">
          {items.map((it, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0"/>
              {it}
            </li>
          ))}
        </ul>
      )
    } else {
      elements.push(<p key={i} className="text-sm text-gray-600 leading-relaxed mb-2">{b.text}</p>)
      i++
    }
  }
  return <>{elements}</>
}

type Tab = 'about' | 'schedule' | 'organizers' | 'location' | 'comments'

const TABS: { key: Tab; label: string }[] = [
  { key: 'about',      label: 'About' },
  { key: 'schedule',   label: 'Schedule' },
  { key: 'organizers', label: 'Organizers' },
  { key: 'location',   label: 'Location' },
  { key: 'comments',   label: 'Comments' },
]

// ── Page ─────────────────────────────────────────────────────────────────────

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user, token } = useAuthStore()
  const [event,        setEvent]        = useState<Event | null>(null)
  const [registration, setRegistration] = useState<Registration | null>(null)
  const [tab,          setTab]          = useState<Tab>('about')
  const [loading,      setLoading]      = useState(true)
  const [regLoading,   setRegLoading]   = useState(false)
  const [related,      setRelated]      = useState<Event[]>([])

  useEffect(() => {
    if (!id) return
    api.get(`/events/${id}`)
      .then(r => {
        setEvent(r.data)
        api.get(`/events/?event_type=${r.data.event_type}`)
          .then(res => setRelated((res.data as Event[]).filter((e: Event) => e.id !== Number(id)).slice(0, 2)))
          .catch(() => {})
      })
      .catch(() => {})
      .finally(() => setLoading(false))
    if (token) {
      api.get(`/events/${id}/my-registration`)
        .then(r => setRegistration(r.data))
        .catch(() => setRegistration(null))
    }
  }, [id, token])

  const handleRegister = async () => {
    if (!user) { toast.error('Sign in to register'); return }
    setRegLoading(true)
    try {
      const { data } = await api.post(`/events/${id}/register`)
      setRegistration(data)
      setEvent(e => e ? { ...e, current_registrations: e.current_registrations + (data.status === 'registered' ? 1 : 0) } : e)
      toast.success(data.status === 'waitlisted' ? 'Added to waitlist!' : 'Registered successfully!')
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
        : undefined
      toast.error(msg || 'Registration failed')
    } finally {
      setRegLoading(false)
    }
  }

  const handleCancel = async () => {
    setRegLoading(true)
    try {
      await api.delete(`/events/${id}/register`)
      const wasRegistered = registration?.status === 'registered'
      setRegistration(null)
      if (wasRegistered) {
        setEvent(e => e ? { ...e, current_registrations: Math.max(0, e.current_registrations - 1) } : e)
      }
      toast.success('Registration cancelled')
    } catch {
      toast.error('Failed to cancel')
    } finally {
      setRegLoading(false)
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400 text-sm">Loading...</div>
  if (!event)  return <div className="flex items-center justify-center h-64 text-gray-400 text-sm">Event not found</div>

  const cfg       = TYPE_CONFIG[event.event_type] ?? FALLBACK
  const startDate = new Date(event.date_start)
  const endDate   = new Date(event.date_end)
  const isFull    = (event.max_capacity - event.current_registrations) <= 0
  const duration  = durationLabel(startDate, endDate)

  return (
    <div className="max-w-5xl mx-auto p-6">
      {/* Back */}
      <Link to="/events" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-indigo-600 mb-4 transition-colors">
        <ChevronLeft size={15} /> Back to Events
      </Link>

      {/* ── Banner ───────────────────────────────────────────── */}
      <div
        className="relative h-52 rounded-2xl mb-6 overflow-hidden"
        style={{ background: cfg.banner }}
      >
        {/* type-specific illustration */}
        {event.event_type === 'hackathon' && <HackathonIllustration />}
        {event.event_type === 'workshop'  && <WorkshopIllustration />}
        {!['hackathon','workshop'].includes(event.event_type) && (
          <GenericIllustration type={event.event_type} />
        )}

        {/* text overlay */}
        <div className="absolute inset-0 p-6 flex flex-col justify-end" style={{background:'linear-gradient(to right, rgba(0,0,0,0.55) 40%, transparent 100%)'}}>
          <h1 className="text-2xl font-bold text-white leading-tight max-w-[55%]">{event.title}</h1>
          <p className="text-white/70 text-sm mt-1.5">{cfg.tagline}</p>
        </div>

        {event.is_featured && (
          <div className="absolute top-4 right-4 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full">
            ⭐ Featured
          </div>
        )}
      </div>

      {/* ── Below banner ─────────────────────────────────────── */}
      <div className="mb-6">
        {/* badge */}
        <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full capitalize mb-3 ${cfg.badge}`}>
          {event.event_type.replace('_', ' ')}
        </span>

        <h2 className="text-xl font-bold text-gray-900 mb-3">{event.title}</h2>

        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
          <span className="flex items-center gap-1.5">
            <CalendarDays size={14} className="text-indigo-500" />
            {startDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            {' – '}
            {endDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            <span className="text-gray-400">({duration})</span>
          </span>
          {event.location && (
            <span className="flex items-center gap-1.5">
              <MapPin size={14} className="text-indigo-500" />
              {event.location}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Users size={14} className="text-indigo-500" />
            {event.current_registrations}+ interested
          </span>
        </div>

        {/* action buttons */}
        <div className="flex gap-3">
          {registration ? (
            <>
              <div className={`flex items-center gap-2 text-sm font-medium px-5 py-2.5 rounded-lg border ${
                registration.status === 'registered'
                  ? 'bg-green-50 text-green-600 border-green-200'
                  : 'bg-amber-50 text-amber-600 border-amber-200'
              }`}>
                {registration.status === 'registered' ? <CheckCircle size={14}/> : <AlertCircle size={14}/>}
                {registration.status === 'registered' ? 'Registered' : 'On Waitlist'}
              </div>
              {registration.status !== 'cancelled' && registration.status !== 'attended' && (
                <button
                  onClick={handleCancel}
                  disabled={regLoading}
                  className="text-sm text-gray-500 hover:text-red-500 border border-gray-200 rounded-lg px-5 py-2.5 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
              )}
            </>
          ) : (
            <>
              <button
                onClick={handleRegister}
                disabled={regLoading || event.status !== 'published'}
                className={`text-sm font-semibold px-6 py-2.5 rounded-lg transition-colors disabled:opacity-50 ${
                  isFull
                    ? 'bg-amber-500 text-white hover:bg-amber-600'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
              >
                {regLoading ? 'Processing...' : isFull ? 'Join Waitlist' : 'Register Now'}
              </button>
              <button
                onClick={() => {
                  const fmt = (d: string) => {
                    const dt = new Date(d)
                    return dt.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
                  }
                  const url = `https://calendar.google.com/calendar/render?action=TEMPLATE` +
                    `&text=${encodeURIComponent(event.title)}` +
                    `&dates=${fmt(event.date_start)}/${fmt(event.date_end)}` +
                    `&location=${encodeURIComponent(event.location ?? '')}` +
                    `&details=${encodeURIComponent(event.description ?? '')}`
                  window.open(url, '_blank')
                }}
                className="text-sm font-medium px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <CalendarDays size={14} />
                Add to Calendar
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Two-column layout ────────────────────────────────── */}
      <div className="flex gap-6">

        {/* Left – main content */}
        <div className="flex-1 min-w-0">
          {/* Tabs */}
          <div className="flex border-b border-gray-200 mb-5">
            {TABS.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
                  tab === t.key
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* About */}
          {tab === 'about' && (
            <div>
              <p className="font-semibold text-gray-900 text-sm mb-2">About this event</p>
              {event.short_description && (
                <p className="text-sm text-gray-500 italic mb-3">{event.short_description}</p>
              )}
              <AboutContent text={event.description || 'No description provided.'} />
              {event.ai_summary && (
                <div className="mt-4 bg-purple-50 border border-purple-100 rounded-xl p-4">
                  <p className="text-xs font-medium text-purple-600 mb-1">✨ AI Summary</p>
                  <p className="text-sm text-gray-700">{event.ai_summary}</p>
                </div>
              )}
              {event.tags.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {event.tags.map(tag => (
                    <span key={tag.id} className="flex items-center gap-1 bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-full">
                      <Tag size={10} /> {tag.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Schedule */}
          {tab === 'schedule' && (
            <div className="space-y-3">
              <div className="bg-white border border-gray-100 rounded-xl p-4">
                <p className="text-xs font-medium text-gray-500 mb-1">Starts</p>
                <p className="text-sm font-semibold text-gray-900">
                  {startDate.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  {' at '}
                  {startDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <div className="bg-white border border-gray-100 rounded-xl p-4">
                <p className="text-xs font-medium text-gray-500 mb-1">Ends</p>
                <p className="text-sm font-semibold text-gray-900">
                  {endDate.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  {' at '}
                  {endDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              {event.registration_deadline && (
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                  <p className="text-xs font-medium text-amber-600 mb-1">Registration Deadline</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {new Date(event.registration_deadline).toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Organizers */}
          {tab === 'organizers' && (
            <div className="space-y-3">
              <div className="flex items-center gap-4 bg-white border border-gray-100 rounded-xl p-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white text-lg font-bold shrink-0">
                  {event.organizer.username[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{event.organizer.username}</p>
                  <p className="text-sm text-gray-500">{event.organizer.bio || 'Event Organizer'}</p>
                  {event.organizer.location && (
                    <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                      <MapPin size={10} /> {event.organizer.location}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Location */}
          {tab === 'location' && (
            <div>
              {event.location ? (
                <div className="bg-white border border-gray-100 rounded-xl p-4">
                  <div className="flex items-start gap-3 mb-4">
                    <MapPin size={18} className="text-indigo-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{event.location}</p>
                      {event.venue && <p className="text-gray-500 text-sm mt-0.5">{event.venue}</p>}
                    </div>
                  </div>
                  <iframe
                    title="Event location map"
                    src={`https://maps.google.com/maps?q=${encodeURIComponent((event.venue ? event.venue + ', ' : '') + event.location)}&output=embed&z=15`}
                    className="w-full h-40 rounded-xl border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              ) : (
                <p className="text-gray-400 text-sm">Location not specified.</p>
              )}
            </div>
          )}

          {/* Comments */}
          {tab === 'comments' && (
            <div className="text-center py-10 text-gray-400 text-sm">
              <p>Community posts will appear here.</p>
              <Link to="/community" className="text-indigo-600 hover:underline mt-2 inline-block">
                Go to Community →
              </Link>
            </div>
          )}
        </div>

        {/* ── Right panel ──────────────────────────────────────── */}
        <div className="w-60 shrink-0 space-y-4">

          {/* Event Details */}
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-sm font-semibold text-gray-900 mb-3">Event Details</p>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <CalendarDays size={14} className="text-indigo-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Date</p>
                  <p className="text-sm font-medium text-gray-800">
                    {startDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    {' – '}
                    {endDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock size={14} className="text-indigo-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Time</p>
                  <p className="text-sm font-medium text-gray-800">
                    {startDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              {event.location && (
                <div className="flex items-start gap-3">
                  <MapPin size={14} className="text-indigo-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-400">Location</p>
                    <p className="text-sm font-medium text-gray-800 line-clamp-2">{event.location}</p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <Tag size={14} className="text-indigo-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Category</p>
                  <span className={`inline-block mt-0.5 text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${cfg.badge}`}>
                    {event.event_type.replace('_', ' ')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Share */}
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-sm font-semibold text-gray-900 mb-3">Share</p>
            <div className="flex items-center gap-2">
              {/* Copy link */}
              <button
                onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!') }}
                className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors"
              >
                <Link2 size={15}/>
              </button>
              {/* LinkedIn */}
              <button
                onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`, '_blank')}
                className="w-9 h-9 rounded-full bg-[#0A66C2] flex items-center justify-center text-white text-xs font-bold hover:opacity-90 transition-opacity"
              >
                in
              </button>
              {/* X */}
              <button
                onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(event.title)}`, '_blank')}
                className="w-9 h-9 rounded-full bg-gray-900 flex items-center justify-center text-white text-xs font-bold hover:opacity-90 transition-opacity"
              >
                𝕏
              </button>
              {/* Facebook */}
              <button
                onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank')}
                className="w-9 h-9 rounded-full bg-[#1877F2] flex items-center justify-center text-white text-xs font-bold hover:opacity-90 transition-opacity"
              >
                f
              </button>
            </div>
          </div>

          {/* Related Events */}
          {related.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-gray-900">Related Events</p>
                <Link to="/events" className="text-xs text-indigo-600 flex items-center gap-0.5">
                  All <ArrowRight size={11}/>
                </Link>
              </div>
              <div className="space-y-3">
                {related.map(r => {
                  const rCfg = TYPE_CONFIG[r.event_type] ?? FALLBACK
                  return (
                    <Link
                      key={r.id}
                      to={`/events/${r.id}`}
                      className="flex gap-2.5 hover:bg-gray-50 rounded-lg p-1 -mx-1 transition-colors group"
                    >
                      <div className="w-14 h-12 rounded-lg overflow-hidden shrink-0">
                        <img
                          src={rCfg.image}
                          alt={r.event_type}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-gray-800 group-hover:text-indigo-600 line-clamp-2 transition-colors leading-snug">
                          {r.title}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {new Date(r.date_start).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          {r.location ? ` • ${r.location.split(',')[0]}` : ''}
                        </p>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
